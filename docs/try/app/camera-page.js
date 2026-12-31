(function () {
    const T = window.DayTimeline;
    const HOUR = 3600000;
    const clean = (e) => window.ui.cleanError(e);
    function el(tag, cls, text) {
        const n = document.createElement(tag);
        if (cls)
            n.className = cls;
        if (text != null)
            n.textContent = text;
        if (tag === 'button')
            n.type = 'button';
        return n;
    }
    function button(cls, icon, text, onClick) {
        const b = el('button', cls);
        if (icon)
            b.append(window.Icon(icon));
        if (text)
            b.append(el('span', null, text));
        if (onClick)
            b.addEventListener('click', onClick);
        return b;
    }
    function face(b, icon, text) {
        if (icon && b.dataset.face !== icon) {
            b.dataset.face = icon;
            b.querySelector('.icon')?.replaceWith(window.Icon(icon));
        }
        const span = b.querySelector('span:not(.icon)');
        if (text && span && b.dataset.text !== text) {
            b.dataset.text = text;
            span.textContent = text;
        }
    }
    const show = (n, on) => n.classList.toggle('hidden', !on);
    const locale = () => window.i18n?.dates;
    const clock = (at) => new Date(at).toLocaleTimeString(locale(), { hour: 'numeric', minute: '2-digit' });
    const pad = (n) => String(n).padStart(2, '0');
    const localDate = (at) => { const d = new Date(at); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`; };
    const localTime = (at) => { const d = new Date(at); return `${localDate(at)}T${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`; };
    const EVENT_ICONS = { person: 'person', vehicle: 'car', motion: 'pulse', other: 'bell' };
    function create({ grid, side, onAllEvents, onDayHeight }) {
        let tile = null;
        let day = null;
        let hour = null;
        let events = [];
        let note = null;
        let loading = false;
        let request = 0;
        let shownPlayback = null;
        let ticker = null;
        let sirenTimer = null;
        let sirenOff = null;
        let lightOn = false;
        const known = new Map();
        const recordings = new Map();
        const talk = button('cam-btn talk', 'mic', 'Talk');
        talk.title = 'Hold to talk';
        talk.addEventListener('pointerdown', (e) => {
            if (e.button !== 0 || !tile)
                return;
            talk.setPointerCapture?.(e.pointerId);
            tile.beginTalk();
        });
        for (const ev of ['pointerup', 'pointercancel', 'lostpointercapture', 'blur'])
            talk.addEventListener(ev, () => tile?.endTalk());
        talk.addEventListener('keydown', (e) => {
            if (e.key !== ' ' && e.key !== 'Enter')
                return;
            e.preventDefault();
            if (!e.repeat)
                tile?.beginTalk();
        });
        talk.addEventListener('keyup', (e) => (e.key === ' ' || e.key === 'Enter') && tile?.endTalk());
        const file = button('cam-btn', 'music', 'Play sound', (e) => tile?.toggleSoundFile({ keyboard: e.detail === 0 }));
        file.dataset.sounds = '';
        const speak = el('div', 'cam-row');
        speak.append(talk, file);
        const sound = button('cam-key', 'speaker', 'Sound', () => tile?.setSound(!tile.soundOn));
        const light = button('cam-key', 'bulb', 'Spotlight', () => run(light, 'light', lightOn ? 'off' : 'on', () => { lightOn = !lightOn; }));
        const siren = button('cam-key', 'siren', 'Siren', soundSiren);
        const keys = el('div', 'cam-row');
        keys.append(sound, light, siren);
        const back = button('cam-btn primary', 'play', 'Back to live', () => tile?.goLive());
        const save = button('cam-btn', 'download', 'Save as a video', saveVideo);
        const recorded = el('div', 'cam-recorded');
        recorded.append(back, save);
        const pan = el('div', 'cam-pan');
        pan.setAttribute('role', 'group');
        pan.setAttribute('aria-label', 'Pan and tilt');
        const pad4 = el('div', 'cam-pad');
        const middle = button('cam-pad-middle', 'rotate', null, () => run(middle, 'pan', 'rotate'));
        middle.title = 'Rotate 360°';
        middle.setAttribute('aria-label', middle.title);
        for (const [dir, icon, name] of [['up', 'chevron.up', 'Tilt up'], ['left', 'chevron.left', 'Pan left'], ['right', 'chevron.right', 'Pan right'], ['down', 'chevron.down', 'Tilt down']]) {
            const b = button(`cam-pad-${dir}`, icon, null, () => run(b, 'pan', dir));
            b.title = name;
            b.setAttribute('aria-label', name);
            pad4.append(b);
        }
        pad4.append(middle);
        const presets = el('div', 'cam-presets');
        presets.setAttribute('role', 'group');
        presets.setAttribute('aria-label', 'Go to saved position');
        for (let i = 0; i < 4; i++) {
            const b = button('', null, String(i + 1), () => run(b, 'preset', i));
            b.title = `Go to saved position ${i + 1}`;
            b.setAttribute('aria-label', b.title);
            presets.append(b);
        }
        pan.append(pad4, presets);
        const eventsHead = el('div', 'cam-events-head');
        const all = button('link-btn', null, 'All events', onAllEvents);
        eventsHead.append(el('h2', null, 'Events'), all);
        const list = el('div', 'cam-events');
        side.append(recorded, speak, keys, pan, eventsHead, list);
        async function run(b, action, arg, then) {
            const t = tile;
            if (!t || b.classList.contains('busy'))
                return false;
            b.classList.add('busy');
            try {
                await window.hub.cameraAction(t.deviceId, t.channel, action, arg);
                if (t !== tile)
                    return false;
                then?.();
                return true;
            }
            catch (e) {
                window.ui.toast(clean(e), { kind: 'error' });
                return false;
            }
            finally {
                b.classList.remove('busy');
                sync();
            }
        }
        async function soundSiren() {
            if (sirenOff) {
                const [action, arg] = sirenOff;
                if (await run(siren, action, arg))
                    endSiren();
                return;
            }
            const can = known.get(tile?.cameraKey);
            const ok = await window.ui.confirm({ message: 'Sound this camera’s siren for 10 seconds?', detail: 'It will be loud for anyone near the camera.', confirmLabel: 'Sound Siren', destructive: true });
            if (!ok || !can)
                return;
            if (await run(siren, can.siren ? 'sirenPulse' : 'alarm', 10)) {
                sirenOff = can.siren ? ['siren', 'off'] : ['alarmStop'];
                sirenTimer = setTimeout(endSiren, 10000);
                sync();
            }
        }
        function endSiren() {
            clearTimeout(sirenTimer);
            sirenOff = null;
            sync();
        }
        async function saveVideo() {
            const t = tile;
            if (!t?.playback)
                return;
            if (t.playback.event)
                return saveEvent(t, t.playback.event);
            const from = localTime(position());
            const r = save.getBoundingClientRect();
            const choice = await window.ui.menu([1, 5, 15, 30].map((m) => ({ id: String(m), label: `${m} min` })), { x: Math.round(r.left), y: Math.round(r.bottom + 4) });
            if (choice)
                t.saveFootage(from, Number(choice));
        }
        function saveEvent(t, ev) {
            if (t.anyTime)
                return t.saveFootage(localTime(ev.start), Math.max(1, Math.ceil((ev.end - ev.start) / 60000) || 1));
            t.saveRecording({ event: ev }, ev.start, ev.end > ev.start ? (ev.end - ev.start) / 1000 + 2 : 60);
        }
        const box = el('div', 'cam-day');
        const head = el('div', 'day-head');
        const earlier = button('day-step', 'chevron.left', null, () => go(-1));
        earlier.title = 'Previous day';
        earlier.setAttribute('aria-label', earlier.title);
        const later = button('day-step', 'chevron.right', null, () => go(1));
        later.title = 'Next day';
        later.setAttribute('aria-label', later.title);
        const pickDay = button('day-name', null, null, openCalendar);
        pickDay.title = 'Pick a day';
        const dayText = el('span', 'day-text');
        const timeText = el('span', 'day-time');
        const caret = el('span', 'day-caret');
        caret.append(window.Icon('chevron.down'));
        pickDay.append(dayText, timeText, caret);
        const calendar = el('input', 'day-calendar');
        calendar.type = 'date';
        calendar.tabIndex = -1;
        calendar.setAttribute('aria-hidden', 'true');
        calendar.addEventListener('change', () => {
            const [y, m, d] = calendar.value.split('-').map(Number);
            if (y > 1999)
                setDay(new Date(y, m - 1, d).getTime());
        });
        const exact = button('link-btn', null, 'Choose a time', () => tile?.togglePlaybackBar(position()));
        const zoom = button('link-btn', null, 'One hour', () => {
            hour = hour ? null : T.hourAround(position());
            draw();
        });
        const live = el('span', 'day-live', 'Live');
        head.append(earlier, pickDay, calendar, later, el('span', 'spacer'), exact, zoom, live);
        const line = el('div', 'day-line');
        line.tabIndex = 0;
        line.setAttribute('role', 'slider');
        line.setAttribute('aria-label', 'Timeline');
        line.setAttribute('aria-valuemin', '0');
        line.setAttribute('aria-valuemax', '100');
        const bar = el('div', 'day-bar');
        const past = el('div', 'day-past');
        const marks = el('div', 'day-marks');
        bar.append(past, marks);
        const needle = el('div', 'day-needle');
        const tip = el('div', 'day-tip hidden');
        line.append(bar, needle, tip);
        const times = el('div', 'day-times');
        const transport = el('div', 'day-transport');
        const previous = button('', 'chevron.left', null, () => play(T.neighbours(events, shownPlayback).before));
        previous.title = 'Previous event';
        const hold = button('hold', 'pause', null, () => {
            tile?.hold(!tile.held);
            sync();
        });
        const next = button('', 'chevron.right', null, () => play(T.neighbours(events, shownPlayback).after));
        next.title = 'Next event';
        for (const b of [previous, next])
            b.setAttribute('aria-label', b.title);
        transport.append(previous, hold, next);
        box.append(head, line, times, transport);
        new ResizeObserver(() => onDayHeight(box.isConnected ? box.offsetHeight : 0)).observe(box);
        const windowShown = () => hour || T.dayWindow(day);
        const position = () => tile?.playbackPosition() ?? Date.now();
        const hasDay = () => !!tile && (tile.anyTime || !!tile.feed);
        const near = () => ((windowShown().to - windowShown().from) * 12) / (line.clientWidth || 800);
        function timeAt(e) {
            const r = line.getBoundingClientRect();
            const w = windowShown();
            return w.from + (w.to - w.from) * Math.min(Math.max((e.clientX - r.left) / r.width, 0), 1);
        }
        const look = (at, dragged) => T.pick(at, events, { anyTime: tile.anyTime, near: near(), now: Date.now(), dragged });
        let dragging = false;
        let pressedAt = 0;
        let moved = false;
        function hover(e) {
            if (!tile)
                return;
            const at = timeAt(e);
            if (dragging && Math.abs(e.clientX - pressedAt) > 3)
                moved = true;
            const found = look(at, dragging && moved);
            const w = windowShown();
            const shown = found?.at ?? at;
            tip.replaceChildren(el('span', null, found?.live ? 'Live' : hour ? new Date(shown).toLocaleTimeString(locale(), { timeStyle: 'medium' }) : clock(shown)));
            if (found?.event)
                tip.append(el('span', null, T.title(found.event)));
            show(tip, true);
            const half = tip.offsetWidth / 2;
            const x = T.fraction(w, at) * line.clientWidth;
            tip.style.transform = `translateX(${Math.min(Math.max(x - half, 0), line.clientWidth - half * 2)}px)`;
            if (dragging)
                place(at);
        }
        line.addEventListener('pointerdown', (e) => {
            if (e.button !== 0)
                return;
            dragging = true;
            moved = false;
            pressedAt = e.clientX;
            line.setPointerCapture(e.pointerId);
            hover(e);
        });
        line.addEventListener('pointermove', hover);
        line.addEventListener('pointerleave', () => !dragging && show(tip, false));
        line.addEventListener('pointercancel', () => { dragging = false; show(tip, false); tick(); });
        line.addEventListener('pointerup', (e) => {
            if (!dragging)
                return;
            dragging = false;
            show(tip, false);
            choose(look(timeAt(e), moved));
            tick();
        });
        line.addEventListener('keydown', (e) => {
            const { before, after } = T.neighbours(events, position() - (tile?.playback ? 1000 : 0));
            if (e.key === 'ArrowLeft')
                play(before);
            else if (e.key === 'ArrowRight')
                play(after);
            else if (e.key === 'End')
                tile?.goLive();
            else
                return;
            e.preventDefault();
            e.stopPropagation();
        });
        function choose(found) {
            if (!found)
                return window.ui.toast('No events on this day.');
            if (found.live) {
                if (tile.playback)
                    tile.goLive();
                else if (tile.stopped)
                    tile.retryBtn.click();
            }
            else if (found.event && !tile.anyTime)
                tile.startEventPlayback(found.event, found.at);
            else
                tile.startPlayback(localTime(found.at));
        }
        function play(ev) {
            if (!ev || !tile)
                return;
            if (ev.playable === false)
                return window.ui.toast('This event has no recording.');
            if (tile.anyTime)
                tile.startPlayback(localTime(ev.start));
            else
                tile.startEventPlayback(ev);
        }
        function openCalendar() {
            calendar.value = localDate(day);
            calendar.max = localDate(Date.now());
            calendar.min = tile?.anyTime ? '' : localDate(T.dayStart(Date.now(), -28));
            calendar.showPicker();
        }
        const go = (days) => setDay(T.dayStart(day, days));
        function setDay(at) {
            const today = T.dayStart(Date.now());
            const oldest = tile?.anyTime ? 0 : T.dayStart(today, -28);
            day = Math.min(Math.max(T.dayStart(at), oldest), today);
            hour = null;
            load();
        }
        function place(at) {
            const w = windowShown();
            show(needle, at >= w.from && at <= w.to);
            needle.style.left = `${T.fraction(w, at) * 100}%`;
        }
        function tick() {
            if (!tile || day == null)
                return;
            const at = position();
            if (tile.playback && hour && (at < hour.from || at > hour.to)) {
                hour = T.hourAround(at);
                return draw();
            }
            if (!dragging)
                place(at);
            past.style.width = `${T.fraction(windowShown(), Date.now()) * 100}%`;
            const time = tile.playback && T.dayStart(at) === day ? clock(at) : '';
            if (timeText.textContent !== time)
                timeText.textContent = time;
            const said = tile.playback ? clock(at) : 'Live';
            if (line.getAttribute('aria-valuetext') !== said) {
                line.setAttribute('aria-valuetext', said);
                line.setAttribute('aria-valuenow', String(Math.round(T.fraction(windowShown(), at) * 100)));
            }
        }
        function draw() {
            if (!tile || day == null)
                return;
            const w = windowShown();
            const today = T.dayStart(Date.now());
            dayText.textContent = day === today ? 'Today' : day === T.dayStart(today, -1) ? 'Yesterday'
                : new Date(day).toLocaleDateString(locale(), { weekday: 'short', month: 'short', day: 'numeric' });
            later.disabled = day >= today;
            earlier.disabled = !tile.anyTime && day <= T.dayStart(today, -28);
            face(zoom, null, hour ? 'Whole day' : 'One hour');
            marks.replaceChildren(...events.filter((e) => e.start < w.to && Math.max(e.end, e.start) > w.from).map((e) => {
                const m = el('i', T.category(e));
                const from = T.fraction(w, e.start);
                m.style.left = `${from * 100}%`;
                m.style.width = `${(T.fraction(w, e.end) - from) * 100}%`;
                if (e.playable === false)
                    m.classList.add('noticed');
                return m;
            }));
            const hourly = w.to - w.from > 3 * HOUR;
            const at = T.labels(w, line.clientWidth > 620 ? 9 : 5);
            times.replaceChildren(...at.map((t, i) => {
                const s = el('span', null, hourly ? new Date(t).toLocaleTimeString(locale(), { hour: 'numeric' }) : clock(t));
                s.style.left = `${T.fraction(w, t) * 100}%`;
                s.dataset.at = i === 0 ? 'start' : i === at.length - 1 ? 'end' : '';
                return s;
            }));
            tick();
        }
        const pictures = new IntersectionObserver((entries) => {
            for (const { isIntersecting, target } of entries) {
                if (!isIntersecting)
                    continue;
                pictures.unobserve(target);
                const t = tile;
                pictureQueue = pictureQueue.then(async () => {
                    if (t !== tile || !target.isConnected)
                        return;
                    const src = await t.thumbLoader(target.picture).catch(() => null);
                    if (src && target.isConnected)
                        thumbnail(target, src);
                });
            }
        }, { root: list, rootMargin: '120px' });
        let pictureQueue = Promise.resolve();
        function thumbnail(host, src) {
            const img = Object.assign(document.createElement('img'), { src, alt: '', loading: 'lazy' });
            img.onerror = () => { img.remove(); host.classList.remove('picture'); };
            host.classList.add('picture');
            host.append(img);
        }
        function eventRow(ev) {
            const row = el('div', 'cam-event');
            row.event = ev;
            const main = el('button', 'cam-event-main');
            const icon = el('span', `cam-event-icon ${T.category(ev)}`);
            icon.append(window.Icon(EVENT_ICONS[T.category(ev)]));
            if (ev.thumbnail)
                thumbnail(icon, ev.thumbnail);
            else if ((ev.thumbPath || ev.picture) && tile.thumbLoader) {
                icon.picture = ev.thumbPath || ev.picture;
                pictures.observe(icon);
            }
            const seconds = ev.end > ev.start ? Math.round((ev.end - ev.start) / 1000) : 0;
            const copy = el('span', 'cam-event-copy');
            copy.append(el('span', 'cam-event-title', T.title(ev)));
            if (seconds)
                copy.append(el('span', 'cam-event-length', seconds >= 120 ? `${Math.round(seconds / 60)} min` : `${seconds}s`));
            main.append(icon, copy, el('span', 'cam-event-time', clock(ev.start)));
            main.addEventListener('click', () => play(ev));
            row.append(main);
            if (ev.playable !== false) {
                const dl = button('cam-event-save', 'download', null, () => saveEvent(tile, ev));
                dl.title = 'Save recording';
                dl.setAttribute('aria-label', dl.title);
                row.append(dl);
            }
            return row;
        }
        function drawEvents() {
            if (events.length)
                list.replaceChildren(...events.map(eventRow));
            else {
                const n = el('div', 'cam-events-note', loading ? 'Loading events…' : note?.text || 'No events on this day.');
                if (note?.failed && !loading)
                    n.append(button('link-btn', null, 'Try again', () => load({ force: true })));
                list.replaceChildren(n);
            }
            markPlaying();
        }
        function markPlaying() {
            const { playback } = tile || {};
            const plays = (e) => (playback.event ? e.start === Number(playback.event.start) : e.start <= shownPlayback && shownPlayback <= e.end);
            for (const row of list.children)
                row.classList?.toggle('playing', !!row.event && !!playback && plays(row.event));
        }
        function take(result, w) {
            const all = Array.isArray(result) ? result : result?.events || [];
            const now = all.map((e) => ({ ...e, start: Number(e.start), end: Number(e.end) || Number(e.start) }))
                .filter((e) => e.start >= w.from && e.start < w.to).sort((a, b) => b.start - a.start);
            const count = result?.summary?.count;
            note = !now.length && count ? { text: `${count} recording${count === 1 ? '' : 's'} on the HomeBase. These stay on the base station — this app can’t play them back.` } : null;
            events = now;
        }
        async function load({ force = false } = {}) {
            const mine = ++request;
            const t = tile;
            events = [];
            note = null;
            loading = !!t?.feed;
            draw();
            drawEvents();
            sync();
            if (!t?.feed)
                return;
            const w = T.dayWindow(day);
            const current = () => mine === request && t === tile;
            const update = (result) => { take(result, w); draw(); drawEvents(); sync(); };
            try {
                if (t.feed === 'recordings') {
                    const kept = recordings.get(t.cameraKey);
                    const result = !force && kept && Date.now() - kept.at < 120000 ? kept.result : await window.hub.cameraRecordings(t.deviceId, t.channel);
                    recordings.set(t.cameraKey, kept && result === kept.result ? kept : { at: Date.now(), result });
                    if (!current())
                        return;
                    loading = false;
                    return update(result);
                }
                const to = Math.min(w.to, Date.now());
                const saved = await window.hub.cameraEvents(t.deviceId, t.channel, w.from, to);
                if (!current())
                    return;
                loading = !saved.complete || force;
                update(saved);
                if (!loading)
                    return;
                const fresh = await window.hub.syncCameraEvents(t.deviceId, t.channel, w.from, to, force);
                if (!current())
                    return;
                loading = false;
                update(fresh);
            }
            catch (e) {
                if (!current())
                    return;
                loading = false;
                note = { text: clean(e), failed: true };
                drawEvents();
            }
        }
        const shown = (b) => !b.classList.contains('hidden');
        const watcher = new MutationObserver(() => sync());
        function sync() {
            if (!tile)
                return;
            const can = known.get(tile.cameraKey) || {};
            const playing = !!tile.playback;
            if (playing && tile.playbackAt !== shownPlayback) {
                shownPlayback = tile.playbackAt;
                const its = T.dayStart(shownPlayback);
                hour = T.hourAround(shownPlayback);
                if (its !== day) {
                    day = its;
                    load();
                    hour = T.hourAround(shownPlayback);
                }
                draw();
                markPlaying();
                list.querySelector('.playing')?.scrollIntoView({ block: 'nearest' });
            }
            else if (!playing && shownPlayback != null) {
                shownPlayback = null;
                hour = null;
                const today = T.dayStart(Date.now());
                if (day !== today) {
                    day = today;
                    load();
                }
                draw();
                markPlaying();
            }
            box.classList.toggle('recorded', playing);
            grid.classList.toggle('recorded', playing && hasDay());
            show(recorded, playing);
            show(speak, !playing && shown(tile.talkBtn));
            const talking = tile.talkBtn.classList;
            talk.classList.toggle('on', talking.contains('on'));
            talk.classList.toggle('busy', talking.contains('busy'));
            face(talk, null, talking.contains('on') ? 'Talking…' : 'Talk');
            file.classList.toggle('on', !!tile.playingFile);
            file.classList.toggle('busy', tile.fileBtn.classList.contains('busy'));
            face(file, tile.playingFile ? 'stop' : 'music', tile.playingFile ? 'Stop sound' : 'Play sound');
            show(sound, tile.hasAudio);
            sound.classList.toggle('on', tile.soundOn);
            sound.setAttribute('aria-pressed', String(!!tile.soundOn));
            face(sound, tile.soundOn ? 'speaker' : 'speaker.slash');
            show(light, !playing && !!can.light);
            light.classList.toggle('on', lightOn);
            light.setAttribute('aria-pressed', String(lightOn));
            show(siren, !playing && !!(can.siren || can.alarm));
            siren.classList.toggle('sounding', !!sirenOff);
            face(siren, sirenOff ? 'stop' : 'siren', sirenOff ? 'Stop siren' : 'Siren');
            show(keys, [sound, light, siren].some(shown));
            show(pan, !playing && !!(can.panTilt || can.presets));
            show(pad4, !!can.panTilt);
            show(middle, can.rotate !== false);
            show(presets, !!can.presets);
            show(eventsHead, !!tile.feed);
            show(list, !!tile.feed);
            show(exact, tile.anyTime);
            show(zoom, playing);
            show(live, !playing && tile.playing);
            show(transport, playing);
            face(hold, tile.held ? 'play' : 'pause');
            hold.title = tile.held ? 'Play' : 'Pause';
            hold.setAttribute('aria-label', hold.title);
            const { before, after } = T.neighbours(events, shownPlayback ?? Date.now());
            previous.disabled = !before;
            next.disabled = !after;
            show(side, [recorded, speak, keys, pan, list].some(shown));
            tick();
        }
        async function learn(t) {
            const key = t.cameraKey;
            try {
                const d = await window.hub.cameraDetails(t.deviceId, t.channel);
                known.set(key, d.actions || {});
                if (t !== tile)
                    return;
                lightOn = d.deterrence?.light === true;
            }
            catch {
                return;
            }
            sync();
        }
        let learning = null;
        function open(t) {
            if (t === tile)
                return sync();
            if (tile)
                leave();
            tile = t;
            if (hasDay())
                grid.append(box);
            show(side, false);
            day = T.dayStart(t.playback ? t.playbackAt : Date.now());
            hour = null;
            shownPlayback = null;
            lightOn = false;
            watcher.observe(t.el, { attributes: true, subtree: true, attributeFilter: ['class'] });
            load();
            ticker = setInterval(tick, 500);
            learning = setTimeout(() => learn(t), known.has(t.cameraKey) ? 1500 : 350);
        }
        function leave() {
            clearInterval(ticker);
            clearTimeout(learning);
            endSiren();
            watcher.disconnect();
            if (tile?.held)
                tile.hold(false);
            request++;
            tile = null;
            events = [];
            box.remove();
            grid.classList.remove('recorded');
            onDayHeight(0);
            show(side, false);
        }
        window.hub.onEventPushed?.(({ deviceId, channel }) => {
            if (deviceId !== tile?.deviceId || Number(channel) !== tile.channel || day !== T.dayStart(Date.now()))
                return;
            clearTimeout(pushed);
            pushed = setTimeout(() => refresh(), 1500);
        });
        let pushed = null;
        async function refresh() {
            const t = tile;
            if (!t || t.feed !== 'events')
                return;
            const w = T.dayWindow(day);
            const saved = await window.hub.cameraEvents(t.deviceId, t.channel, w.from, w.to).catch(() => null);
            if (!saved || t !== tile || w.from !== day)
                return;
            take(saved, w);
            draw();
            drawEvents();
        }
        return { open, close: leave, sync, redraw: draw };
    }
    window.CameraPage = { create };
})();
