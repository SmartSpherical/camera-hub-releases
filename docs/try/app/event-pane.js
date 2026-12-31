(function () {
    const T = window.DayTimeline;
    const pad = (n) => String(n).padStart(2, '0');
    const localTime = (at) => { const d = new Date(at); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`; };
    const el = (tag, cls, text) => Object.assign(document.createElement(tag), { className: cls || '', textContent: text ?? '' });
    function button(cls, icon, text, onClick) {
        const b = el('button', cls);
        b.type = 'button';
        b.append(window.Icon(icon));
        if (text)
            b.append(el('span', '', text));
        b.addEventListener('click', onClick);
        return b;
    }
    function create({ host, onOpen, onChange, anyTime }) {
        let tile = null;
        let event = null;
        let events = [];
        const empty = el('div', 'event-pane-empty');
        empty.append(window.Icon('play.round'), el('span', '', 'Choose an event to watch it here.'));
        const picture = el('div', 'event-pane-picture');
        const title = el('h2');
        const sub = el('p');
        const copy = el('div', 'event-pane-copy');
        copy.append(title, sub);
        const previous = button('', 'chevron.left', null, () => step('before'));
        const hold = button('hold', 'pause', null, () => {
            if (!tile)
                return;
            if (tile.stopped && !tile.finishing)
                play();
            else
                tile.hold(!tile.held);
            sync();
        });
        const next = button('', 'chevron.right', null, () => step('after'));
        for (const [b, name] of [[previous, 'Previous event'], [next, 'Next event']]) {
            b.title = name;
            b.setAttribute('aria-label', name);
        }
        const transport = el('div', 'day-transport');
        transport.append(previous, hold, next);
        const row = el('div', 'event-pane-row');
        row.append(copy, transport);
        const open = button('cam-btn primary', 'video', 'Open this camera', () => onOpen(event));
        const save = button('cam-btn', 'download', 'Save as a video', () => {
            if (tile.anyTime)
                tile.saveFootage(localTime(event.start), Math.max(1, Math.ceil((event.end - event.start) / 60000) || 1));
            else
                tile.saveRecording({ event }, event.start, event.end > event.start ? (event.end - event.start) / 1000 + 2 : 60);
        });
        const actions = el('div', 'cam-row');
        actions.append(open, save);
        const body = el('div', 'event-pane-body hidden');
        body.append(picture, row, actions);
        host.append(empty, body);
        const watcher = new MutationObserver(() => sync());
        function sync() {
            if (!event)
                return;
            const paused = !tile || tile.held || (tile.stopped && !tile.finishing);
            const icon = paused ? 'play' : 'pause';
            if (hold.dataset.face !== icon) {
                hold.dataset.face = icon;
                hold.replaceChildren(window.Icon(icon));
                hold.title = paused ? 'Play' : 'Pause';
                hold.setAttribute('aria-label', hold.title);
            }
            hold.disabled = event.playable === false;
            save.classList.toggle('hidden', event.playable === false);
            const { before, after } = T.neighbours(events, event.start);
            previous.disabled = !before;
            next.disabled = !after;
        }
        const step = (which) => {
            const to = T.neighbours(events, event.start)[which];
            if (to)
                show(to);
        };
        function play() {
            if (tile.anyTime)
                tile.startPlayback(localTime(event.start));
            else
                tile.startEventPlayback(event);
        }
        function show(to) {
            const same = tile && event?.deviceId === to.deviceId && event?.channel === to.channel;
            event = to;
            if (!same) {
                drop();
                tile = new window.Tile({ deviceId: to.deviceId, channel: to.channel, title: to.cameraName });
                tile.anyTime = anyTime(to);
                picture.append(tile.el);
                watcher.observe(tile.el, { attributes: true, subtree: true, attributeFilter: ['class'] });
            }
            title.textContent = to.label || (to.hasHuman ? 'Person detected' : 'Camera activity');
            const day = T.dayStart(to.start);
            const today = T.dayStart(Date.now());
            const time = new Date(to.start).toLocaleTimeString(window.i18n?.dates, { hour: 'numeric', minute: '2-digit' });
            sub.replaceChildren(...[
                to.cameraName,
                day === today ? 'Today' : day === T.dayStart(today, -1) ? 'Yesterday' : new Date(day).toLocaleDateString(window.i18n?.dates, { month: 'short', day: 'numeric' }),
                time,
            ].map((text) => el('span', '', text)));
            empty.classList.add('hidden');
            body.classList.remove('hidden');
            if (to.playable === false) {
                tile.stopStream();
                tile.stopped = true;
                tile.teardownMedia();
                tile.setStatus('This event has no recording.', true, 'Open this camera');
                tile.retryBtn.classList.add('hidden');
            }
            else
                play();
            onChange(event);
            sync();
        }
        function drop() {
            watcher.disconnect();
            tile?.destroy();
            tile = null;
        }
        function close() {
            drop();
            event = null;
            body.classList.add('hidden');
            empty.classList.remove('hidden');
            onChange(null);
        }
        return {
            show,
            close,
            update(list) {
                events = list;
                empty.classList.toggle('hidden', !!event || !list.length);
                sync();
            },
        };
    }
    window.EventPane = { create };
})();
