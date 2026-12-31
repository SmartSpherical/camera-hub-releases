(function () {
    const $ = (sel) => document.querySelector(sel);
    const grid = $('#grid');
    const deviceList = $('#device-list');
    const dialog = $('#add-dialog');
    const form = $('#add-form');
    const searchInput = $('#search');
    const { toast, cleanError } = window.ui;
    const env = { platform: 'darwin', isMac: true };
    let devices = [];
    let filter = 'all';
    let tiles = [];
    let focused = null;
    let probeInfo = null;
    let query = '';
    const prefs = {
        get(key, fallback) {
            try {
                const v = localStorage.getItem(`camhub.${key}`);
                return v === null ? fallback : JSON.parse(v);
            }
            catch {
                return fallback;
            }
        },
        set(key, value) {
            try {
                localStorage.setItem(`camhub.${key}`, JSON.stringify(value));
            }
            catch {
            }
        },
    };
    const favorites = new Set(prefs.get('favorites', []));
    const hiddenCameras = new Set(prefs.get('hiddenCameras', []));
    let layoutCols = prefs.get('layout', 'auto');
    let autoplay = prefs.get('autoplay', true);
    const favKey = (deviceId, channel) => `${deviceId}:${channel}`;
    const saveFavorites = () => prefs.set('favorites', [...favorites]);
    let deviceOrder = prefs.get('deviceOrder', []);
    const cameraOrder = prefs.get('cameraOrder', {});
    function sortDevices(list) {
        const rank = new Map(deviceOrder.map((id, i) => [id, i]));
        return list
            .map((d, i) => [d, rank.has(d.id) ? rank.get(d.id) : 1e6 + i])
            .sort((a, b) => a[1] - b[1])
            .map(([d]) => d);
    }
    function orderedChannels(d) {
        const all = Array.from({ length: d.channelCount }, (_, i) => i + 1);
        const saved = (cameraOrder[d.id] || []).filter((ch) => ch >= 1 && ch <= d.channelCount);
        return [...new Set([...saved, ...all])];
    }
    const subgroups = prefs.get('subgroups', {});
    const saveSubgroups = () => prefs.set('subgroups', subgroups);
    function deviceSubgroups(d) {
        const valid = (ch) => ch >= 1 && ch <= d.channelCount;
        return (subgroups[d.id] || []).map((g) => ({ ...g, channels: [...new Set(g.channels.filter(valid))] }));
    }
    function subgroupOf(d, ch) {
        return deviceSubgroups(d).find((g) => g.channels.includes(ch)) || null;
    }
    const cameraLists = prefs.get('cameraLists', {});
    function followMovedCameras(list) {
        let changed = false;
        for (const d of list) {
            const ids = CameraPlaces.cameraIds(d);
            if (!ids)
                continue;
            const move = CameraPlaces.cameraMoves(cameraLists[d.id], ids);
            if (!move && cameraLists[d.id])
                continue;
            changed = true;
            cameraLists[d.id] = ids;
            if (!move)
                continue;
            for (const set of [favorites, hiddenCameras]) {
                const keys = CameraPlaces.moveKeys(set, d.id, move);
                set.clear();
                for (const key of keys)
                    set.add(key);
            }
            if (cameraOrder[d.id])
                cameraOrder[d.id] = cameraOrder[d.id].map(move);
            for (const g of subgroups[d.id] || [])
                g.channels = g.channels.map(move);
        }
        if (!changed)
            return;
        saveFavorites();
        prefs.set('hiddenCameras', [...hiddenCameras]);
        prefs.set('cameraOrder', cameraOrder);
        saveSubgroups();
        prefs.set('cameraLists', cameraLists);
    }
    function countHiddenCameras() {
        let count = 0;
        for (const d of devices)
            for (let ch = 1; ch <= d.channelCount; ch++)
                if (hiddenCameras.has(favKey(d.id, ch)))
                    count++;
        return count;
    }
    const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;
    const LAN_BRANDS = {
        ycc365: { label: 'YCC365 Plus', tint: 'tint-ycc', passHint: 'Often blank, or the one set in the app' },
        cam720: { label: 'Cam720', tint: 'tint-cam720', passHint: 'Often blank, or the one set in the Cam720 app' },
        arenti: { label: 'Arenti', tint: 'tint-arenti', passHint: 'Turn on ONVIF in the Arenti app; use that password' },
    };
    function brandIcon(d) {
        const brand = d.type === 'demo' ? d.demoBrand : d.type;
        return brand === 'lorex' ? 'recorder' : brand === 'eufy' ? 'shield' : 'video';
    }
    const keepsEveryMinute = (d) => d?.type === 'lorex' || d?.demoBrand === 'lorex';
    function brandTint(d) {
        const brand = d.type === 'demo' ? d.demoBrand : d.type;
        if (d.type === 'ycc365cloud')
            return 'tint-ycc';
        if (d.type === 'arenticloud')
            return 'tint-arenti';
        if (d.type === 'cam720cloud')
            return 'tint-cam720';
        if (d.type === 'v720cloud')
            return 'tint-v720';
        if (d.type === 'mydlinkcloud')
            return 'tint-dlink';
        if (d.brand && LAN_BRANDS[d.brand])
            return LAN_BRANDS[d.brand].tint;
        return brand === 'lorex' ? 'tint-lorex' : brand === 'eufy' ? 'tint-eufy' : 'tint-rtsp';
    }
    function deviceMeta(d) {
        const brand = d.type === 'demo' ? d.demoBrand : d.type;
        if (brand === 'lorex') {
            const where = d.hasLocal && d.hasRemote ? 'Home + Remote' : d.hasLocal ? 'Home' : d.hasRemote ? 'Remote' : '';
            return [d.model || 'Lorex', where].filter(Boolean).join(' · ');
        }
        if (brand === 'eufy')
            return `Eufy · ${plural(d.channelCount, 'camera')}`;
        if (d.type === 'ycc365cloud')
            return `YCC365 Plus · ${plural(d.channelCount, 'camera')}`;
        if (d.type === 'arenticloud')
            return `Arenti · ${plural(d.channelCount, 'camera')}`;
        if (d.type === 'cam720cloud')
            return `Cam720 · ${plural(d.channelCount, 'camera')}`;
        if (d.type === 'v720cloud')
            return `V720 · ${plural(d.channelCount, 'camera')}`;
        if (d.type === 'mydlinkcloud')
            return `D-Link · ${plural(d.channelCount, 'camera')}`;
        if (d.brand && LAN_BRANDS[d.brand])
            return LAN_BRANDS[d.brand].label;
        return 'RTSP camera';
    }
    const cameraName = (d, ch) => d.channelNames?.[ch] || (d.channelCount > 1 ? `Camera ${ch}` : d.name);
    const visibleTiles = () => tiles.filter((t) => !t.el.classList.contains('filtered-out'));
    function paintSeg(group) {
        const on = group.querySelector('.seg-btn.on');
        const thumb = group.querySelector('.seg-thumb');
        if (!thumb)
            return;
        if (!on || group.classList.contains('hidden')) {
            thumb.style.opacity = '0';
            return;
        }
        thumb.style.opacity = '1';
        thumb.style.setProperty('--x', `${on.offsetLeft}px`);
        thumb.style.setProperty('--w', `${on.offsetWidth}px`);
    }
    function setCameraHidden(tile, hidden) {
        if (focused === tile)
            exitFocus();
        const key = favKey(tile.deviceId, tile.channel);
        if (hidden)
            hiddenCameras.add(key);
        else
            hiddenCameras.delete(key);
        prefs.set('hiddenCameras', [...hiddenCameras]);
        renderSidebar();
        builtSignature = null;
        renderGrid();
        toast(hidden ? `Hidden “${tile.labelEl.textContent}”` : `Restored “${tile.labelEl.textContent}”`, { icon: hidden ? 'folder' : 'checkmark' });
    }
    const sidebarShown = new Set();
    const gridShown = new Set();
    function renderSidebar() {
        deviceList.replaceChildren();
        devices.forEach((d, index) => {
            const item = document.createElement('div');
            item.className = 'side-item device' + (filter === d.id ? ' active' : '');
            item.tabIndex = 0;
            item.setAttribute('role', 'listitem');
            item.dataset.deviceId = d.id;
            item.style.setProperty('--i', index);
            makeSideItemDraggable(item);
            if (sidebarShown.has(d.id))
                item.classList.add('settled');
            sidebarShown.add(d.id);
            const icon = document.createElement('span');
            icon.className = `side-icon ${brandTint(d)}`;
            icon.append(window.Icon(brandIcon(d)));
            const text = document.createElement('span');
            text.className = 'side-text';
            const title = document.createElement('span');
            title.className = 'side-title';
            title.textContent = d.name;
            const meta = document.createElement('span');
            meta.className = 'side-meta';
            meta.textContent = deviceMeta(d);
            text.append(title, meta);
            if (d.type === 'eufy' && d.status && d.status.state !== 'connected') {
                const s = d.status.state;
                if (s === 'needs-login' || s === 'error') {
                    meta.classList.add('warn');
                    meta.textContent = s === 'needs-login' ? 'Sign in again' : d.status.message || 'Not connected';
                    meta.title = 'Click to sign in to Eufy again';
                    meta.addEventListener('click', (e) => {
                        e.stopPropagation();
                        openDialog({ eufyAccount: d });
                    });
                }
                else if (s === 'connecting') {
                    meta.textContent = 'Connecting to Eufy…';
                }
            }
            else if (d.type === 'eufy' && d.status?.partial) {
                meta.classList.add('warn');
                meta.textContent = 'Finish signing in';
                meta.title = 'Some Eufy features need you to sign in again. Click to do it.';
                meta.addEventListener('click', (e) => {
                    e.stopPropagation();
                    openDialog({ eufyAccount: d });
                });
            }
            const trailing = document.createElement('span');
            trailing.className = 'side-trailing';
            const dot = document.createElement('span');
            dot.className = 'status-dot';
            dot.dataset.deviceId = d.id;
            const more = document.createElement('button');
            more.type = 'button';
            more.className = 'row-more';
            more.title = 'More';
            more.setAttribute('aria-label', `More options for ${d.name}`);
            more.append(window.Icon('ellipsis'));
            more.addEventListener('click', (e) => {
                e.stopPropagation();
                const r = more.getBoundingClientRect();
                deviceMenu(d, item, title, { x: Math.round(r.left), y: Math.round(r.bottom + 4) });
            });
            trailing.append(dot, more);
            title.addEventListener('dblclick', (e) => {
                e.stopPropagation();
                startRename(item, title, d);
            });
            item.append(icon, text, trailing);
            item.addEventListener('click', () => setFilter(d.id));
            item.addEventListener('keydown', (e) => {
                if (e.target !== item)
                    return;
                if (e.key === 'Enter')
                    setFilter(d.id);
                if (e.key === 'F2')
                    startRename(item, title, d);
            });
            item.addEventListener('contextmenu', (e) => {
                e.preventDefault();
                deviceMenu(d, item, title);
            });
            deviceList.append(item);
        });
        $('#nav-all').classList.toggle('active', filter === 'all');
        $('#nav-favorites').classList.toggle('active', filter === 'favorites');
        $('#nav-hidden').classList.toggle('active', filter === 'hidden');
        $('#nav-events').classList.toggle('active', filter === 'events');
        $('#nav-alerts').classList.toggle('active', filter === 'alerts');
        const total = devices.reduce((n, d) => n + d.channelCount, 0);
        $('#all-count').textContent = total || '';
        const favCount = countFavorites();
        $('#fav-count').textContent = favCount || '';
        $('#hidden-count').textContent = countHiddenCameras() || '';
        updateHealth();
        window.hub.setMenuDevices?.(devices.map((d) => ({ id: d.id, name: d.name })));
    }
    function countFavorites() {
        let n = 0;
        for (const d of devices) {
            for (let ch = 1; ch <= d.channelCount; ch++) {
                const key = favKey(d.id, ch);
                if (favorites.has(key) && !hiddenCameras.has(key))
                    n++;
            }
        }
        return n;
    }
    async function deviceMenu(d, item, title, at) {
        const items = [];
        if (['lorex', 'rtsp', 'eufy', 'ycc365cloud', 'arenticloud', 'cam720cloud', 'v720cloud', 'mydlinkcloud'].includes(d.type))
            items.push({ id: 'edit', label: 'Edit…' });
        items.push({ id: 'add', label: 'Add Camera…' });
        items.push({ id: 'rename', label: 'Rename…' });
        if (d.type === 'lorex' && (d.hasLocal || d.hasRemote)) {
            const mode = d.preferredMode || 'auto';
            items.push({
                label: 'Connection',
                submenu: [
                    { id: 'mode:auto', label: 'Automatic', type: 'radio', checked: mode === 'auto' },
                    { id: 'mode:local', label: 'Home Network', type: 'radio', checked: mode === 'local', enabled: !!d.hasLocal },
                    { id: 'mode:remote', label: 'Remote (Cloud)', type: 'radio', checked: mode === 'remote', enabled: !!d.hasRemote },
                ],
            });
        }
        if (d.type === 'eufy')
            items.push({ id: 'reauth', label: 'Sign In Again…' });
        items.push({ id: 'show', label: 'Show Cameras' });
        if (d.channelCount > 1)
            items.push({ id: 'subgroup', label: 'New Subgroup…' });
        items.push({ type: 'separator' }, { id: 'remove', label: `Remove “${d.name}”…` });
        const choice = await window.ui.menu(items, at);
        if (!choice)
            return;
        if (choice === 'edit')
            openDialog({ edit: d });
        else if (choice === 'add')
            openDialog(canSetUpOn(d) ? { setUpOn: d } : {});
        else if (choice === 'rename')
            startRename(item, title, d);
        else if (choice === 'reauth')
            openDialog({ eufyAccount: d });
        else if (choice === 'show')
            setFilter(d.id);
        else if (choice === 'subgroup')
            openSubgroupEditor(d);
        else if (choice.startsWith('mode:'))
            setMode(d, choice.slice(5));
        else if (choice === 'remove')
            removeDevice(d);
    }
    async function removeDevice(d) {
        const ok = await window.ui.confirm({
            message: `Are you sure you want to remove “${d.name}”?`,
            detail: 'It is only removed from Camera Hub — nothing changes on the recorder, cameras or account.',
            confirmLabel: 'Remove',
            destructive: true,
        });
        if (!ok)
            return;
        await window.hub.removeDevice(d.id);
        for (let ch = 1; ch <= d.channelCount; ch++)
            favorites.delete(favKey(d.id, ch));
        for (let ch = 1; ch <= d.channelCount; ch++)
            hiddenCameras.delete(favKey(d.id, ch));
        delete subgroups[d.id];
        saveSubgroups();
        saveFavorites();
        prefs.set('hiddenCameras', [...hiddenCameras]);
        if (filter === d.id)
            filter = 'all';
        await refresh();
        toast(`Removed “${d.name}”`, { icon: 'trash' });
    }
    function startRename(item, title, device) {
        const input = document.createElement('input');
        input.className = 'rename-input';
        input.value = device.name;
        input.setAttribute('aria-label', 'Device name');
        title.replaceWith(input);
        item.classList.add('renaming');
        input.focus();
        input.select();
        let done = false;
        const finish = async (save) => {
            if (done)
                return;
            done = true;
            const name = input.value.trim();
            if (save && name && name !== device.name) {
                try {
                    await window.hub.renameDevice(device.id, name);
                    await refresh();
                    return;
                }
                catch (err) {
                    toast(cleanError(err), { kind: 'error' });
                }
            }
            renderSidebar();
        };
        input.addEventListener('click', (e) => e.stopPropagation());
        input.addEventListener('keydown', (e) => {
            e.stopPropagation();
            if (e.key === 'Enter')
                finish(true);
            if (e.key === 'Escape')
                finish(false);
        });
        input.addEventListener('blur', () => finish(true));
    }
    function setFilter(f) {
        if (!['all', 'favorites', 'hidden', 'events', 'alerts'].includes(f) && !devices.some((d) => d.id === f))
            return;
        filter = f;
        exitFocus();
        renderSidebar();
        return renderGrid();
    }
    let eventsRequest = 0;
    let alertState = null;
    let browserEvents = [];
    let eventRangeInitialized = false;
    const expandedEventIds = new Set();
    const EVENT_TYPE_LABELS = {
        lorex: 'Lorex',
        eufy: 'Eufy',
        ycc365cloud: 'YCC365 Plus',
        arenticloud: 'Arenti',
        mydlinkcloud: 'D-Link',
        v720cloud: 'V720',
        cam720cloud: 'Cam720',
    };
    function eventCameraList(groups) {
        const supported = new Map(groups.filter((group) => group.supported || (group.type === 'lorex' && devices.some((device) => device.id === group.id && device.serial))).map((group) => [group.id, group]));
        return devices.flatMap((device) => {
            const group = supported.get(device.id);
            if (!group)
                return [];
            return group.cameras.map((camera) => ({
                device,
                channel: camera.channel,
                name: camera.name,
            }));
        });
    }
    function showEventNote(message, error = false) {
        const note = document.createElement('div');
        note.className = 'event-browser-note';
        note.textContent = message;
        if (error)
            note.dataset.kind = 'error';
        $('#event-browser-list').replaceChildren(note);
    }
    function eventGroups(events) {
        return window.EventGroups.groupEvents(events);
    }
    const pictureObserver = new IntersectionObserver((entries) => {
        for (const { isIntersecting, target } of entries) {
            if (!isIntersecting)
                continue;
            pictureObserver.unobserve(target);
            const { deviceId, channel, picture } = target.event;
            window.hub.eventPicture(deviceId, channel, picture).then((src) => {
                if (!src || !target.isConnected)
                    return;
                target.classList.add('event-browser-picture');
                target.replaceChildren(Object.assign(document.createElement('img'), { src, alt: '' }));
            }, () => { });
        }
    }, { rootMargin: '160px' });
    const EVENT_ICONS = { person: 'person', vehicle: 'car', motion: 'pulse', other: 'bell' };
    const eventClock = (at) => new Date(at).toLocaleTimeString(window.i18n?.dates, { hour: 'numeric', minute: '2-digit' });
    const eventLabel = (item) => item.label || (item.hasHuman ? 'Person detected' : 'Camera activity');
    function eventRow(item, compact = false) {
        const row = document.createElement('button');
        row.type = 'button';
        row.className = compact ? 'event-child-row' : 'event-browser-row';
        row.dataset.eventKey = eventIdentity(item);
        row.classList.toggle('playing', row.dataset.eventKey === shownEventKey);
        const at = new Date(item.start).toLocaleString(window.i18n?.dates);
        row.setAttribute('aria-label', item.playable === false ? `${item.cameraName}, ${at}` : `Play ${item.cameraName}, ${at}`);
        const kind = window.DayTimeline.category(item);
        const icon = document.createElement('span');
        icon.className = `row-icon ${kind}`;
        icon.append(window.Icon(EVENT_ICONS[kind]));
        if (item.picture) {
            icon.event = item;
            pictureObserver.observe(icon);
        }
        const copy = document.createElement('span');
        copy.className = 'event-browser-copy';
        const title = document.createElement('span');
        title.className = 'event-browser-title';
        title.textContent = eventLabel(item);
        const meta = document.createElement('span');
        meta.className = 'event-browser-meta';
        const seconds = item.end > item.start ? Math.round((item.end - item.start) / 1000) : 0;
        const length = !seconds ? null : seconds >= 120 ? `${Math.round(seconds / 60)} min` : `${seconds}s`;
        meta.textContent = [compact ? null : item.cameraName, length].filter(Boolean).join(' · ');
        if (!compact)
            meta.title = item.deviceName;
        const time = document.createElement('time');
        time.className = 'event-browser-time';
        time.dateTime = new Date(item.start).toISOString();
        time.textContent = eventClock(item.start);
        copy.append(title);
        if (meta.textContent)
            copy.append(meta);
        row.append(icon, copy, time);
        row.addEventListener('click', () => chooseEvent(item));
        return row;
    }
    function buildEventBundle(group, itemKeys, expanded) {
        const bundle = document.createElement('section');
        bundle.className = 'event-bundle';
        bundle.dataset.groupKey = itemKeys.at(-1);
        if (expanded)
            itemKeys.forEach((key) => expandedEventIds.add(key));
        const head = document.createElement('button');
        head.type = 'button';
        head.className = 'event-bundle-head';
        head.setAttribute('aria-expanded', String(expanded));
        const glyph = document.createElement('span');
        const kinds = new Set(group.items.map(window.DayTimeline.category));
        glyph.className = `row-icon ${kinds.size === 1 ? [...kinds][0] : ''}`;
        glyph.append(window.Icon('stack'));
        const copy = document.createElement('span');
        copy.className = 'event-browser-copy';
        const title = document.createElement('span');
        title.className = 'event-browser-title';
        title.textContent = `${group.items.length} events`;
        const meta = document.createElement('span');
        meta.className = 'event-browser-meta';
        const labels = [...new Set(group.items.map(eventLabel))];
        const first = group.items.at(-1).start;
        const last = group.items[0].start;
        meta.append(...[group.items[0].cameraName, ...labels.slice(0, 3), ...(labels.length > 3 ? ['…'] : [])].map((text) => Object.assign(document.createElement('span'), { textContent: text })));
        meta.title = group.items[0].deviceName;
        const time = document.createElement('time');
        time.className = 'event-browser-time';
        time.dateTime = new Date(last).toISOString();
        time.textContent = eventClock(last);
        time.title = `${eventClock(first)}–${eventClock(last)}`;
        copy.append(title, meta);
        head.append(glyph, copy, time, window.Icon('chevron.down'));
        const children = document.createElement('div');
        children.className = `event-bundle-items${expanded ? '' : ' hidden'}`;
        bundle.classList.toggle('expanded', expanded);
        for (const item of group.items)
            children.append(eventRow(item, true));
        head.addEventListener('click', () => {
            const open = head.getAttribute('aria-expanded') === 'true';
            head.setAttribute('aria-expanded', String(!open));
            children.classList.toggle('hidden', open);
            bundle.classList.toggle('expanded', !open);
            for (const key of itemKeys) {
                if (open)
                    expandedEventIds.delete(key);
                else
                    expandedEventIds.add(key);
            }
        });
        bundle.append(head, children);
        return bundle;
    }
    const reduceMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    function eventSection(at) {
        const today = window.DayTimeline.dayStart(Date.now());
        const day = window.DayTimeline.dayStart(at);
        if (day === today)
            return ['Night', 'Morning', 'Afternoon', 'Evening'][Math.floor(new Date(at).getHours() / 6)];
        if (day === window.DayTimeline.dayStart(today, -1))
            return 'Yesterday';
        return new Date(day).toLocaleDateString(window.i18n?.dates, { weekday: 'long', month: 'long', day: 'numeric' });
    }
    function shownEvents() {
        const kind = $('#events-kind').value;
        return kind === 'all' ? browserEvents : browserEvents.filter((event) => window.DayTimeline.category(event) === kind);
    }
    function renderBrowserEvents(events = shownEvents()) {
        const host = $('#event-browser-list');
        const scrollContainer = $('#events-column');
        eventPane.update(events);
        if (!events.length) {
            showEventNote('No camera events in this time range.');
            return;
        }
        const entries = [];
        let under = null;
        for (const group of eventGroups(events)) {
            const section = eventSection(group.items[0].start);
            if (section !== under) {
                under = section;
                entries.push({ key: `h:${section}`, sig: section, make: () => Object.assign(document.createElement('h2'), { className: 'event-section', textContent: section }) });
            }
            if (group.items.length === 1) {
                const item = group.items[0];
                const key = `e:${eventIdentity(item)}`;
                entries.push({ key, sig: key, make: () => eventRow(item) });
                continue;
            }
            const itemKeys = group.items.map(eventIdentity);
            const expanded = itemKeys.some((key) => expandedEventIds.has(key));
            const key = `g:${itemKeys.at(-1)}`;
            const sig = `${key}|${itemKeys.join(',')}|${expanded ? 1 : 0}`;
            entries.push({ key, sig, make: () => buildEventBundle(group, itemKeys, expanded) });
        }
        const existing = new Map();
        const firstTop = new Map();
        for (const node of host.children) {
            if (!node.dataset.key)
                continue;
            existing.set(node.dataset.key, node);
            firstTop.set(node.dataset.key, node.getBoundingClientRect().top);
        }
        const viewTop = scrollContainer.getBoundingClientRect().top;
        const anchor = [...host.children].find((node) => node.dataset.key && node.getBoundingClientRect().bottom > viewTop);
        const anchorKey = anchor?.dataset.key;
        const anchorTop = anchor ? anchor.getBoundingClientRect().top : null;
        const prevScrollTop = scrollContainer.scrollTop;
        const desired = [];
        const entered = new Set();
        for (const entry of entries) {
            const prev = existing.get(entry.key);
            let node;
            if (prev && prev.dataset.sig === entry.sig) {
                node = prev;
            }
            else {
                node = entry.make();
                node.dataset.key = entry.key;
                node.dataset.sig = entry.sig;
                if (!prev)
                    entered.add(node);
            }
            desired.push(node);
        }
        host.replaceChildren(...desired);
        const atTop = prevScrollTop <= 4;
        if (!atTop && anchorKey && Number.isFinite(anchorTop)) {
            const nextAnchor = desired.find((node) => node.dataset.key === anchorKey);
            if (nextAnchor)
                scrollContainer.scrollTop = prevScrollTop + nextAnchor.getBoundingClientRect().top - anchorTop;
        }
        if (reduceMotion?.matches)
            return;
        for (const node of desired) {
            if (entered.has(node))
                continue;
            const prev = firstTop.get(node.dataset.key);
            if (prev == null)
                continue;
            const delta = prev - node.getBoundingClientRect().top;
            if (Math.abs(delta) < 1)
                continue;
            node.animate([{ transform: `translateY(${delta}px)` }, { transform: 'translateY(0)' }], { duration: 280, easing: 'cubic-bezier(0.22, 0.61, 0.36, 1)' });
        }
        for (const node of entered) {
            node.animate([{ opacity: 0, transform: 'translateY(-10px)' }, { opacity: 1, transform: 'translateY(0)' }], { duration: 300, easing: 'cubic-bezier(0.22, 0.61, 0.36, 1)' });
        }
    }
    function inputDateTime(date) {
        const pad = (value) => String(value).padStart(2, '0');
        return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
    }
    function markEventRange(chosen) {
        for (const button of $('#events-range').querySelectorAll('.seg-btn'))
            button.classList.toggle('on', button === chosen);
        paintSeg($('#events-range'));
    }
    function selectEventDays(days) {
        const now = new Date();
        $('#events-to').value = inputDateTime(now);
        $('#events-from').value = inputDateTime(new Date(now.getTime() - Number(days) * 86400000));
        markEventRange(document.querySelector(`[data-event-days="${days}"]`));
        loadBrowserEvents();
    }
    function selectedEventRange() {
        const from = new Date($('#events-from').value).getTime();
        const to = new Date($('#events-to').value).getTime();
        if (!Number.isFinite(from) || !Number.isFinite(to) || to <= from)
            throw new Error('Choose a valid start and end time.');
        const now = Date.now();
        if (to > now + 60_000)
            throw new Error('The end time cannot be in the future.');
        if (to - from > 28 * 86400000)
            throw new Error('Choose a time range of 28 days or less.');
        if (from < now - 28 * 86400000)
            throw new Error('Events are retained for up to 28 days.');
        return { from, to: Math.min(to + 59_999, now) };
    }
    function updateEventTypeFilter(groups) {
        const select = $('#events-camera-type');
        const previous = select.value;
        const cameras = eventCameraList(groups);
        const options = [new Option('All cameras', 'all')];
        const systems = [...new Set(cameras.map((camera) => camera.device))];
        for (const type of new Set(systems.map((device) => device.type))) {
            if (systems.length > 1 && systems.filter((device) => device.type === type).length > 1 && EVENT_TYPE_LABELS[type])
                options.push(new Option(EVENT_TYPE_LABELS[type], `type:${type}`));
        }
        for (const device of systems) {
            const own = cameras.filter((camera) => camera.device === device);
            const group = document.createElement('optgroup');
            group.label = device.name;
            if (own.length > 1 && systems.length > 1)
                group.append(new Option('All cameras', `system:${device.id}`));
            group.append(...own.map((camera) => new Option(camera.name, `camera:${device.id}:${camera.channel}`)));
            options.push(group);
        }
        select.replaceChildren(...options);
        select.value = previous;
        if (select.selectedIndex < 0)
            select.value = 'all';
    }
    function cameraChosen({ device, channel }) {
        const value = $('#events-camera-type').value || 'all';
        return ['all', `type:${device.type}`, `system:${device.id}`, `camera:${device.id}:${channel}`].includes(value);
    }
    function decorateCameraEvents(result, camera) {
        const events = Array.isArray(result) ? result : result?.events || [];
        return events.map((event) => {
            const start = Number(event.start);
            if (!Number.isFinite(start))
                return null;
            return {
                ...event,
                start,
                end: Number(event.end) || start,
                deviceId: camera.device.id,
                deviceType: camera.device.type,
                deviceName: camera.device.name,
                channel: camera.channel,
                cameraName: camera.name,
            };
        }).filter(Boolean);
    }
    function eventIdentity(event) {
        return `${event.deviceId}:${event.channel}:${event.id ?? `${event.start}:${event.end ?? ''}`}`;
    }
    async function loadBrowserEvents({ force = false } = {}) {
        const request = ++eventsRequest;
        const status = $('#events-status');
        if (!eventRangeInitialized) {
            const now = new Date();
            $('#events-to').value = inputDateTime(now);
            $('#events-from').value = inputDateTime(new Date(now.getTime() - 86400000));
            eventRangeInitialized = true;
        }
        let range;
        try {
            range = selectedEventRange();
        }
        catch (error) {
            status.textContent = cleanError(error);
            return;
        }
        browserEvents = [];
        $('#events-warning').classList.add('hidden');
        showEventNote('Loading saved events…');
        status.textContent = force ? 'Refreshing selected events…' : 'Checking saved event history…';
        try {
            const state = await window.hub.cameraAlertsState();
            if (request !== eventsRequest)
                return;
            updateEventTypeFilter(state.groups);
            const cameras = eventCameraList(state.groups).filter(cameraChosen);
            let hasUnlistedRecordings = false;
            let failed = 0;
            const failures = [];
            let completed = 0;
            let next = 0;
            const eventById = new Map();
            const cachedByCamera = new Map();
            const cameraKey = (camera) => `${camera.device.id}:${camera.channel}`;
            const collectEvents = (result, camera) => {
                if (request !== eventsRequest)
                    return;
                if (result?.summary?.count)
                    hasUnlistedRecordings = true;
                for (const event of decorateCameraEvents(result, camera))
                    eventById.set(eventIdentity(event), event);
            };
            const updateBrowserEventList = (showEmpty = true) => {
                if (request !== eventsRequest)
                    return;
                browserEvents = [...eventById.values()].filter((event) => event.start >= range.from && event.start <= range.to);
                browserEvents.sort((a, b) => b.start - a.start);
                if (shownEvents().length || showEmpty)
                    renderBrowserEvents();
            };
            const cacheWorker = async () => {
                while (request === eventsRequest && next < cameras.length) {
                    const camera = cameras[next++];
                    try {
                        const cached = await window.hub.cameraEvents(camera.device.id, camera.channel, range.from, range.to);
                        if (request !== eventsRequest)
                            return;
                        cachedByCamera.set(cameraKey(camera), cached);
                        collectEvents(cached, camera);
                    }
                    catch (error) {
                        if (request !== eventsRequest)
                            return;
                        failed++;
                        failures.push(`${camera.name}: ${cleanError(error)}`);
                    }
                    finally {
                        completed++;
                        if (request === eventsRequest) {
                            status.textContent = `Read saved events for ${completed} of ${cameras.length} cameras${failed ? ` · ${failed} unavailable` : ''}`;
                        }
                    }
                }
            };
            status.textContent = cameras.length ? `Reading saved events for ${cameras.length} cameras…` : '';
            await Promise.all(Array.from({ length: Math.min(4, cameras.length) }, cacheWorker));
            if (request !== eventsRequest)
                return;
            const camerasToSync = cameras.filter((camera) => {
                const cached = cachedByCamera.get(cameraKey(camera));
                return cached && (force || !cached.complete);
            });
            updateBrowserEventList(!camerasToSync.length);
            next = 0;
            completed = 0;
            const pending = new Set();
            const syncWorker = async () => {
                while (request === eventsRequest && next < camerasToSync.length) {
                    const camera = camerasToSync[next++];
                    pending.add(camera.name);
                    try {
                        const result = await window.hub.syncCameraEvents(camera.device.id, camera.channel, range.from, range.to, force);
                        if (request !== eventsRequest)
                            return;
                        collectEvents(result, camera);
                        updateBrowserEventList(false);
                    }
                    catch (error) {
                        if (request !== eventsRequest)
                            return;
                        failed++;
                        failures.push(`${camera.name}: ${cleanError(error)}`);
                    }
                    finally {
                        completed++;
                        pending.delete(camera.name);
                        if (request === eventsRequest) {
                            const left = camerasToSync.length - completed;
                            const waiting = left && left === pending.size && left <= 2 ? ` · waiting for ${[...pending].join(', ')}` : '';
                            status.textContent = `Updated ${completed} of ${camerasToSync.length} uncached camera feeds${failed ? ` · ${failed} unavailable` : ''}${waiting}`;
                        }
                    }
                }
            };
            if (camerasToSync.length) {
                status.textContent = force
                    ? `Refreshing ${camerasToSync.length} selected camera feeds…`
                    : `Fetching uncached history for ${camerasToSync.length} cameras…`;
                await Promise.all(Array.from({ length: Math.min(4, camerasToSync.length) }, syncWorker));
            }
            if (request !== eventsRequest)
                return;
            updateBrowserEventList();
            if (failed) {
                const warning = $('#events-warning');
                warning.textContent = `${failed} camera event feed${failed === 1 ? '' : 's'} unavailable: ${failures.slice(0, 3).join(' · ')}`;
                warning.classList.remove('hidden');
            }
            status.textContent = browserEvents.length ? `${browserEvents.length} events · fetched history is saved on this computer`
                : `No camera events found in this time range across ${cameras.length} cameras.`;
            if (!browserEvents.length && hasUnlistedRecordings) {
                showEventNote('Recordings are stored on Eufy HomeBase and cannot be listed individually.');
            }
            if (!cameras.length)
                showEventNote('Add an event-capable camera system to see activity here.');
        }
        catch (error) {
            if (request !== eventsRequest)
                return;
            status.textContent = cleanError(error);
            showEventNote('Camera events could not be loaded.', true);
        }
    }
    function alertRow(name, title, onChange) {
        const row = document.createElement('label');
        row.className = 'alert-row';
        const text = document.createElement('span');
        text.className = 'alert-row-name';
        text.textContent = name;
        const input = document.createElement('input');
        input.type = 'checkbox';
        input.className = 'switch large';
        input.setAttribute('aria-label', title);
        input.addEventListener('change', async () => {
            input.disabled = true;
            try {
                renderAlertGroups(await onChange(input.checked));
            }
            catch (error) {
                toast(cleanError(error), { kind: 'error' });
                await refreshAlertGroups();
            }
        });
        row.append(text, input);
        return { row, input };
    }
    let alertRows = null;
    function buildAlertGroups(state) {
        alertRows = { sig: alertSignature(state), groups: [] };
        const sections = state.groups.map((group) => {
            const section = document.createElement('section');
            section.className = 'alert-group';
            const head = document.createElement('div');
            head.className = 'alert-group-head';
            const title = document.createElement('h2');
            title.textContent = group.name;
            const device = devices.find((d) => d.id === group.id);
            const brand = document.createElement('span');
            brand.textContent = EVENT_TYPE_LABELS[group.type === 'demo' ? device?.demoBrand : group.type] || (group.type === 'rtsp' ? 'RTSP camera' : '');
            head.append(title, brand);
            const card = document.createElement('div');
            card.className = 'alert-card';
            const rows = { all: null, cameras: [] };
            if (!group.supported) {
                const reason = document.createElement('p');
                reason.className = 'alert-reason';
                reason.textContent = group.reason;
                card.append(reason);
            }
            else {
                if (group.cameras.length > 1) {
                    rows.all = alertRow('All cameras', `Enable alerts for ${group.name}`, (on) => window.hub.setCameraGroupAlerts(group.id, on));
                    card.append(rows.all.row);
                }
                for (const camera of group.cameras) {
                    const row = alertRow(camera.name, `Enable alerts for ${camera.name}`, (on) => window.hub.setCameraAlert(group.id, camera.channel, on));
                    rows.cameras.push(row);
                    card.append(row.row);
                }
            }
            alertRows.groups.push(rows);
            section.append(head, card);
            return section;
        });
        if (!sections.length) {
            const note = document.createElement('div');
            note.className = 'event-browser-note';
            note.textContent = 'Add a camera system to manage alerts.';
            sections.push(note);
        }
        $('#alert-groups').replaceChildren(...sections);
    }
    const alertSignature = (state) => JSON.stringify(state.groups.map((group) => [group.id, group.name, group.supported, group.reason, group.cameras.map((camera) => [camera.channel, camera.name])]));
    function renderAlertGroups(state) {
        alertState = state;
        const toggle = $('#alerts-enabled');
        toggle.checked = state.enabled;
        toggle.disabled = !state.notificationsSupported;
        $('#alerts-status').textContent = state.notificationsSupported
            ? 'Checks every 15 minutes while the app is open'
            : 'Desktop notifications are unavailable on this system.';
        if (alertRows?.sig !== alertSignature(state))
            buildAlertGroups(state);
        $('#alert-groups').classList.toggle('off', !state.enabled);
        state.groups.forEach((group, i) => {
            const rows = alertRows.groups[i];
            const on = group.cameras.filter((camera) => camera.enabled).length;
            if (rows.all) {
                rows.all.input.checked = on === group.cameras.length;
                rows.all.input.disabled = !state.notificationsSupported;
            }
            rows.cameras.forEach(({ input }, n) => {
                input.checked = group.cameras[n].enabled;
                input.disabled = !state.notificationsSupported;
            });
        });
        updateAlertsTitle();
    }
    function updateAlertsTitle() {
        if (filter !== 'alerts' || !alertState)
            return;
        const cameras = alertState.groups.filter((group) => group.supported).flatMap((group) => group.cameras);
        $('#view-sub').textContent = !cameras.length ? 'No supported cameras yet'
            : !alertState.enabled ? 'Notifications are off.' : `On for ${cameras.filter((camera) => camera.enabled).length} of ${cameras.length} cameras`;
    }
    async function refreshAlertGroups() {
        try {
            renderAlertGroups(await window.hub.cameraAlertsState());
        }
        catch (error) {
            $('#alerts-status').textContent = cleanError(error);
        }
    }
    let shownEventKey = null;
    const eventPane = window.EventPane.create({
        host: $('#event-pane'),
        onOpen: (event) => playBrowserEvent(event),
        anyTime: (event) => keepsEveryMinute(devices.find((d) => d.id === event.deviceId)),
        onChange: (event) => {
            shownEventKey = event ? eventIdentity(event) : null;
            for (const row of $('#event-browser-list').querySelectorAll('[data-event-key]'))
                row.classList.toggle('playing', row.dataset.eventKey === shownEventKey);
        },
    });
    function chooseEvent(event) {
        if ($('#content').classList.contains('narrow'))
            return playBrowserEvent(event);
        eventPane.show(event);
    }
    async function playBrowserEvent(event) {
        await setFilter(hiddenCameras.has(favKey(event.deviceId, event.channel)) ? 'hidden' : event.deviceId);
        const tile = tiles.find((item) => item.deviceId === event.deviceId && item.channel === event.channel);
        if (!tile)
            return;
        tile.el.scrollIntoView({ block: 'center', behavior: 'smooth' });
        focus(tile);
        if (event.playable === false) {
            toast('This event has no recording, so here’s the camera live', { icon: 'video' });
            return;
        }
        if (tile.anyTime) {
            const date = new Date(event.start);
            const pad = (value) => String(value).padStart(2, '0');
            tile.startPlayback(`${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`);
        }
        else {
            tile.startEventPlayback(event);
        }
    }
    async function setMode(d, m) {
        try {
            const updated = await window.hub.setDeviceMode(d.id, m);
            if (updated) {
                const i = devices.findIndex((x) => x.id === d.id);
                if (i >= 0)
                    devices[i] = { ...updated, _mode: devices[i]._mode };
            }
            renderGrid();
            renderSidebar();
            toast(m === 'auto' ? 'Connecting automatically' : m === 'local' ? 'Using your home network' : 'Using the Lorex cloud', {
                icon: m === 'auto' ? 'auto' : m === 'local' ? 'house' : 'cloud',
            });
        }
        catch (err) {
            toast(cleanError(err), { kind: 'error' });
        }
    }
    let renderToken = 0;
    async function renderGrid() {
        const token = ++renderToken;
        builtSignature = `${filter}|${gridSignature()}`;
        window.CameraSettings.close();
        autoStarter.clear();
        for (const t of tiles)
            t.destroy();
        tiles = [];
        grid.replaceChildren();
        const browseMode = filter === 'events' || filter === 'alerts';
        document.body.classList.toggle('browse-mode', browseMode);
        document.body.classList.toggle('view-events', filter === 'events');
        if (filter !== 'events')
            eventPane.close();
        else
            requestAnimationFrame(() => paintSeg($('#events-range')));
        $('#events-view').classList.toggle('hidden', filter !== 'events');
        $('#alerts-view').classList.toggle('hidden', filter !== 'alerts');
        if (browseMode) {
            grid.classList.add('hidden');
            $('#empty').classList.add('hidden');
            $('#no-results').classList.add('hidden');
            document.body.classList.remove('no-devices');
            if (filter === 'events')
                loadBrowserEvents();
            else
                refreshAlertGroups();
            updateTitle();
            return;
        }
        const shown = filter === 'all' || filter === 'favorites' || filter === 'hidden' ? devices : devices.filter((d) => d.id === filter);
        const onlyFavorites = filter === 'favorites';
        const onlyHidden = filter === 'hidden';
        $('#events-view').classList.add('hidden');
        $('#alerts-view').classList.add('hidden');
        $('#empty').classList.toggle('hidden', devices.length > 0);
        grid.classList.toggle('hidden', devices.length === 0);
        document.body.classList.toggle('no-devices', devices.length === 0);
        updateConnSwitch(shown);
        updateTitle();
        const modeByDevice = {};
        await Promise.all(shown
            .filter((d) => d.type === 'lorex')
            .map(async (d) => {
            try {
                modeByDevice[d.id] = await window.hub.lorexResolveMode(d.id);
            }
            catch {
                modeByDevice[d.id] = null;
            }
        }));
        if (token !== renderToken)
            return;
        for (const d of shown)
            if (d.type === 'lorex')
                d._mode = modeByDevice[d.id];
        const sectioned = (filter === 'all' || onlyHidden) && shown.length > 1;
        let index = 0;
        for (const d of shown) {
            const isRemote = d.type === 'lorex' && modeByDevice[d.id] === 'remote';
            const showCamera = (ch) => {
                const key = favKey(d.id, ch);
                return onlyHidden ? hiddenCameras.has(key) : !hiddenCameras.has(key) && (!onlyFavorites || favorites.has(key));
            };
            const groups = filter === d.id || filter === 'all' ? deviceSubgroups(d) : [];
            const grouped = new Set(groups.flatMap((g) => g.channels));
            const plan = orderedChannels(d).filter((ch) => !grouped.has(ch) && showCamera(ch)).map((ch) => ({ ch, sub: null }));
            for (const g of groups) {
                const members = g.channels.filter(showCamera);
                plan.push({ head: g, count: members.length });
                for (const ch of members)
                    plan.push({ ch, sub: g.id });
            }
            if (!plan.length)
                continue;
            if (sectioned) {
                const head = sectionHead(d);
                const headKey = `${filter}|head|${d.id}`;
                if (gridShown.has(headKey))
                    head.classList.add('settled');
                gridShown.add(headKey);
                grid.append(head);
            }
            for (const step of plan) {
                if (step.head) {
                    const head = subgroupHead(d, step.head);
                    head.classList.toggle('nested', sectioned);
                    const headKey = `${filter}|sub|${step.head.id}`;
                    if (gridShown.has(headKey))
                        head.classList.add('settled');
                    gridShown.add(headKey);
                    grid.append(head, subgroupEmpty(d, step.head));
                    continue;
                }
                const { ch } = step;
                const name = cameraName(d, ch);
                const tile = new window.Tile({ deviceId: d.id, channel: ch, title: name, subtitle: onlyFavorites ? d.name : '' });
                tile.deviceName = d.name;
                tile.subgroupId = step.sub;
                tile.el.style.setProperty('--i', Math.min(index++, 12));
                tile.el.addEventListener('animationend', (e) => e.animationName === 'tile-in' && tile.el.classList.add('settled'), { once: false });
                const shownKey = `${filter}|${favKey(d.id, ch)}`;
                if (gridShown.has(shownKey))
                    tile.el.classList.add('settled', 'quiet');
                gridShown.add(shownKey);
                tile.setFavorite(favorites.has(favKey(d.id, ch)));
                tile.eufySerial = d.type === 'eufy' ? d.cameras?.[ch - 1]?.serial || null : null;
                if (d.type === 'demo' || (d.type === 'eufy' && d.cameras?.[ch - 1]?.battery))
                    loadPower(tile);
                if (onlyHidden) {
                    const restore = document.createElement('button');
                    restore.type = 'button';
                    restore.className = 'chip text restore';
                    restore.textContent = 'Restore';
                    restore.title = `Restore ${name}`;
                    restore.setAttribute('aria-label', `Restore ${name}`);
                    restore.addEventListener('click', (e) => {
                        e.stopPropagation();
                        setCameraHidden(tile, false);
                    });
                    tile.el.querySelector('.tile-controls').append(restore);
                }
                makeTileDraggable(tile);
                tile.starBtn.addEventListener('click', (e) => {
                    e.stopPropagation();
                    toggleFavorite(tile);
                });
                tile.expandBtn.addEventListener('click', (e) => {
                    e.stopPropagation();
                    focused !== tile ? focus(tile) : immersive ? setImmersive(false) : exitFocus();
                });
                tile.el.addEventListener('dblclick', () => (focused !== tile ? focus(tile) : immersive ? setImmersive(false) : exitFocus()));
                tile.el.addEventListener('click', () => {
                    if (focused && focused !== tile)
                        focus(tile);
                });
                tile.el.addEventListener('keydown', (e) => {
                    if (e.target !== tile.el)
                        return;
                    if (e.key === 'Enter')
                        focused === tile ? exitFocus() : focus(tile);
                });
                tile.el.addEventListener('contextmenu', (e) => {
                    e.preventDefault();
                    tileMenu(tile, d);
                });
                grid.append(tile.el);
                tiles.push(tile);
                const camera = d.type === 'eufy' ? d.cameras?.[ch - 1] : null;
                if (d.type === 'lorex' && modeByDevice[d.id])
                    tile.setMode(modeByDevice[d.id]);
                if (d.type === 'demo' && d.demoMode)
                    tile.setMode(d.demoMode);
                if (d.type === 'eufy' || d.type === 'ycc365cloud' || d.type === 'cam720cloud' || d.type === 'v720cloud')
                    tile.hdBtn.classList.add('hidden');
                tile.setHasAudio(d.demoBrand === 'eufy' || d.type === 'mydlinkcloud' || d.type === 'v720cloud' || d.type === 'cam720cloud' || d.type === 'arenticloud' || d.type === 'ycc365cloud' || d.type === 'eufy');
                tile.setCanTalk(d.demoBrand === 'eufy' || d.type === 'mydlinkcloud' || d.type === 'v720cloud' || d.type === 'eufy' || d.type === 'cam720cloud' || d.type === 'arenticloud' || d.type === 'ycc365cloud');
                if (isRemote) {
                    tile.onQuality = (q) => {
                        if (q !== 'main')
                            return;
                        for (const t of tiles) {
                            if (t !== tile && t.deviceId === d.id && !t.stopped) {
                                t.pause('Paused so the HD camera gets the full connection');
                            }
                        }
                    };
                }
                if (!onlyHidden && (d.type === 'eufy' || d.type === 'ycc365cloud' || d.type === 'arenticloud' || d.type === 'cam720cloud' || d.type === 'v720cloud' || d.type === 'mydlinkcloud' || (d.type === 'lorex' && (d.hasLocal || d.hasRemote)) || (d.type === 'rtsp' && d.brand) || d.type === 'demo')) {
                    tile.settingsBtn.classList.remove('hidden');
                    tile.settingsBtn.addEventListener('click', (e) => {
                        e.stopPropagation();
                        openSettings(tile, d);
                    });
                }
                tile.anyTime = !onlyHidden && keepsEveryMinute(d);
                tile.feed = onlyHidden ? null
                    : ['lorex', 'eufy', 'arenticloud', 'ycc365cloud'].includes(d.type) || ['lorex', 'eufy'].includes(d.demoBrand) ? 'events'
                        : ['mydlinkcloud', 'cam720cloud', 'v720cloud'].includes(d.type) ? 'recordings' : null;
                tile.onPlayback = () => {
                    if (immersive)
                        return false;
                    if (focused !== tile)
                        focus(tile);
                    return true;
                };
                if (d.type === 'demo' && (tile.anyTime || tile.feed))
                    tile.enablePlayback();
                if (!onlyHidden && d.type === 'lorex')
                    tile.enablePlayback();
                if (!onlyHidden && d.type === 'arenticloud') {
                    tile.enableEventPlayback(() => window.hub.arentiEvents(d.id, ch, 72));
                    tile.onOpenEvents = () => focused !== tile && focus(tile);
                }
                if (!onlyHidden && d.type === 'ycc365cloud') {
                    tile.enableEventPlayback(() => window.hub.yccEvents(d.id, ch));
                    tile.onOpenEvents = () => focused !== tile && focus(tile);
                }
                if (!onlyHidden && (d.type === 'mydlinkcloud' || d.type === 'cam720cloud' || d.type === 'v720cloud')) {
                    tile.enableEventPlayback(() => window.hub.cameraRecordings(d.id, ch));
                    tile.thumbLoader = (picture) => window.hub.eventPicture(d.id, ch, picture);
                    tile.onOpenEvents = () => focused !== tile && focus(tile);
                }
                if (!onlyHidden && d.type === 'eufy') {
                    tile.enableEventPlayback(() => window.hub.eufyEvents(d.id, ch));
                    tile.onOpenEvents = () => focused !== tile && focus(tile);
                    tile.thumbLoader = (thumbPath) => window.hub.eufyThumbnail(d.id, ch, thumbPath);
                }
                if (onlyHidden) {
                    tile.idle('This camera is hidden — restore it to show it in your camera views');
                }
                else if (camera?.battery) {
                    tile.idle('Battery camera — live view starts when you ask, to save battery');
                    window.hub
                        .eufyPicture(d.id, ch)
                        .then((src) => src && (tile.video.poster = src))
                        .catch(() => { });
                }
                else if (d.type === 'demo' && d.demoIdle?.includes(ch)) {
                    tile.idle('Battery camera — live view starts when you ask, to save battery');
                }
                else if (!autoplay) {
                    tile.autoIdle = true;
                    tile.idle('Autoplay is off — tap to play');
                }
                else {
                    queueStart(tile);
                }
            }
        }
        startQueued();
        syncSubgroupChrome();
        applySearch();
        updateTitle();
    }
    async function tileMenu(tile, d) {
        const fav = favorites.has(favKey(tile.deviceId, tile.channel));
        const hidden = hiddenCameras.has(favKey(tile.deviceId, tile.channel));
        const items = hidden
            ? [{ id: 'visibility', label: 'Restore Camera' }]
            : [
                { id: 'focus', label: focused === tile ? 'Back to All Cameras' : 'Expand' },
                { id: 'fav', label: fav ? 'Remove from Favorites' : 'Add to Favorites' },
                { id: 'rename', label: 'Rename Camera…' },
                { id: 'visibility', label: 'Hide Camera' },
            ];
        if (!hidden && !tile.hdBtn.classList.contains('hidden'))
            items.push({ id: 'hd', label: 'High Definition', type: 'checkbox', checked: tile.quality === 'main' });
        if (!hidden && !tile.settingsBtn.classList.contains('hidden'))
            items.push({ id: 'settings', label: 'Camera Settings…' });
        if (!hidden)
            items.push({ type: 'separator' }, { id: 'reconnect', label: 'Reconnect' });
        if (!hidden && filter !== d.id)
            items.push({ id: 'device', label: `Show All of “${d.name}”` });
        if (!hidden && (filter === d.id || filter === 'all') && !focused) {
            const groups = deviceSubgroups(d);
            const submenu = [{ id: 'move:', label: 'No Subgroup', type: 'radio', checked: !tile.subgroupId }];
            for (const g of groups)
                submenu.push({ id: `move:${g.id}`, label: g.name, type: 'radio', checked: tile.subgroupId === g.id });
            submenu.push({ type: 'separator' }, { id: 'newsub', label: 'New Subgroup…' });
            items.push({ type: 'separator' }, { label: 'Move to Subgroup', submenu });
        }
        const choice = await window.ui.menu(items);
        if (choice?.startsWith('move:'))
            return moveTileToSubgroup(tile, choice.slice(5) || null);
        if (choice === 'newsub')
            return openSubgroupEditor(d, { preselect: tile.channel });
        if (choice === 'focus')
            focused === tile ? exitFocus() : focus(tile);
        else if (choice === 'fav')
            toggleFavorite(tile);
        else if (choice === 'rename')
            startTileRename(tile);
        else if (choice === 'visibility')
            setCameraHidden(tile, !hidden);
        else if (choice === 'hd')
            tile.setQuality(tile.quality === 'main' ? 'sub' : 'main');
        else if (choice === 'settings')
            openSettings(tile, d);
        else if (choice === 'reconnect') {
            tile.attempts = 0;
            tile.transcode = false;
            tile.start();
        }
        else if (choice === 'device')
            setFilter(d.id);
    }
    function startTileRename(tile) {
        const label = tile.labelEl;
        const input = document.createElement('input');
        input.className = 'tile-rename';
        input.value = label.textContent;
        input.setAttribute('aria-label', 'Camera name');
        input.maxLength = 60;
        label.replaceWith(input);
        input.focus();
        input.select();
        let done = false;
        const finish = async (save) => {
            if (done)
                return;
            done = true;
            const name = input.value.trim();
            input.replaceWith(label);
            if (!save || !name || name === label.textContent)
                return;
            try {
                await window.hub.renameCamera(tile.deviceId, tile.channel, name);
                toast(`Renamed to “${name}”`, { kind: 'success' });
            }
            catch (err) {
                toast(cleanError(err), { kind: 'error' });
            }
        };
        for (const ev of ['click', 'dblclick', 'mousedown'])
            input.addEventListener(ev, (e) => e.stopPropagation());
        input.addEventListener('keydown', (e) => {
            e.stopPropagation();
            if (e.key === 'Enter')
                finish(true);
            if (e.key === 'Escape')
                finish(false);
        });
        input.addEventListener('blur', () => finish(true));
    }
    function openSettings(tile, d) {
        const current = d.channelNames?.[tile.channel] || tile.labelEl.textContent;
        window.CameraSettings.open({ deviceId: d.id, channel: tile.channel, title: current });
    }
    function toggleFavorite(tile) {
        const key = favKey(tile.deviceId, tile.channel);
        const on = !favorites.has(key);
        if (on)
            favorites.add(key);
        else
            favorites.delete(key);
        saveFavorites();
        tile.setFavorite(on);
        $('#fav-count').textContent = countFavorites() || '';
        if (!on && filter === 'favorites') {
            if (focused === tile)
                exitFocus();
            tile.el.classList.add('leaving');
            setTimeout(() => {
                tile.destroy();
                tiles = tiles.filter((t) => t !== tile);
                applySearch();
                updateTitle();
            }, 220);
        }
        toast(on ? `Added “${tile.labelEl.textContent}” to Favorites` : `Removed from Favorites`, { icon: on ? 'star.fill' : 'star' });
    }
    function updateConnSwitch(shown) {
        const sw = $('#conn-switch');
        const d = filter !== 'all' && filter !== 'favorites' && shown.length === 1 && shown[0].type === 'lorex' ? shown[0] : null;
        if (!d || !(d.hasRemote && d.hasLocal)) {
            sw.classList.add('hidden');
            return;
        }
        sw.classList.remove('hidden');
        for (const b of sw.querySelectorAll('[data-mode]')) {
            const m = b.dataset.mode;
            const on = (d.preferredMode || 'auto') === m;
            b.classList.toggle('on', on);
            b.setAttribute('aria-checked', String(on));
            b.setAttribute('role', 'radio');
            b.disabled = (m === 'local' && !d.hasLocal) || (m === 'remote' && !d.hasRemote);
            b.onclick = () => !on && setMode(d, m);
        }
        requestAnimationFrame(() => paintSeg(sw));
    }
    function layout() {
        const vis = visibleTiles();
        const n = vis.length;
        const auto = Math.min(n <= 1 ? 1 : n <= 4 ? 2 : n <= 9 ? 3 : 4, Math.max(2, Math.floor((grid.clientWidth || 1200) / 270)));
        const cols = layoutCols === 'auto' ? auto : Math.max(1, Math.min(Number(layoutCols) || auto, 4));
        grid.style.setProperty('--cols', cols);
        grid.classList.toggle('single', cols === 1);
        if (focused)
            grid.style.setProperty('--strip-n', Math.max(vis.length - 1, 1));
        grid.classList.toggle('solo', vis.length < 2);
        const first = vis[0];
        const group = first ? vis.filter((t) => (filter === 'favorites' || t.deviceId === first.deviceId) && t.subgroupId === first.subgroupId).length : 0;
        const big = layoutCols === 'auto' && cols >= 3 && group > 2 * (cols - 2) ? first : null;
        for (const t of tiles)
            t.el.classList.toggle('big', t === big);
        const seg = $('#layout-seg');
        for (const b of seg.querySelectorAll('[data-cols]')) {
            const on = String(layoutCols) === b.dataset.cols;
            b.classList.toggle('on', on);
            b.setAttribute('aria-checked', String(on));
            b.setAttribute('role', 'radio');
        }
        requestAnimationFrame(() => paintSeg(seg));
    }
    let gridWidth = 0;
    new ResizeObserver(() => {
        if (focused || grid.clientWidth === gridWidth)
            return;
        gridWidth = grid.clientWidth;
        requestAnimationFrame(layout);
    }).observe(grid);
    function setLayout(cols) {
        layoutCols = cols === 'auto' ? 'auto' : Number(cols);
        prefs.set('layout', layoutCols);
        layout();
    }
    function sectionHead(d) {
        const head = document.createElement('div');
        head.className = 'grid-section-head';
        head.dataset.deviceId = d.id;
        const title = document.createElement('button');
        title.type = 'button';
        title.className = 'grid-section-title';
        title.textContent = d.name;
        title.title = `Show only ${d.name}`;
        title.addEventListener('click', () => setFilter(d.id));
        const meta = document.createElement('span');
        meta.className = 'grid-section-meta';
        const parts = [];
        if (d.type === 'lorex')
            parts.push(d._mode === 'remote' ? 'Cloud' : d._mode === 'local' ? 'Home network' : d.model || 'Lorex');
        else if (d.type === 'eufy')
            parts.push('Eufy');
        else if (d.type === 'demo')
            parts.push(deviceMeta(d).split(' · ')[0]);
        else if (/cloud$/.test(d.type))
            parts.push('Cloud');
        else if (d.type === 'rtsp' && d.brand)
            parts.push('Home network');
        else
            parts.push('RTSP');
        parts.push(plural(d.channelCount, 'camera'));
        meta.textContent = parts.join(' · ');
        head.append(title, meta);
        return head;
    }
    let dragTile = null;
    function moveNode(parent, node, before) {
        if (parent.moveBefore)
            parent.moveBefore(node, before);
        else {
            parent.insertBefore(node, before);
            node.querySelector('video')?.play().catch(() => { });
        }
    }
    function clearDropMarks() {
        for (const el of grid.querySelectorAll('.drop-before, .drop-after'))
            el.classList.remove('drop-before', 'drop-after');
    }
    function makeTileDraggable(tile) {
        const el = tile.el;
        el.draggable = true;
        el.addEventListener('dragstart', (e) => {
            if (focused)
                return e.preventDefault();
            dragTile = tile;
            el.classList.add('dragging');
            e.dataTransfer.effectAllowed = 'move';
            e.dataTransfer.setData('text/plain', tile.title || '');
        });
        el.addEventListener('dragend', () => {
            el.classList.remove('dragging');
            clearDropMarks();
            dragTile = null;
        });
        el.addEventListener('dragover', (e) => {
            if (!dragTile || dragTile === tile || dragTile.deviceId !== tile.deviceId)
                return;
            e.preventDefault();
            e.dataTransfer.dropEffect = 'move';
            const r = el.getBoundingClientRect();
            const after = e.clientX > r.left + r.width / 2;
            clearDropMarks();
            el.classList.add(after ? 'drop-after' : 'drop-before');
        });
        el.addEventListener('drop', (e) => {
            if (!dragTile || dragTile === tile || dragTile.deviceId !== tile.deviceId)
                return;
            e.preventDefault();
            const after = el.classList.contains('drop-after');
            clearDropMarks();
            moveNode(grid, dragTile.el, after ? el.nextSibling : el);
            saveCameraOrder(tile.deviceId);
            saveSubgroupMembership(tile.deviceId);
        });
    }
    function saveCameraOrder(deviceId) {
        const d = devices.find((x) => x.id === deviceId);
        if (!d)
            return;
        const shownOrder = tiles
            .slice()
            .sort((a, b) => (a.el.compareDocumentPosition(b.el) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1))
            .filter((t) => t.deviceId === deviceId)
            .map((t) => t.channel);
        const rest = orderedChannels(d).filter((ch) => !shownOrder.includes(ch));
        cameraOrder[deviceId] = [...shownOrder, ...rest];
        prefs.set('cameraOrder', cameraOrder);
        tiles.sort((a, b) => (a.el.compareDocumentPosition(b.el) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1));
        layout();
    }
    function subgroupHead(d, g) {
        const head = document.createElement('div');
        head.className = 'grid-subgroup-head';
        head.dataset.deviceId = d.id;
        head.dataset.subgroupId = g.id;
        const title = document.createElement('button');
        title.type = 'button';
        title.className = 'subgroup-title';
        title.textContent = g.name;
        title.title = 'Edit Subgroup…';
        title.addEventListener('click', () => openSubgroupEditor(d, { group: g.id }));
        const count = document.createElement('span');
        count.className = 'subgroup-count';
        const rule = document.createElement('span');
        rule.className = 'subgroup-rule';
        rule.setAttribute('aria-hidden', 'true');
        const more = document.createElement('button');
        more.type = 'button';
        more.className = 'subgroup-more';
        more.title = 'More';
        more.setAttribute('aria-label', `More options for ${g.name}`);
        more.append(window.Icon('ellipsis'));
        const menu = (at) => subgroupMenu(d, g.id, at);
        more.addEventListener('click', (e) => {
            e.stopPropagation();
            const r = more.getBoundingClientRect();
            menu({ x: Math.round(r.left), y: Math.round(r.bottom + 4) });
        });
        head.addEventListener('contextmenu', (e) => {
            e.preventDefault();
            menu();
        });
        head.append(title, count, rule, more);
        makeSubgroupDropTarget(head, d, g.id);
        return head;
    }
    function subgroupEmpty(d, g) {
        const el = document.createElement('button');
        el.type = 'button';
        el.className = 'subgroup-empty hidden';
        el.dataset.subgroupId = g.id;
        el.append(window.Icon('plus'));
        const text = document.createElement('span');
        text.textContent = 'Drag cameras here, or click to choose them';
        el.append(text);
        el.addEventListener('click', () => openSubgroupEditor(d, { group: g.id }));
        makeSubgroupDropTarget(el, d, g.id);
        return el;
    }
    function makeSubgroupDropTarget(el, d, groupId) {
        const accepts = () => dragTile && dragTile.deviceId === d.id;
        el.addEventListener('dragover', (e) => {
            if (!accepts())
                return;
            e.preventDefault();
            e.dataTransfer.dropEffect = 'move';
            clearDropMarks();
            el.classList.add('drop-into');
        });
        el.addEventListener('dragleave', (e) => {
            if (!el.contains(e.relatedTarget))
                el.classList.remove('drop-into');
        });
        el.addEventListener('drop', (e) => {
            if (!accepts())
                return;
            e.preventDefault();
            el.classList.remove('drop-into');
            clearDropMarks();
            const zone = grid.querySelector(`.subgroup-empty[data-subgroup-id="${groupId}"]`);
            moveNode(grid, dragTile.el, zone.nextSibling);
            saveCameraOrder(d.id);
            saveSubgroupMembership(d.id);
        });
    }
    function saveSubgroupMembership(deviceId) {
        const d = devices.find((x) => x.id === deviceId);
        if (!d || (filter !== deviceId && filter !== 'all'))
            return;
        const groups = deviceSubgroups(d);
        if (!groups.length)
            return;
        const shown = new Map(groups.map((g) => [g.id, []]));
        const placed = new Set();
        let current = null;
        for (const el of grid.children) {
            if (el.classList.contains('grid-section-head'))
                current = null;
            if (el.classList.contains('grid-subgroup-head')) {
                current = el.dataset.deviceId === deviceId ? el.dataset.subgroupId : null;
                continue;
            }
            const t = tiles.find((x) => x.el === el);
            if (!t || t.deviceId !== deviceId)
                continue;
            t.subgroupId = current;
            placed.add(t.channel);
            if (current)
                shown.get(current).push(t.channel);
        }
        subgroups[deviceId] = groups.map((g) => ({ id: g.id, name: g.name, channels: [...shown.get(g.id), ...g.channels.filter((ch) => !placed.has(ch))] }));
        saveSubgroups();
        syncSubgroupChrome();
    }
    function syncSubgroupChrome() {
        const searching = !!query.trim();
        let head = null;
        let n = 0;
        const finish = () => {
            if (!head)
                return;
            head.querySelector('.subgroup-count').textContent = plural(n, 'camera');
            head.classList.toggle('hidden', searching && n === 0);
            grid.querySelector(`.subgroup-empty[data-subgroup-id="${head.dataset.subgroupId}"]`)?.classList.toggle('hidden', n > 0 || searching);
        };
        for (const el of grid.children) {
            if (el.classList.contains('grid-subgroup-head') || el.classList.contains('grid-section-head')) {
                finish();
                head = el.classList.contains('grid-subgroup-head') ? el : null;
                n = 0;
            }
            else if (el.classList.contains('tile') && !(searching && el.classList.contains('filtered-out')))
                n++;
        }
        finish();
    }
    function moveTileToSubgroup(tile, groupId) {
        const d = devices.find((x) => x.id === tile.deviceId);
        if (!d || (tile.subgroupId || null) === groupId)
            return;
        let before = null;
        if (!groupId)
            before = grid.querySelector(`.grid-subgroup-head[data-device-id="${d.id}"]`);
        else {
            const head = grid.querySelector(`.grid-subgroup-head[data-subgroup-id="${groupId}"]`);
            let el = head?.nextElementSibling;
            while (el && !el.classList.contains('grid-subgroup-head') && !el.classList.contains('grid-section-head'))
                el = el.nextElementSibling;
            before = el;
        }
        moveNode(grid, tile.el, before);
        saveCameraOrder(d.id);
        saveSubgroupMembership(d.id);
        const name = deviceSubgroups(d).find((g) => g.id === groupId)?.name;
        toast(name ? `Moved to “${name}”` : 'Moved out of the subgroup', { icon: 'folder' });
    }
    async function subgroupMenu(d, groupId, at) {
        const groups = deviceSubgroups(d);
        const i = groups.findIndex((g) => g.id === groupId);
        if (i < 0)
            return;
        const choice = await window.ui.menu([
            { id: 'edit', label: 'Edit Subgroup…' },
            { id: 'up', label: 'Move Up', enabled: i > 0 },
            { id: 'down', label: 'Move Down', enabled: i < groups.length - 1 },
            { type: 'separator' },
            { id: 'delete', label: 'Delete Subgroup…' },
        ], at);
        if (choice === 'edit')
            openSubgroupEditor(d, { group: groupId });
        else if (choice === 'up' || choice === 'down') {
            const j = i + (choice === 'up' ? -1 : 1);
            [groups[i], groups[j]] = [groups[j], groups[i]];
            subgroups[d.id] = groups;
            saveSubgroups();
            renderGrid();
        }
        else if (choice === 'delete')
            deleteSubgroup(d, groupId);
    }
    async function deleteSubgroup(d, groupId) {
        const g = deviceSubgroups(d).find((x) => x.id === groupId);
        if (!g)
            return false;
        const ok = await window.ui.confirm({
            message: `Delete the subgroup “${g.name}”?`,
            detail: 'Its cameras move back to the top of this page. Nothing changes on the cameras themselves.',
            confirmLabel: 'Delete',
            destructive: true,
        });
        if (!ok)
            return false;
        subgroups[d.id] = deviceSubgroups(d).filter((x) => x.id !== groupId);
        if (!subgroups[d.id].length)
            delete subgroups[d.id];
        saveSubgroups();
        await renderGrid();
        toast(`Deleted “${g.name}”`, { icon: 'trash' });
        return true;
    }
    function updateSubgroupButton() {
        const d = devices.find((x) => x.id === filter);
        $('#new-subgroup').classList.toggle('hidden', !d || d.channelCount < 2 || !!focused);
    }
    const subDialog = $('#subgroup-dialog');
    const subForm = $('#subgroup-form');
    const picker = $('#subgroup-picker');
    let subEditing = null;
    function openSubgroupEditor(d, { group: groupId = null, preselect = null } = {}) {
        const groups = deviceSubgroups(d);
        const g = groups.find((x) => x.id === groupId) || null;
        subEditing = { device: d, groupId: g?.id || null };
        $('#subgroup-title').textContent = g ? 'Edit Subgroup' : 'New Subgroup';
        $('#subgroup-sub').textContent = `Choose cameras from ${d.name}, then drag them into the order you want.`;
        $('#subgroup-save').textContent = g ? 'Save' : 'Create';
        $('#subgroup-delete').classList.toggle('hidden', !g);
        $('#subgroup-error').classList.add('hidden');
        const icon = $('#subgroup-icon');
        icon.className = `sheet-icon ${brandTint(d)}`;
        const name = $('#subgroup-name');
        name.value = g?.name || '';
        name.placeholder = `Subgroup ${groups.length + 1}`;
        const picked = g ? [...g.channels] : preselect ? [preselect] : [];
        const rest = orderedChannels(d).filter((ch) => !picked.includes(ch));
        picker.replaceChildren(...[...picked, ...rest].map((ch) => pickerRow(d, ch, picked.includes(ch), groups, g)));
        syncPicker();
        subDialog.showModal();
        name.focus();
        if (g)
            name.select();
    }
    function pickerRow(d, ch, on, groups, g) {
        const row = document.createElement('li');
        row.className = 'picker-row';
        row.tabIndex = 0;
        row.dataset.channel = ch;
        row.setAttribute('role', 'option');
        const check = document.createElement('span');
        check.className = 'picker-check';
        check.setAttribute('aria-hidden', 'true');
        const text = document.createElement('span');
        text.className = 'picker-text';
        const title = document.createElement('span');
        title.className = 'picker-name';
        title.textContent = cameraName(d, ch);
        text.append(title);
        const other = groups.find((x) => x !== g && x.id !== g?.id && x.channels.includes(ch));
        const notes = [];
        if (other)
            notes.push(`In “${other.name}”`);
        if (hiddenCameras.has(favKey(d.id, ch)))
            notes.push('Hidden');
        if (notes.length) {
            const meta = document.createElement('span');
            meta.className = 'picker-meta';
            meta.textContent = notes.join(' · ');
            text.append(meta);
        }
        const grip = document.createElement('span');
        grip.className = 'picker-grip';
        grip.title = 'Drag to reorder';
        grip.append(window.Icon('grip'));
        row.append(check, text, grip);
        row.classList.toggle('on', on);
        row.addEventListener('click', () => togglePick(row));
        row.addEventListener('keydown', (e) => {
            if (e.key === ' ' || (e.key === 'Enter' && !e.metaKey && !e.ctrlKey)) {
                e.preventDefault();
                togglePick(row);
            }
            else if (e.altKey && (e.key === 'ArrowUp' || e.key === 'ArrowDown') && row.classList.contains('on')) {
                e.preventDefault();
                const sib = e.key === 'ArrowUp' ? row.previousElementSibling : row.nextElementSibling;
                if (!sib?.classList.contains('on'))
                    return;
                picker.insertBefore(row, e.key === 'ArrowUp' ? sib : sib.nextSibling);
                row.focus();
                syncPicker();
            }
            else if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
                e.preventDefault();
                (e.key === 'ArrowUp' ? row.previousElementSibling : row.nextElementSibling)?.focus();
            }
        });
        row.draggable = true;
        row.addEventListener('dragstart', (e) => {
            if (!row.classList.contains('on'))
                return e.preventDefault();
            pickerDrag = row;
            row.classList.add('dragging');
            e.dataTransfer.effectAllowed = 'move';
            e.dataTransfer.setData('text/plain', title.textContent);
        });
        row.addEventListener('dragend', () => {
            row.classList.remove('dragging');
            for (const el of picker.querySelectorAll('.drop-before, .drop-after'))
                el.classList.remove('drop-before', 'drop-after');
            pickerDrag = null;
        });
        row.addEventListener('dragover', (e) => {
            if (!pickerDrag || pickerDrag === row || !row.classList.contains('on'))
                return;
            e.preventDefault();
            const r = row.getBoundingClientRect();
            const after = e.clientY > r.top + r.height / 2;
            for (const el of picker.querySelectorAll('.drop-before, .drop-after'))
                el.classList.remove('drop-before', 'drop-after');
            row.classList.add(after ? 'drop-after' : 'drop-before');
        });
        row.addEventListener('drop', (e) => {
            if (!pickerDrag || pickerDrag === row || !row.classList.contains('on'))
                return;
            e.preventDefault();
            const after = row.classList.contains('drop-after');
            row.classList.remove('drop-before', 'drop-after');
            picker.insertBefore(pickerDrag, after ? row.nextSibling : row);
            syncPicker();
        });
        return row;
    }
    let pickerDrag = null;
    function togglePick(row) {
        const on = !row.classList.contains('on');
        row.classList.toggle('on', on);
        const firstOff = [...picker.children].find((el) => el !== row && !el.classList.contains('on'));
        picker.insertBefore(row, firstOff || null);
        row.focus();
        syncPicker();
    }
    function syncPicker() {
        let n = 0;
        for (const row of picker.children) {
            const on = row.classList.contains('on');
            row.setAttribute('aria-selected', String(on));
            row.querySelector('.picker-check').textContent = on ? String(++n) : '';
        }
        $('#subgroup-picked').textContent = n ? `${plural(n, 'camera')} picked` : 'None picked yet';
    }
    subForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        if (!subEditing)
            return;
        const { device: d, groupId } = subEditing;
        const nameInput = $('#subgroup-name');
        const name = nameInput.value.trim() || nameInput.placeholder;
        const channels = [...picker.querySelectorAll('.picker-row.on')].map((row) => Number(row.dataset.channel));
        const groups = deviceSubgroups(d);
        if (groups.some((g) => g.id !== groupId && g.name.toLowerCase() === name.toLowerCase())) {
            const err = $('#subgroup-error');
            err.replaceChildren(window.Icon('warning'), document.createTextNode('A subgroup with this name already exists.'));
            err.classList.remove('hidden');
            nameInput.focus();
            return;
        }
        const next = groups.map((g) => (g.id === groupId ? { ...g, name, channels } : { ...g, channels: g.channels.filter((ch) => !channels.includes(ch)) }));
        if (!groupId)
            next.push({ id: `sg-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`, name, channels });
        subgroups[d.id] = next;
        saveSubgroups();
        subDialog.close();
        subEditing = null;
        if (filter !== d.id)
            await setFilter(d.id);
        else
            await renderGrid();
        toast(groupId ? `Saved “${name}”` : `Added “${name}”`, { icon: 'folder' });
    });
    $('#subgroup-cancel').addEventListener('click', () => subDialog.close());
    $('#subgroup-delete').addEventListener('click', async () => {
        if (!subEditing?.groupId)
            return;
        const { device, groupId } = subEditing;
        if (await deleteSubgroup(device, groupId)) {
            subDialog.close();
            subEditing = null;
        }
    });
    $('#subgroup-name').addEventListener('input', () => $('#subgroup-error').classList.add('hidden'));
    $('#new-subgroup').addEventListener('click', () => {
        const d = devices.find((x) => x.id === filter);
        if (d)
            openSubgroupEditor(d);
    });
    let dragDeviceId = null;
    function makeSideItemDraggable(item) {
        item.draggable = true;
        item.addEventListener('dragstart', (e) => {
            dragDeviceId = item.dataset.deviceId;
            item.classList.add('dragging');
            e.dataTransfer.effectAllowed = 'move';
            e.dataTransfer.setData('text/plain', dragDeviceId);
        });
        item.addEventListener('dragend', () => {
            item.classList.remove('dragging');
            for (const el of deviceList.querySelectorAll('.drop-before, .drop-after'))
                el.classList.remove('drop-before', 'drop-after');
            dragDeviceId = null;
        });
        item.addEventListener('dragover', (e) => {
            if (!dragDeviceId || dragDeviceId === item.dataset.deviceId)
                return;
            e.preventDefault();
            const r = item.getBoundingClientRect();
            const after = e.clientY > r.top + r.height / 2;
            for (const el of deviceList.querySelectorAll('.drop-before, .drop-after'))
                el.classList.remove('drop-before', 'drop-after');
            item.classList.add(after ? 'drop-after' : 'drop-before');
        });
        item.addEventListener('drop', (e) => {
            if (!dragDeviceId || dragDeviceId === item.dataset.deviceId)
                return;
            e.preventDefault();
            const after = item.classList.contains('drop-after');
            const ids = devices.map((d) => d.id).filter((id) => id !== dragDeviceId);
            ids.splice(ids.indexOf(item.dataset.deviceId) + (after ? 1 : 0), 0, dragDeviceId);
            deviceOrder = ids;
            prefs.set('deviceOrder', deviceOrder);
            devices = sortDevices(devices);
            renderSidebar();
            builtSignature = null;
            refresh();
        });
    }
    function applySearch() {
        if (filter === 'events' || filter === 'alerts')
            return;
        const q = query.trim().toLowerCase();
        for (const t of tiles) {
            const hay = `${t.labelEl.textContent} ${t.deviceName || ''}`.toLowerCase();
            t.el.classList.toggle('filtered-out', !!q && !hay.includes(q));
        }
        for (const head of grid.querySelectorAll('.grid-section-head')) {
            const any = tiles.some((t) => t.deviceId === head.dataset.deviceId && !t.el.classList.contains('filtered-out'));
            head.classList.toggle('hidden', !any);
        }
        syncSubgroupChrome();
        if (focused && focused.el.classList.contains('filtered-out'))
            exitFocus();
        const none = devices.length > 0 && visibleTiles().length === 0;
        const ph = $('#no-results');
        ph.classList.toggle('hidden', !none);
        grid.classList.toggle('hidden', none || devices.length === 0);
        if (none) {
            const iconHost = $('#no-results-icon');
            if (q) {
                iconHost.replaceChildren(window.Icon('search'));
                $('#no-results-title').textContent = `No Results for “${query.trim()}”`;
                $('#no-results-text').textContent = 'Check the spelling or try a different camera name.';
            }
            else if (filter === 'favorites') {
                iconHost.replaceChildren(window.Icon('star'));
                $('#no-results-title').textContent = 'No Favorites Yet';
                $('#no-results-text').textContent = 'Hover over a camera and click the star to keep it here — handy for the few you check most.';
            }
            else if (filter === 'hidden') {
                iconHost.replaceChildren(window.Icon('folder'));
                $('#no-results-title').textContent = 'No Hidden Cameras';
                $('#no-results-text').textContent = 'Cameras you hide will appear here, where you can restore them.';
            }
            else {
                iconHost.replaceChildren(window.Icon('video'));
                $('#no-results-title').textContent = 'No Cameras';
                const canSetUp = devices.some((d) => (filter === 'all' || d.id === filter) && !d.channelCount && ['arenticloud', 'ycc365cloud', 'cam720cloud', 'v720cloud', 'mydlinkcloud', 'eufy'].includes(d.type));
                $('#no-results-text').textContent = canSetUp ? 'To add the first one, edit this system and choose “Set Up a New Camera”.' : 'This system has no cameras to show yet.';
            }
        }
        layout();
        updateTitle();
    }
    function focus(tile) {
        if (autoplay && tile.autoIdle && tile.stopped)
            startNow(tile);
        if (focused && focused !== tile)
            focused.setSound(false);
        focused = tile;
        grid.classList.add('focused');
        for (const t of tiles)
            t.el.classList.toggle('is-focused', t === tile);
        $('#exit-focus').classList.remove('hidden');
        $('#focus-nav').classList.toggle('hidden', visibleTiles().length < 2);
        document.body.classList.add('focus-mode');
        layout();
        updateTitle();
        page.open(tile);
        mirrorTile();
        tileWatcher.disconnect();
        tileWatcher.observe(tile.el, { attributes: true, subtree: true, attributeFilter: ['class'] });
        tile.el.focus({ preventScroll: true });
    }
    const MIRRORED = [['#focus-star', 'starBtn'], ['#focus-hd', 'hdBtn'], ['#focus-settings', 'settingsBtn']];
    function mirrorTile() {
        if (!focused)
            return;
        for (const [id, name] of MIRRORED) {
            const own = focused[name];
            const b = $(id);
            b.classList.toggle('hidden', own.classList.contains('hidden'));
            b.classList.toggle('on', own.classList.contains('on'));
            b.title = own.title;
            b.setAttribute('aria-label', own.title);
            b.setAttribute('aria-pressed', String(own.classList.contains('on')));
        }
        $('#focus-star').replaceChildren(window.Icon(focused.starBtn.classList.contains('on') ? 'star.fill' : 'star'));
    }
    for (const [id, name] of MIRRORED)
        $(id).addEventListener('click', () => focused?.[name].click());
    const tileWatcher = new MutationObserver(mirrorTile);
    const page = window.CameraPage.create({
        grid,
        side: $('#camera-side'),
        onAllEvents: () => setFilter('events'),
        onDayHeight: (px) => grid.style.setProperty('--day-h', `${px}px`),
    });
    new ResizeObserver(([entry]) => {
        $('#content').classList.toggle('narrow', entry.contentRect.width < 900);
        if (focused)
            page.redraw();
    }).observe($('#content'));
    let immersive = false;
    let enteredFullScreen = false;
    function setImmersive(on) {
        if (on === immersive)
            return;
        immersive = on;
        document.body.classList.toggle('immersive', on);
        const isFull = document.body.classList.contains('is-fullscreen');
        if (on && !isFull) {
            enteredFullScreen = true;
            window.hub.toggleFullScreen();
        }
        else if (!on && enteredFullScreen) {
            enteredFullScreen = false;
            if (isFull)
                window.hub.toggleFullScreen();
        }
    }
    function exitFocus() {
        setImmersive(false);
        tileWatcher.disconnect();
        page.close();
        focused?.setSound(false);
        const was = focused;
        focused = null;
        grid.classList.remove('focused');
        for (const t of tiles)
            t.el.classList.remove('is-focused');
        $('#exit-focus').classList.add('hidden');
        $('#focus-nav').classList.add('hidden');
        document.body.classList.remove('focus-mode');
        layout();
        updateTitle();
        if (was)
            requestAnimationFrame(() => was.el.scrollIntoView({ block: 'nearest' }));
    }
    function step(delta) {
        const vis = visibleTiles();
        if (!vis.length)
            return;
        const i = focused ? vis.indexOf(focused) : -1;
        const next = vis[(i + delta + vis.length) % vis.length];
        focus(next);
    }
    function updateTitle() {
        const title = $('#view-title');
        const sub = $('#view-sub');
        if (focused) {
            title.textContent = focused.labelEl.textContent;
            const vis = visibleTiles();
            $('#focus-pos').textContent = `${vis.indexOf(focused) + 1} of ${vis.length}`;
            sub.textContent = focused.deviceName || '';
            return;
        }
        if (filter === 'all')
            title.textContent = 'All Cameras';
        else if (filter === 'favorites')
            title.textContent = 'Favorites';
        else if (filter === 'hidden')
            title.textContent = 'Hidden Cameras';
        else if (filter === 'events')
            title.textContent = 'Events';
        else if (filter === 'alerts')
            title.textContent = 'Alerts';
        else
            title.textContent = devices.find((d) => d.id === filter)?.name || '';
        updateSubgroupButton();
        updateHealth();
    }
    function updateHealth() {
        const vis = tiles.filter((t) => !t.el.classList.contains('filtered-out'));
        const live = vis.filter((t) => t.playing).length;
        const sub = $('#view-sub');
        if (filter === 'alerts')
            updateAlertsTitle();
        else if (!focused) {
            if (!devices.length)
                sub.textContent = '';
            else if (!vis.length)
                sub.textContent = '';
            else {
                const busy = vis.some((t) => t.el.dataset.state === 'busy');
                sub.textContent = `${plural(vis.length, 'camera')} · ${live ? `${live} live` : busy ? 'connecting' : 'paused'}`;
            }
        }
        for (const dot of deviceList.querySelectorAll('.status-dot')) {
            const id = dot.dataset.deviceId;
            const d = devices.find((x) => x.id === id);
            const own = tiles.filter((t) => t.deviceId === id);
            let state = 'idle';
            if (d?.type === 'eufy' && d.status && d.status.state !== 'connected') {
                state = d.status.state === 'connecting' ? 'busy' : 'bad';
            }
            else if (own.some((t) => t.playing))
                state = 'ok';
            else if (own.length && own.every((t) => t.el.dataset.state === 'error'))
                state = 'bad';
            else if (own.some((t) => t.el.dataset.state === 'busy'))
                state = 'busy';
            if (dot.dataset.state !== state) {
                dot.dataset.state = state;
                dot.title = { ok: 'Live', bad: 'Not connected', busy: 'Connecting…', idle: '' }[state];
            }
        }
        const all = tiles.length;
        const allLive = tiles.filter((t) => t.playing).length;
        const health = $('#health');
        const text = $('#health-text');
        let state;
        let msg;
        if (!devices.length) {
            state = 'idle';
            msg = 'No cameras yet';
        }
        else if (!all) {
            state = 'idle';
            msg = `${plural(devices.length, 'system')}`;
        }
        else if (allLive === all) {
            state = 'ok';
            msg = all === 1 ? 'Camera live' : `All ${all} cameras live`;
        }
        else if (allLive) {
            state = 'ok';
            msg = `${allLive} of ${all} live`;
        }
        else if (tiles.some((t) => t.el.dataset.state === 'busy')) {
            state = 'busy';
            msg = 'Connecting…';
        }
        else {
            state = 'idle';
            msg = `${plural(all, 'camera')} paused`;
        }
        if (health.dataset.state !== state)
            health.dataset.state = state;
        if (text.textContent !== msg)
            text.textContent = msg;
    }
    const newClock = () => new Intl.DateTimeFormat(window.i18n?.dates, { hour: 'numeric', minute: '2-digit', second: '2-digit' });
    let clockFmt = newClock();
    function updatePlayAll() {
        $('#play-all').classList.toggle('hidden', !visibleTiles().some(waitsForPlayAll));
    }
    const waitsForPlayAll = (t) => t.stopped && t.el.dataset.state === 'idle' && (!autoplay || t.autoIdle);
    function playAll() {
        for (const t of visibleTiles()) {
            if (waitsForPlayAll(t))
                startAuto(t);
        }
        autoStarter.grace();
        updatePlayAll();
    }
    function startAuto(tile) {
        startNow(tile);
        tile.auto = true;
    }
    function startNow(tile) {
        tile.auto = false;
        tile.autoIdle = false;
        tile.attempts = 0;
        tile.start();
    }
    const autoStarter = new window.AutoplayLimit.Starter({
        limit: window.AutoplayLimit.computerLimit(),
        all: () => tiles,
        state: (t) => (t.failing ? 'off' : t.stopped ? (t.autoIdle ? 'waiting' : 'off') : t.playing ? 'live' : 'connecting'),
        start: startAuto,
        hold: holdCameras,
        pausable: pausableTiles,
        measure: measurePlayback,
    });
    function queueStart(tile) {
        tile.autoIdle = true;
        tile.stopped = true;
        tile.setStatus('Waiting for its turn…');
    }
    async function startQueued() {
        const queue = tiles.filter((t) => t.autoIdle && t.stopped);
        if (!autoplay || !queue.length)
            return;
        computer ||= window.hub.computer().catch(() => ({}));
        autoStarter.limit = window.AutoplayLimit.computerLimit(await computer);
        if (autoplay && queue.every((t) => tiles.includes(t)))
            autoStarter.run(queue);
    }
    let computer = null;
    let heldBefore = false;
    function holdCameras(cameras, reason) {
        if (!cameras.length)
            return;
        const why = {
            computer: 'Waiting until your computer is less busy — tap to play now',
            network: 'Waiting for a better connection — tap to play now',
            limit: 'Not started, so your computer keeps up — tap to play',
        }[reason];
        for (const t of cameras) {
            t.autoIdle = true;
            if (t.stopped)
                t.idle(why);
            else
                t.pause(why, { keepOpen: false });
        }
        updatePlayAll();
        if (!heldBefore)
            toast('Some cameras are waiting, so the others play smoothly. Play All starts them.', { icon: 'info' });
        heldBefore = true;
    }
    function pausableTiles() {
        const inView = (t) => {
            const r = t.el.getBoundingClientRect();
            return r.width > 0 && r.bottom > 0 && r.top < window.innerHeight;
        };
        return tiles
            .filter((t) => t.auto && !t.stopped && t !== focused && !t.playback && !t.soundOn && !t.talking && !t.playingFile)
            .reverse()
            .map((t) => [t, inView(t)])
            .sort((a, b) => a[1] - b[1])
            .map(([t]) => t);
    }
    const playedBefore = new WeakMap();
    async function measurePlayback() {
        const { cpu = 0, struggling = false } = await window.hub.computer().catch(() => ({}));
        if (document.hidden)
            return null;
        const at = performance.now();
        const videos = [];
        for (const t of tiles) {
            if (t.stopped || t.playback)
                continue;
            if (!t.playing) {
                if (at - (playedBefore.get(t)?.at ?? -Infinity) < 20000)
                    videos.push({ shown: 0 });
                continue;
            }
            const is = { at, key: t.streamKey, time: t.video.currentTime };
            const was = playedBefore.get(t);
            playedBefore.set(t, is);
            if (was?.key !== is.key || is.time < was.time || at - was.at > 10000)
                continue;
            videos.push({ shown: ((is.time - was.time) * 1000) / (at - was.at) });
        }
        return { cpu, struggling, videos };
    }
    function setAutoplay(on) {
        autoplay = on;
        prefs.set('autoplay', on);
        $('#autoplay-switch').checked = on;
        $('#autoplay-pref').checked = on;
        if (on) {
            for (const t of tiles)
                if (t.autoIdle && t.stopped)
                    queueStart(t);
            startQueued();
        }
        else {
            autoStarter.clear();
            for (const t of tiles)
                if (t.autoIdle && t.stopped)
                    t.idle('Autoplay is off — tap to play');
        }
        updatePlayAll();
        toast(on ? 'Cameras will play automatically' : 'Cameras will wait until you tap play', { icon: on ? 'play' : 'info' });
    }
    for (const id of ['#autoplay-switch', '#autoplay-pref'])
        $(id).addEventListener('change', (e) => setAutoplay(e.target.checked));
    $('#play-all').addEventListener('click', playAll);
    function tick() {
        const now = clockFmt.format(new Date());
        for (const t of tiles) {
            const show = t.playing && !t.playback;
            const next = show ? now : '';
            if (t.clockEl.textContent !== next)
                t.clockEl.textContent = next;
        }
        updateHealth();
        updatePlayAll();
    }
    setInterval(tick, 1000);
    function showStep(id) {
        for (const s of form.querySelectorAll('.step'))
            s.classList.toggle('hidden', s.id !== id);
        showError(null);
        const first = form.querySelector(`#${id} input:not([type=hidden]):not(.hidden input), #${id} .add-row, #${id} .brand-card`);
        requestAnimationFrame(() => first?.focus());
    }
    function showError(msg) {
        const el = $('#form-error');
        el.replaceChildren();
        if (msg)
            el.append(window.Icon('warning'), document.createTextNode(msg));
        el.classList.toggle('hidden', !msg);
    }
    function setPasswordShown(input, shown) {
        input.type = shown ? 'text' : 'password';
        const btn = input.parentElement?.querySelector(':scope > .pw-toggle');
        if (!btn)
            return;
        btn.replaceChildren(window.Icon(shown ? 'eye.slash' : 'eye'));
        btn.title = shown ? 'Hide password' : 'Show password';
        btn.setAttribute('aria-label', btn.title);
        btn.setAttribute('aria-pressed', String(shown));
    }
    for (const input of form.querySelectorAll('input[type=password]')) {
        const wrap = document.createElement('span');
        wrap.className = 'pw-field';
        input.replaceWith(wrap);
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'pw-toggle';
        btn.tabIndex = 0;
        btn.addEventListener('click', (e) => {
            e.preventDefault();
            setPasswordShown(input, input.type === 'password');
            input.focus();
        });
        wrap.append(input, btn);
        input.spellcheck = false;
        setPasswordShown(input, false);
    }
    const savedPasswords = new WeakMap();
    function hideAllPasswords() {
        for (const input of form.querySelectorAll('.pw-field > input'))
            setPasswordShown(input, false);
    }
    async function fillSavedPassword(input, load) {
        savedPasswords.delete(input);
        let pw = '';
        try {
            pw = (await load()) || '';
        }
        catch {
            return;
        }
        if (!pw || input.value)
            return;
        input.value = pw;
        savedPasswords.set(input, pw);
    }
    const isSavedPassword = (input) => savedPasswords.has(input) && savedPasswords.get(input) === input.value;
    const fillDevicePassword = (input, id) => id && fillSavedPassword(input, () => window.hub.savedPassword(id));
    let editing = null;
    let addReturn = false;
    let eufySetupOn = null;
    function openDialog(opts = {}) {
        if (dialog.open)
            return;
        addReturn = false;
        eufySetupOn = null;
        form.reset();
        hideAllPasswords();
        probeInfo = null;
        editing = opts.edit || null;
        $('#probe-result').classList.add('hidden');
        resetEufy(opts.eufyAccount || (editing?.type === 'eufy' ? editing : null), { edit: editing?.type === 'eufy' });
        keyReturnStep = null;
        $('#lorex-title').textContent = editing ? 'Edit Recorder' : 'Lorex Recorder';
        $('#save-lorex').textContent = editing ? 'Save' : 'Add Recorder';
        $('#rtsp-title').textContent = editing ? 'Edit Camera' : 'Camera with an RTSP Address';
        $('#save-rtsp').textContent = editing ? 'Save' : 'Add Camera';
        for (const b of form.querySelectorAll('[data-back]'))
            b.textContent = editing ? 'Cancel' : 'Back';
        const f = form.elements;
        f.password.placeholder = editing ? 'Unchanged' : '';
        f.url.placeholder = editing ? 'Unchanged — paste a new address to replace it' : 'rtsp://user:password@192.168.1.60:554/stream1';
        if (editing?.type === 'lorex') {
            f.name.value = editing.name || '';
            f.host.value = editing.host || '';
            f.serial.value = editing.serial || '';
            f.username.value = editing.username || 'admin';
            f.httpPort.value = editing.httpPort || 80;
            f.rtspPort.value = editing.rtspPort || 554;
            f.channels.value = editing.channels || editing.channelCount || 1;
            f.urlStyle.value = editing.urlStyle || 'dahua';
            fillDevicePassword(f.password, editing.id);
            showStep('step-lorex');
        }
        else if (editing?.type === 'ycc365cloud') {
            openYccAccount(editing);
        }
        else if (editing?.type === 'v720cloud') {
            openV720(editing);
        }
        else if (editing?.type === 'mydlinkcloud') {
            openMydlink(editing);
        }
        else if (editing?.type === 'cam720cloud') {
            openCam720Account(editing);
        }
        else if (editing?.type === 'arenticloud') {
            openArentiAccount(editing);
        }
        else if (editing?.type === 'rtsp' && LAN_BRANDS[editing.brand]) {
            openLanCamera(editing.brand, editing);
        }
        else if (editing?.type === 'rtsp') {
            f.rtspName.value = editing.name || '';
            showStep('step-rtsp');
        }
        else if (editing?.type === 'eufy') {
            showStep('step-eufy');
        }
        else if (opts.lorexKey)
            openKeyStep(null);
        else if (opts.setUpOn)
            setUpCameraOn(opts.setUpOn);
        else
            showStep(opts.eufyAccount ? 'step-eufy' : 'step-brand');
        renderAddExisting();
        if (!opts.lorexKey)
            refreshRemoteSection();
        dialog.showModal();
    }
    const CAMERA_SETUP = {
        arenticloud: () => openCamSetup('arenti'),
        ycc365cloud: () => openCamSetup('ycc365'),
        cam720cloud: () => openCamSetup('cam720'),
        v720cloud: () => openCamSetup('v720'),
        mydlinkcloud: () => openCamSetup('mydlink'),
        eufy: () => $('#eufy-setup-open').click(),
        lorex: () => openLorexSetup(),
    };
    const canSetUpOn = (d) => !!CAMERA_SETUP[d.type] && (d.type !== 'lorex' || !!remoteState.account);
    function setUpCameraOn(d) {
        const brand = { arenticloud: 'arenti', ycc365cloud: 'ycc365', cam720cloud: 'cam720', v720cloud: 'v720', mydlinkcloud: 'mydlink' }[d.type];
        if (brand)
            setupAccounts[brand] = d;
        if (d.type === 'eufy')
            eufySetupOn = d;
        addReturn = true;
        CAMERA_SETUP[d.type]();
    }
    function renderAddExisting() {
        const list = devices.filter(canSetUpOn);
        $('#add-existing').classList.toggle('hidden', !list.length);
        $('#add-existing-list').replaceChildren(...list.map((d) => {
            const row = document.createElement('button');
            row.type = 'button';
            row.className = 'add-row';
            const icon = document.createElement('span');
            icon.className = `side-icon ${brandTint(d)}`;
            icon.append(window.Icon(brandIcon(d)));
            const name = document.createElement('span');
            name.className = 'add-row-name';
            name.textContent = d.name;
            const count = document.createElement('span');
            count.className = 'add-row-count';
            count.textContent = plural(d.channelCount, 'camera');
            const chevron = document.createElement('span');
            chevron.className = 'brand-chevron';
            chevron.append(window.Icon('chevron.right'));
            row.append(icon, name, count, chevron);
            row.addEventListener('click', () => setUpCameraOn(d));
            return row;
        }));
    }
    let keyReturnStep = null;
    let remoteState = { configured: false, account: '' };
    async function refreshRemoteSection({ editAccount = false } = {}) {
        try {
            remoteState = await window.hub.lorexKey();
        }
        catch {
            return;
        }
        renderAddExisting();
        const signedIn = remoteState.configured && !editAccount;
        $('#remote-section').classList.toggle('configured', remoteState.configured);
        $('#remote-signed-in').classList.toggle('hidden', !signedIn);
        $('#remote-fields').classList.toggle('hidden', signedIn);
        $('#lorex-discover-row').classList.toggle('hidden', signedIn && !remoteState.account);
        $('#lorex-discover-list').classList.add('hidden');
        $('#remote-privacy').classList.toggle('hidden', signedIn);
        $('#remote-signed-in-text').replaceChildren();
        if (remoteState.account) {
            $('#remote-signed-in-text').append('Signed in as ', Object.assign(document.createElement('b'), { textContent: remoteState.account }));
        }
        else if (remoteState.configured) {
            $('#remote-signed-in-text').textContent = 'Using a P2P key you entered.';
        }
        $('#remote-change').textContent = remoteState.account ? 'Change' : 'Sign in instead';
        const f = form.elements;
        if (editAccount) {
            f.acctEmail.value = remoteState.account || '';
            f.acctPassword.value = '';
            if (remoteState.account)
                fillSavedPassword(f.acctPassword, () => window.hub.lorexAccountPassword());
            f.acctEmail.focus();
        }
    }
    $('#remote-change').addEventListener('click', () => refreshRemoteSection({ editAccount: true }));
    async function signInFromForm(btn) {
        const f = form.elements;
        if ($('#remote-fields').classList.contains('hidden'))
            return true;
        const email = f.acctEmail.value.trim();
        const password = f.acctPassword.value;
        if (!email && !password)
            return true;
        if (!email || !password) {
            showError('Enter both your Lorex e-mail and password to view from anywhere — or leave both blank.');
            return false;
        }
        try {
            await withBusy(btn, 'Signing in to Lorex…', () => window.hub.lorexSignIn({ email, password }));
            toast('Signed in to Lorex — remote viewing is on', { kind: 'success' });
            return true;
        }
        catch (err) {
            showError(`Lorex sign-in: ${cleanError(err)}`);
            f.acctPassword.focus();
            return false;
        }
    }
    function fillLorexRecorder(d) {
        const f = form.elements;
        if (d.name && !f.name.value.trim())
            f.name.value = d.name;
        f.serial.value = d.deviceId || '';
        f.username.value = d.username || 'admin';
        f.password.value = d.password || '';
        f.channels.value = d.channels || 1;
        if (d.host)
            f.host.value = d.host;
    }
    $('#lorex-discover').addEventListener('click', async (event) => {
        const f = form.elements;
        const fieldsVisible = !$('#remote-fields').classList.contains('hidden');
        let creds = {};
        if (fieldsVisible) {
            const email = f.acctEmail.value.trim();
            const password = f.acctPassword.value;
            if (!email || !password) {
                showError('Enter your Lorex e-mail and password first, then Find My Recorders.');
                return;
            }
            creds = { email, password };
        }
        const listEl = $('#lorex-discover-list');
        try {
            const recorders = await withBusy(event.target, 'Finding recorders…', () => window.hub.lorexDiscover(creds));
            if (!recorders.length) {
                showError('No recorders found on this Lorex account.');
                return;
            }
            if (recorders.length === 1) {
                fillLorexRecorder(recorders[0]);
                listEl.classList.add('hidden');
                toast('Filled in your recorder', { kind: 'success' });
            }
            else {
                listEl.replaceChildren();
                for (const d of recorders) {
                    const item = document.createElement('button');
                    item.type = 'button';
                    item.className = 'discover-item';
                    const bits = [d.name || d.deviceId, d.host ? `Home: ${d.host}` : null, `${d.channels} ch`].filter(Boolean);
                    item.textContent = bits.join(' · ');
                    item.addEventListener('click', () => {
                        fillLorexRecorder(d);
                        for (const c of listEl.children)
                            c.classList.toggle('selected', c === item);
                    });
                    listEl.append(item);
                }
                fillLorexRecorder(recorders[0]);
                listEl.firstChild.classList.add('selected');
                listEl.classList.remove('hidden');
                toast(`Found ${recorders.length} recorders — pick one`, { kind: 'success' });
            }
        }
        catch (err) {
            showError(`Find My Recorders: ${cleanError(err)}`);
        }
    });
    async function openKeyStep(returnTo) {
        keyReturnStep = returnTo;
        const f = form.elements;
        const k = await window.hub.lorexKey().catch(() => ({ configured: false, server: '', username: '', account: '', helperAvailable: true }));
        f.keyServer.value = k.server || '';
        f.keyUsername.value = k.username || '';
        f.keyUserkey.value = '';
        f.keyUserkey.placeholder = k.configured ? 'Unchanged' : '';
        f.lorexEmail.value = k.account || '';
        f.lorexPassword.value = '';
        f.lorexPassword.placeholder = '';
        if (k.account)
            fillSavedPassword(f.lorexPassword, () => window.hub.lorexAccountPassword());
        $('#key-account-on').classList.toggle('hidden', !k.account);
        $('#key-account-email').textContent = k.account || '';
        $('#key-signin').textContent = k.account ? 'Update Sign-In' : 'Sign In';
        $('#key-remove').classList.toggle('hidden', !k.configured);
        $('#key-advanced').open = k.configured && !k.account;
        $('#key-helper-missing').classList.toggle('hidden', k.helperAvailable !== false);
        showStep('step-lorexkey');
    }
    $('#remote-key-open').addEventListener('click', () => openKeyStep('step-lorex'));
    $('#key-back').addEventListener('click', () => (keyReturnStep ? (showStep(keyReturnStep), refreshRemoteSection()) : dialog.close()));
    $('#key-remove').addEventListener('click', async () => {
        const ok = await window.ui.confirm({
            message: 'Remove the Lorex remote-access key?',
            detail: 'Recorders will only be reachable on your home network until a key is added again.',
            confirmLabel: 'Remove',
            destructive: true,
        });
        if (!ok)
            return;
        await window.hub.setLorexKey(null);
        toast('Remote access removed', { icon: 'cloud' });
        keyReturnStep ? (showStep(keyReturnStep), refreshRemoteSection()) : dialog.close();
    });
    $('#key-signin').addEventListener('click', async (e) => {
        showError(null);
        const f = form.elements;
        const email = f.lorexEmail.value.trim();
        const password = f.lorexPassword.value;
        if (!email)
            return showError('Enter your Lorex e-mail.');
        if (!password)
            return showError('Enter your Lorex password.');
        try {
            await withBusy(e.currentTarget, 'Signing in…', () => window.hub.lorexSignIn({ email, password }));
            toast('Signed in to Lorex — remote access is on', { kind: 'success' });
            keyReturnStep ? (showStep(keyReturnStep), refreshRemoteSection()) : dialog.close();
        }
        catch (err) {
            showError(cleanError(err));
        }
    });
    $('#key-save').addEventListener('click', async (e) => {
        showError(null);
        const f = form.elements;
        const current = await window.hub.lorexKey().catch(() => ({}));
        const userkey = f.keyUserkey.value.trim();
        if (!userkey && !current.configured)
            return showError('Enter the client key.');
        try {
            await withBusy(e.currentTarget, 'Saving…', () => window.hub.setLorexKey({
                server: f.keyServer.value.trim(),
                username: f.keyUsername.value.trim(),
                userkey: userkey || '__keep__',
            }));
            toast('Remote-access key saved', { kind: 'success' });
            keyReturnStep ? (showStep(keyReturnStep), refreshRemoteSection()) : dialog.close();
        }
        catch (err) {
            showError(cleanError(err));
        }
    });
    const eufyState = { reauth: null, pendingAccountId: null, challenge: null };
    function resetEufy(reauthDevice, { edit = false } = {}) {
        eufyState.reauth = reauthDevice;
        eufyState.edit = edit;
        eufyState.forSetup = false;
        $('#eufy-setup-open').classList.toggle('hidden', !!reauthDevice && !edit);
        eufyState.pendingAccountId = null;
        eufyState.challenge = null;
        $('#eufy-credentials').classList.remove('hidden');
        $('#eufy-challenge').classList.add('hidden');
        $('#eufy-submit').textContent = 'Sign In';
        $('#eufy-title').textContent = edit ? 'Edit Eufy Account' : reauthDevice ? `Sign In to Eufy Again` : 'Sign In to Eufy';
        $('#eufy-submit').textContent = edit ? 'Save' : 'Sign In';
        const f = form.elements;
        f.eufyName.closest('label').classList.toggle('hidden', !!reauthDevice && !edit);
        f.eufyPassword.placeholder = '';
        f.eufyPassword.value = '';
        savedPasswords.delete(f.eufyPassword);
        if (edit)
            f.eufyName.value = reauthDevice.name || '';
        if (reauthDevice) {
            f.eufyEmail.value = reauthDevice.username || '';
            f.eufyCountry.value = reauthDevice.country || 'US';
            fillDevicePassword(f.eufyPassword, reauthDevice.id);
        }
    }
    function showEufyChallenge(result) {
        eufyState.pendingAccountId = result.accountId;
        eufyState.challenge = result.state;
        $('#eufy-credentials').classList.add('hidden');
        $('#eufy-challenge').classList.remove('hidden');
        const img = $('#eufy-captcha');
        const f = form.elements;
        f.eufyCode.value = '';
        if (result.state === 'tfa') {
            $('#eufy-challenge-text').textContent = result.signedIn
                ? 'Eufy sent a second code to your email, for recordings and settings. Enter the newest one here.'
                : 'Eufy sent a verification code to your email. Enter it here.';
            $('#eufy-code-label').firstChild.textContent = 'Verification code';
            img.classList.add('hidden');
        }
        else {
            $('#eufy-challenge-text').textContent = 'Eufy wants to confirm you’re a person. Type the characters in the picture.';
            $('#eufy-code-label').firstChild.textContent = 'Characters';
            const src = String(result.image || '');
            img.src = src.startsWith('data:image') ? src : `data:image/png;base64,${src}`;
            img.classList.remove('hidden');
        }
        $('#eufy-submit').textContent = 'Verify';
        f.eufyCode.focus();
    }
    async function cancelPendingEufy() {
        if (eufyState.pendingAccountId) {
            await window.hub.eufyCancel(eufyState.pendingAccountId);
            eufyState.pendingAccountId = null;
        }
    }
    $('#eufy-back').addEventListener('click', async () => {
        await cancelPendingEufy();
        if (eufyState.forSetup) {
            eufyState.forSetup = false;
            return showStep(eufyWay === 'app' ? 'step-eufy-setup' : 'step-eufy-way');
        }
        if (eufyState.reauth)
            return dialog.close();
        resetEufy(null);
        showStep('step-brand');
    });
    $('#eufy-submit').addEventListener('click', async (e) => {
        showError(null);
        const f = form.elements;
        try {
            let result;
            if (eufyState.challenge) {
                const answer = f.eufyCode.value.trim();
                if (!answer)
                    return showError('Enter the code.');
                result = await withBusy(e.currentTarget, 'Checking…', () => window.hub.eufyVerify(eufyState.pendingAccountId, eufyState.challenge === 'tfa' ? { code: answer } : { captchaCode: answer }));
            }
            else if (eufyState.edit &&
                (!f.eufyPassword.value || isSavedPassword(f.eufyPassword)) &&
                f.eufyEmail.value.trim() === (eufyState.reauth.username || '') &&
                f.eufyCountry.value === (eufyState.reauth.country || 'US')) {
                const name = f.eufyName.value.trim();
                if (!name)
                    return showError('Enter a name.');
                await withBusy(e.currentTarget, 'Saving…', () => window.hub.renameDevice(eufyState.reauth.id, name));
                dialog.close();
                await refresh();
                toast(`Saved “${name}”`, { kind: 'success' });
                return;
            }
            else {
                if (!f.eufyEmail.value.trim() || !f.eufyPassword.value)
                    return showError('Enter your Eufy email and password.');
                result = await withBusy(e.currentTarget, 'Signing In…', () => window.hub.eufyLogin({
                    accountId: eufyState.reauth?.id,
                    name: f.eufyName.value,
                    username: f.eufyEmail.value.trim(),
                    password: f.eufyPassword.value,
                    country: f.eufyCountry.value,
                }));
                if (result.accountId)
                    eufyState.pendingAccountId = result.accountId;
            }
            if (result.state === 'ok') {
                eufyState.pendingAccountId = null;
                if (eufyState.forSetup) {
                    eufyState.forSetup = false;
                    await refresh();
                    if (dialog.open)
                        await eufySetupSignedIn(result.device);
                    return;
                }
                dialog.close();
                if (!result.device.channelCount) {
                    window.ui.alert({
                        message: 'Signed in to Eufy',
                        detail: 'No cameras that support live view were found on this account.',
                    });
                }
                else {
                    toast(`Signed in — ${plural(result.device.channelCount, 'camera')} found`, { kind: 'success' });
                }
                await refresh();
            }
            else if (result.state === 'tfa' || result.state === 'captcha') {
                showEufyChallenge(result);
            }
            else {
                showError(result.message || 'Eufy sign-in failed.');
            }
        }
        catch (err) {
            showError(cleanError(err));
        }
    });
    dialog.addEventListener('close', () => {
        cancelPendingEufy();
        stopEufySetup();
        stopHubPairing();
        stopBaseSetup();
        stopRecorder();
    });
    let eufyWay = 'app';
    let eufyWatch = null;
    const eufySetupFind = $('#eufy-setup-find');
    function stopEufySetup() {
        if (!eufyWatch)
            return;
        eufyWatch.stopped = true;
        clearTimeout(eufyWatch.timer);
        if (eufyWatch.id)
            window.hub.eufyPairCancel(eufyWatch.id).catch(() => { });
        eufyWatch = null;
    }
    const eufyCameraLines = (cameras) => cameras.map((c) => c.state === 'added' ? setupStatusLine('ok', 'checkmark', `${c.name || c.sn} is in Camera Hub.`) : setupStatusLine('bad', 'warning', `${c.name || c.sn}: ${window.i18n.t(c.message)}`));
    function showEufySetup(account, { action = null, done = false, lines = [] } = {}) {
        $('#eufy-setup-account').textContent = account ? `“${account.name}”` : 'your eufy account';
        $('#eufy-setup-note').textContent = account
            ? `Camera Hub is signed in as ${account.username}. If you pair the camera with a different eufy account, share it with this one in the eufy app.`
            : 'You’ll sign in to eufy here before Camera Hub looks for the camera.';
        $('#eufy-setup-status').replaceChildren(...lines);
        eufySetupFind.classList.toggle('hidden', !action);
        if (action)
            eufySetupFind.textContent = action;
        $('#eufy-setup-done').classList.toggle('hidden', !done);
    }
    async function watchEufyAccount(account, first = []) {
        stopEufySetup();
        const session = { account, id: null, timer: null, stopped: false, first };
        eufyWatch = session;
        showEufySetup(account, { lines: [...first, setupStatusLine('', 'spinner', 'Waiting for the new camera to show up on your account…')], done: first.length > 0 });
        try {
            const { id } = await window.hub.eufyWatchStart(account.id);
            if (session.stopped)
                return window.hub.eufyPairCancel(id).catch(() => { });
            session.id = id;
            pollEufyAccount(session);
        }
        catch (err) {
            if (session.stopped)
                return;
            showEufySetup(account, { action: 'Try Again', lines: first });
            showError(cleanError(err));
        }
    }
    async function pollEufyAccount(session) {
        const { account, first } = session;
        let result = { cameras: [] };
        let trouble = [];
        try {
            result = await window.hub.eufyPairPoll(session.id);
        }
        catch (err) {
            trouble = [setupStatusLine('warn', 'warning', cleanError(err))];
        }
        if (session.stopped)
            return;
        if (result.needsLogin) {
            signInForEufySetup();
            return showError('Eufy needs you to sign in again.');
        }
        const lines = [...first, ...eufyCameraLines(result.cameras)];
        if (result.cameras.some((c) => c.state === 'added')) {
            stopEufySetup();
            showEufySetup(account, { lines, done: true });
            return refresh();
        }
        if (result.expired) {
            stopEufySetup();
            return showEufySetup(account, { action: 'Keep Looking', lines: [...lines, setupStatusLine('warn', 'warning', 'No new camera on this account yet. Check that it’s online in the eufy app. A camera that was already in Camera Hub keeps its place, so it doesn’t show up as new.')] });
        }
        showEufySetup(account, { lines: [...lines, setupStatusLine('', 'spinner', 'Waiting for the new camera to show up on your account…'), ...trouble], done: first.length > 0 });
        session.timer = setTimeout(() => pollEufyAccount(session), 3000);
    }
    const eufySetupAccount = () => eufySetupOn || (editing?.type === 'eufy' ? editing : devices.find((d) => d.type === 'eufy') || null);
    $('#eufy-setup-open').addEventListener('click', async () => {
        await cancelPendingEufy();
        showStep('step-eufy-way');
    });
    async function openEufyWay(way) {
        eufyWay = way;
        const account = eufySetupAccount();
        if (way === 'app') {
            showStep('step-eufy-setup');
            if (account)
                return watchEufyAccount(account);
            return showEufySetup(null, { action: 'Sign In to eufy' });
        }
        if (!account)
            return signInForEufySetup();
        if (way === 'homebase')
            return openEufyHomeBase(account);
        if (way === 'base')
            return openEufyBase(account);
        if (way === 'recorder')
            return openEufyRecorder(account);
        if (way === 'newer')
            return openEufyNewer(account);
        const brand = way === 'bluetooth' ? 'eufyBluetooth' : 'eufy';
        setupAccounts[brand] = account;
        openCamSetup(brand);
    }
    const chooseEufyWay = (way) => openEufyWay(way).catch((err) => showError(cleanError(err)));
    for (const row of document.querySelectorAll('#eufy-way-list [data-way]'))
        row.addEventListener('click', () => chooseEufyWay(row.dataset.way));
    const offerEufyApp = (stepId, on) => $(`#${stepId} [data-eufy-app]`).classList.toggle('hidden', !on);
    for (const button of document.querySelectorAll('[data-eufy-app]')) {
        button.addEventListener('click', () => {
            stopCamSetup();
            stopHubPairing();
            stopBaseSetup();
            stopRecorder();
            chooseEufyWay('app');
        });
    }
    let hubPairing = null;
    const hubStart = $('#eufy-homebase-start');
    const hubKind = $('#eufy-homebase-kind');
    function stopHubPairing() {
        if (!hubPairing)
            return;
        hubPairing.stopped = true;
        clearTimeout(hubPairing.timer);
        if (hubPairing.id)
            window.hub.eufyPairCancel(hubPairing.id).catch(() => { });
        hubPairing = null;
        showHubCode(null);
        lockHub(false);
    }
    async function openEufyHomeBase(account) {
        stopHubPairing();
        const session = { account, id: null, timer: null, stopped: false };
        hubPairing = session;
        const status = $('#eufy-homebase-status');
        $('#eufy-homebase-list').replaceChildren();
        showHubCode(null);
        status.replaceChildren(setupStatusLine('', 'spinner', 'Looking for your HomeBase…'));
        hubStart.disabled = true;
        hubStart.classList.remove('hidden');
        $('#eufy-homebase-done').classList.add('hidden');
        offerEufyApp('step-eufy-homebase', false);
        showStep('step-eufy-homebase');
        try {
            const bases = await window.hub.eufyHomeBases(account.id);
            if (session.stopped)
                return;
            session.bases = bases;
            if (bases.length && !fitsHub(hubKind.selectedOptions[0]).length)
                hubKind.value = [...hubKind.options].find((o) => fitsHub(o).length).value;
            showHubBases();
        }
        catch (err) {
            if (session.stopped)
                return;
            offerEufyApp('step-eufy-homebase', true);
            status.replaceChildren();
            showError(cleanError(err));
        }
    }
    const fitsHub = ({ dataset: { base } }) => hubPairing.bases.filter((b) => !base || b.homeBase3 === (base === '3'));
    function showHubBases() {
        const { base } = hubKind.selectedOptions[0].dataset;
        const list = $('#eufy-homebase-list');
        const picked = list.value;
        const bases = fitsHub(hubKind.selectedOptions[0]);
        list.replaceChildren(...bases.map((b) => Object.assign(document.createElement('option'), { value: b.serial, textContent: [b.name, b.model].filter(Boolean).join(' · ') })));
        if (bases.some((b) => b.serial === picked))
            list.value = picked;
        const missing = !hubPairing.bases.length ? 'There’s no HomeBase on this account. Pair the camera in the eufy app instead.'
            : base === '3' ? 'This camera needs a HomeBase 3, and there’s none on this account. Add the HomeBase in the eufy app first.'
                : 'There’s no HomeBase 2 or older on this account. Pair the camera in the eufy app instead.';
        $('#eufy-homebase-status').replaceChildren(...(bases.length ? [] : [setupStatusLine('warn', 'warning', missing)]));
        $('#eufy-homebase-qr-step').classList.toggle('hidden', !('qr' in hubKind.selectedOptions[0].dataset));
        hubStart.disabled = !bases.length;
        offerEufyApp('step-eufy-homebase', !bases.length);
    }
    hubKind.addEventListener('change', () => {
        if (hubPairing?.bases && !hubPairing.id)
            showHubBases();
    });
    function showHubCode(svg) {
        const card = $('#eufy-homebase-qr');
        card.classList.toggle('hidden', !svg);
        if (hubPairing)
            hubPairing.code = svg;
        card.innerHTML = svg || '';
        if (svg)
            card.scrollIntoView({ block: 'center', behavior: 'smooth' });
    }
    function lockHub(on) {
        for (const el of [hubKind, $('#eufy-homebase-list')])
            el.disabled = on;
    }
    hubStart.addEventListener('click', async () => {
        showError(null);
        const session = hubPairing;
        showHubCode(null);
        const status = $('#eufy-homebase-status');
        status.replaceChildren();
        lockHub(true);
        let started;
        try {
            started = await withBusy(hubStart, 'Starting…', () => window.hub.eufyHomeBasePairStart(session.account.id, { homeBase: $('#eufy-homebase-list').value, kind: $('#eufy-homebase-kind').value }));
        }
        catch (err) {
            if (session.stopped)
                return;
            lockHub(false);
            offerEufyApp('step-eufy-homebase', true);
            return showError(cleanError(err));
        }
        if (session.stopped)
            return window.hub.eufyPairCancel(started.id).catch(() => { });
        offerEufyApp('step-eufy-homebase', false);
        session.id = started.id;
        hubStart.disabled = true;
        const startedAt = Date.now();
        const show = (cameras, warning) => {
            const lines = eufyCameraLines(cameras);
            if (!lines.length) {
                const s = Math.round((Date.now() - startedAt) / 1000);
                const time = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
                const noCode = 'qr' in hubKind.selectedOptions[0].dataset && !session.code;
                lines.push(setupStatusLine('', 'spinner', noCode ? `Waiting for the code from the HomeBase… ${time}` : `Waiting for the camera… ${time}`));
            }
            if (warning)
                lines.push(setupStatusLine('warn', 'warning', warning));
            status.replaceChildren(...lines);
        };
        show([]);
        const tick = async () => {
            let result = { cameras: [] };
            let warning;
            try {
                result = await window.hub.eufyPairPoll(session.id);
            }
            catch (err) {
                warning = cleanError(err);
            }
            if (session.stopped)
                return;
            if (result.qrSvg && result.qrSvg !== session.code)
                showHubCode(result.qrSvg);
            if (result.expired) {
                session.id = null;
                showHubCode(null);
                lockHub(false);
                status.replaceChildren(setupStatusLine('warn', 'warning', 'No camera found. Hold it closer to the HomeBase, press SYNC again and try once more, or pair it in the eufy app.'));
                offerEufyApp('step-eufy-homebase', true);
                hubStart.disabled = false;
                return;
            }
            show(result.cameras, warning);
            if (!result.cameras.length) {
                if (Date.now() - startedAt < 5 * 60 * 1000)
                    session.timer = setTimeout(tick, 2000);
                else {
                    hubStart.disabled = false;
                    lockHub(false);
                }
                return;
            }
            window.hub.eufyPairCancel(session.id).catch(() => { });
            session.id = null;
            showHubCode(null);
            lockHub(false);
            hubStart.classList.add('hidden');
            $('#eufy-homebase-done').classList.remove('hidden');
            await refresh();
        };
        session.timer = setTimeout(tick, 2000);
    });
    $('#eufy-homebase-back').addEventListener('click', () => {
        stopHubPairing();
        showStep('step-eufy-way');
    });
    $('#eufy-homebase-done').addEventListener('click', () => dialog.close());
    let baseSetup = null;
    const baseStart = $('#eufy-base-start');
    function stopBaseSetup() {
        if (!baseSetup)
            return;
        baseSetup.stopped = true;
        clearTimeout(baseSetup.timer);
        if (baseSetup.id)
            window.hub.eufyPairCancel(baseSetup.id).catch(() => { });
        baseSetup = null;
    }
    function openEufyBase(account) {
        stopBaseSetup();
        baseSetup = { account, id: null, timer: null, stopped: false };
        form.elements.eufyBaseSerial.disabled = false;
        $('#eufy-base-status').replaceChildren();
        baseStart.classList.remove('hidden');
        baseStart.disabled = false;
        $('#eufy-base-done').classList.add('hidden');
        offerEufyApp('step-eufy-base', false);
        showStep('step-eufy-base');
    }
    baseStart.addEventListener('click', async () => {
        showError(null);
        const { account } = baseSetup;
        openEufyBase(account);
        const session = baseSetup;
        const field = form.elements.eufyBaseSerial;
        const serial = field.value;
        let started;
        try {
            const way = await window.hub.eufyBaseWay(serial);
            if (session.stopped)
                return;
            if (!way) {
                await openEufyWay('app');
                return showError('Camera Hub can’t set up this HomeBase itself. Add it in the eufy app.');
            }
            if (way === 'bluetooth') {
                stopBaseSetup();
                setupAccounts.eufyBase = account;
                openCamSetup('eufyBase');
                form.elements.setupSerial.value = serial;
                return;
            }
            started = await withBusy(baseStart, 'Starting…', () => window.hub.eufyBasePairStart(account.id, { serial }));
        }
        catch (err) {
            if (!session.stopped)
                showError(cleanError(err));
            return;
        }
        if (session.stopped)
            return window.hub.eufyPairCancel(started.id).catch(() => { });
        session.id = started.id;
        field.disabled = true;
        baseStart.disabled = true;
        const status = $('#eufy-base-status');
        const startedAt = Date.now();
        const show = ({ phase, needsReset, name }, warning) => {
            const lines = [];
            if (needsReset)
                lines.push(setupStatusLine('warn', 'warning', 'This HomeBase still belongs to another account. Press a pin into the hole at its back until the light flashes, wait a few minutes, then press SYNC.'));
            if (phase === 'searching') {
                lines.push(setupStatusLine('', 'spinner', 'Looking for the HomeBase on your network…'));
                if (Date.now() - startedAt > 30000) {
                    lines.push(setupStatusLine('warn', 'warning', 'No HomeBase yet. It has to be on the same network as this computer. Check its cable and its light.'));
                    offerEufyApp('step-eufy-base', true);
                }
            }
            else if (phase === 'press') {
                lines.push(setupStatusLine('', 'spinner', 'Now press the SYNC button on the HomeBase for 2 seconds.'));
                if (Date.now() - startedAt > 90000)
                    offerEufyApp('step-eufy-base', true);
            }
            else if (phase === 'listing')
                lines.push(setupStatusLine('', 'spinner', 'The HomeBase took your account. Waiting for it to show up there…'));
            else
                lines.push(setupStatusLine('ok', 'checkmark', `${name} is on your account.`), setupStatusLine('', 'info', 'Now go back and pair its cameras with it.'));
            if (warning)
                lines.push(setupStatusLine('warn', 'warning', warning));
            status.replaceChildren(...lines);
        };
        let last = { phase: 'searching' };
        show(last);
        const tick = async () => {
            let warning;
            try {
                last = await window.hub.eufyPairPoll(session.id);
            }
            catch (err) {
                warning = cleanError(err);
            }
            if (session.stopped)
                return;
            if (last.expired) {
                session.id = null;
                field.disabled = false;
                baseStart.disabled = false;
                offerEufyApp('step-eufy-base', true);
                return status.replaceChildren(setupStatusLine('warn', 'warning', 'The HomeBase wasn’t added. Check the serial number and the cable, then try again, or add it in the eufy app.'));
            }
            show(last, warning);
            if (last.phase !== 'added')
                return void (session.timer = setTimeout(tick, 2000));
            window.hub.eufyPairCancel(session.id).catch(() => { });
            session.id = null;
            offerEufyApp('step-eufy-base', false);
            baseStart.classList.add('hidden');
            $('#eufy-base-done').classList.remove('hidden');
        };
        session.timer = setTimeout(tick, 1000);
    });
    $('#eufy-base-back').addEventListener('click', () => {
        stopBaseSetup();
        showStep('step-eufy-way');
    });
    $('#eufy-base-done').addEventListener('click', () => dialog.close());
    let recorderSetup = null;
    const recorderList = $('#eufy-recorder-list');
    const recorderCamera = $('#eufy-recorder-camera');
    const recorderStart = $('#eufy-recorder-start');
    const recorderSearch = $('#eufy-recorder-search');
    const recorderStatus = $('#eufy-recorder-status');
    function stopRecorder() {
        if (!recorderSetup)
            return;
        recorderSetup.stopped = true;
        clearTimeout(recorderSetup.timer);
        if (recorderSetup.id)
            window.hub.eufyPairCancel(recorderSetup.id).catch(() => { });
        recorderSetup = null;
    }
    function lockRecorder(busy) {
        recorderList.disabled = busy;
        recorderSearch.disabled = busy || !recorderList.options.length;
        recorderCamera.disabled = busy || !recorderCamera.options.length;
        recorderStart.disabled = recorderCamera.disabled;
    }
    async function openEufyRecorder(account) {
        stopRecorder();
        const session = { account, id: null, timer: null, stopped: false };
        recorderSetup = session;
        recorderList.replaceChildren();
        recorderCamera.replaceChildren();
        recorderStart.classList.remove('hidden');
        recorderSearch.classList.remove('hidden');
        $('#eufy-recorder-done').classList.add('hidden');
        offerEufyApp('step-eufy-recorder', false);
        lockRecorder(true);
        recorderStatus.replaceChildren(setupStatusLine('', 'spinner', 'Looking for your recorder…'));
        showStep('step-eufy-recorder');
        try {
            const recorders = await window.hub.eufyRecorders(account.id);
            if (session.stopped)
                return;
            recorderList.replaceChildren(...recorders.map((r) => Object.assign(document.createElement('option'), { value: r.serial, textContent: r.name })));
            if (recorders.length)
                return searchRecorder();
            lockRecorder(false);
            offerEufyApp('step-eufy-recorder', true);
            recorderStatus.replaceChildren(setupStatusLine('warn', 'warning', 'There’s no PoE recorder on this account. Add the recorder in the eufy app first.'));
        }
        catch (err) {
            if (session.stopped)
                return;
            lockRecorder(false);
            offerEufyApp('step-eufy-recorder', true);
            recorderStatus.replaceChildren();
            showError(cleanError(err));
        }
    }
    async function searchRecorder() {
        showError(null);
        const session = recorderSetup;
        recorderCamera.replaceChildren();
        lockRecorder(true);
        recorderStatus.replaceChildren(setupStatusLine('', 'spinner', 'Looking for cameras on the recorder’s network…'));
        try {
            const { cameras, full } = await window.hub.eufyRecorderCameras(session.account.id, recorderList.value);
            if (session.stopped)
                return;
            const free = full ? [] : cameras.filter((c) => !c.taken);
            recorderCamera.replaceChildren(...free.map((c) => Object.assign(document.createElement('option'), { value: c.serial, textContent: c.serial })));
            recorderStatus.replaceChildren(...(free.length ? [] : [setupStatusLine('warn', 'warning', full
                    ? 'This recorder has no free channel. Remove a camera from it in the eufy app first.'
                    : 'No new camera found. Check its cable, wait a minute, then search again. A camera that belongs to a recorder already isn’t listed.')]));
            offerEufyApp('step-eufy-recorder', !free.length);
        }
        catch (err) {
            if (session.stopped)
                return;
            recorderStatus.replaceChildren();
            offerEufyApp('step-eufy-recorder', true);
            showError(cleanError(err));
        }
        lockRecorder(false);
    }
    recorderSearch.addEventListener('click', searchRecorder);
    recorderList.addEventListener('change', searchRecorder);
    recorderStart.addEventListener('click', async () => {
        showError(null);
        const session = recorderSetup;
        const input = { recorder: recorderList.value, serial: recorderCamera.value };
        lockRecorder(true);
        recorderStatus.replaceChildren(setupStatusLine('', 'spinner', 'Asking the recorder to add the camera…'));
        let started;
        try {
            started = await window.hub.eufyRecorderPairStart(session.account.id, input);
        }
        catch (err) {
            if (session.stopped)
                return;
            recorderStatus.replaceChildren();
            lockRecorder(false);
            offerEufyApp('step-eufy-recorder', true);
            return showError(cleanError(err));
        }
        if (session.stopped)
            return window.hub.eufyPairCancel(started.id).catch(() => { });
        session.id = started.id;
        const waiting = setupStatusLine('', 'spinner', 'The recorder took the camera. Waiting for it to show up on your account…');
        recorderStatus.replaceChildren(waiting);
        const tick = async () => {
            let result = { cameras: [] };
            let warning;
            try {
                result = await window.hub.eufyPairPoll(session.id);
            }
            catch (err) {
                warning = cleanError(err);
            }
            if (session.stopped)
                return;
            if (result.expired) {
                session.id = null;
                lockRecorder(false);
                offerEufyApp('step-eufy-recorder', true);
                return recorderStatus.replaceChildren(setupStatusLine('warn', 'warning', 'The camera isn’t on your account yet. Search again, or look in the eufy app.'));
            }
            if (!result.cameras.length) {
                recorderStatus.replaceChildren(waiting, ...(warning ? [setupStatusLine('warn', 'warning', warning)] : []));
                return void (session.timer = setTimeout(tick, 2000));
            }
            recorderStatus.replaceChildren(...eufyCameraLines(result.cameras));
            window.hub.eufyPairCancel(session.id).catch(() => { });
            session.id = null;
            recorderStart.classList.add('hidden');
            recorderSearch.classList.add('hidden');
            $('#eufy-recorder-done').classList.remove('hidden');
            await refresh();
        };
        session.timer = setTimeout(tick, 2000);
    });
    $('#eufy-recorder-back').addEventListener('click', () => {
        stopRecorder();
        showStep('step-eufy-way');
    });
    $('#eufy-recorder-done').addEventListener('click', () => dialog.close());
    const newerField = form.elements.eufyNewerModel;
    const newerCheck = $('#eufy-newer-check');
    const newerTry = $('#eufy-newer-try');
    let newer = null;
    function resetNewer() {
        newer.asked = newer.way = null;
        $('#eufy-newer-status').replaceChildren();
        newerCheck.classList.remove('hidden');
        newerCheck.disabled = false;
        newerTry.classList.add('hidden');
        offerEufyApp('step-eufy-newer', false);
    }
    function openEufyNewer(account) {
        newer = { account };
        newerField.value = '';
        resetNewer();
        showStep('step-eufy-newer');
    }
    newerField.addEventListener('input', resetNewer);
    function newerAdvice(answer) {
        if (answer.try === 'wifi' && answer.guarded)
            return ['warn', 'warning', 'This model scans a code from a screen, but expects a newer kind than Camera Hub makes. You can try, but it will probably need the eufy app.'];
        if (answer.try === 'wifi')
            return ['', 'info', 'This model scans a code from a screen. Camera Hub can show one, but nobody has tried it with this model yet.'];
        if (answer.try === 'bluetooth')
            return ['', 'info', 'This model is set up over Bluetooth. Camera Hub can try it.'];
        if (answer.try === 'base')
            return ['', 'info', 'This model is set up over a network cable. Camera Hub can try, but nobody has tried it with this model yet.'];
        if (answer.known)
            return ['warn', 'warning', 'Camera Hub can’t set up this model. Pair it in the eufy app, and Camera Hub adds it by itself.'];
        return ['warn', 'warning', 'eufy doesn’t say how this model is set up. Check the number, or pair it in the eufy app.'];
    }
    newerCheck.addEventListener('click', async () => {
        showError(null);
        const session = newer;
        const asked = (session.asked = {});
        const status = $('#eufy-newer-status');
        newerCheck.disabled = true;
        status.replaceChildren(setupStatusLine('', 'spinner', 'Asking eufy about this model…'));
        let answer;
        try {
            answer = await window.hub.eufyHowToPair(session.account.id, newerField.value);
        }
        catch (err) {
            if (newer !== session || session.asked !== asked)
                return;
            resetNewer();
            offerEufyApp('step-eufy-newer', true);
            return showError(cleanError(err));
        }
        if (newer !== session || session.asked !== asked)
            return;
        session.way = answer.try;
        status.replaceChildren(setupStatusLine(...newerAdvice(answer)));
        newerCheck.classList.add('hidden');
        newerTry.classList.toggle('hidden', !answer.try);
        offerEufyApp('step-eufy-newer', true);
    });
    newerTry.addEventListener('click', async () => {
        const { way } = newer;
        const typed = newerField.value;
        await chooseEufyWay(way);
        if (typed.trim().length < 16)
            return;
        if (way === 'base')
            form.elements.eufyBaseSerial.value = typed;
        if (way === 'bluetooth')
            form.elements.setupSerial.value = typed;
    });
    $('#eufy-newer-back').addEventListener('click', () => {
        newer = null;
        showStep('step-eufy-way');
    });
    function signInForEufySetup() {
        resetEufy(eufyWatch?.account || null);
        eufyState.forSetup = true;
        $('#eufy-setup-open').classList.add('hidden');
        showStep('step-eufy');
    }
    async function eufySetupSignedIn(account) {
        if (eufyWay === 'app' && eufyWatch) {
            showStep('step-eufy-setup');
            return pollEufyAccount(eufyWatch);
        }
        editing = account;
        for (const b of form.querySelectorAll('[data-back]'))
            b.textContent = 'Cancel';
        if (eufyWay !== 'app')
            return openEufyWay(eufyWay);
        showStep('step-eufy-setup');
        const names = Object.values(account.channelNames || {});
        return watchEufyAccount(account, [
            names.length
                ? setupStatusLine('ok', 'checkmark', `Signed in. Added ${plural(names.length, 'camera')}: ${names.join(', ')}. If your new camera isn’t one of them, finish pairing it in the eufy app.`)
                : setupStatusLine('', 'info', 'Signed in. There are no cameras on this account yet. Finish pairing yours in the eufy app.'),
        ]);
    }
    eufySetupFind.addEventListener('click', () => {
        showError(null);
        if (eufySetupAccount())
            chooseEufyWay('app');
        else
            signInForEufySetup();
    });
    $('#eufy-setup-back').addEventListener('click', () => {
        stopEufySetup();
        showStep('step-eufy-way');
    });
    $('#eufy-way-back').addEventListener('click', () => {
        if (addReturn)
            return showStep('step-brand');
        const account = editing?.type === 'eufy' ? editing : null;
        resetEufy(account, { edit: !!account });
        showStep('step-eufy');
    });
    $('#eufy-setup-done').addEventListener('click', () => dialog.close());
    dialog.addEventListener('mousedown', (e) => {
        if (e.target === dialog) {
            const r = dialog.getBoundingClientRect();
            const inside = e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom;
            if (!inside)
                dialog.close();
        }
    });
    function lorexInput() {
        const f = form.elements;
        return {
            type: 'lorex',
            name: f.name.value,
            host: f.host.value.trim(),
            serial: f.serial.value.trim(),
            username: f.username.value.trim(),
            password: f.password.value,
            httpPort: f.httpPort.value,
            rtspPort: f.rtspPort.value,
            channels: f.channels.value,
            urlStyle: f.urlStyle.value,
            id: editing?.id,
        };
    }
    async function withBusy(btn, label, fn) {
        const old = [...btn.childNodes];
        btn.disabled = true;
        btn.classList.add('busy');
        btn.replaceChildren(Object.assign(document.createElement('span'), { className: 'spinner tiny' }), document.createTextNode(label));
        try {
            return await fn();
        }
        finally {
            btn.disabled = false;
            btn.classList.remove('busy');
            btn.replaceChildren(...old);
        }
    }
    form.addEventListener('submit', (e) => e.preventDefault());
    const stepForType = { lorex: 'step-lorex', rtsp: 'step-rtsp', eufy: 'step-eufy', cam720: 'step-lan', ycc365cloud: 'step-ycc365cloud', arenticloud: 'step-arenticloud' };
    $('#step-brand').addEventListener('click', (e) => { if (e.target.closest('.brand-card')) {
        addReturn = false;
        eufySetupOn = null;
    } }, true);
    form.querySelectorAll('.brand-card[data-type]').forEach((card) => card.addEventListener('click', () => showStep(stepForType[card.dataset.type])));
    form.querySelectorAll('[data-back]').forEach((b) => b.addEventListener('click', () => (editing ? dialog.close() : showStep('step-brand'))));
    form.querySelectorAll('[data-close]').forEach((b) => b.addEventListener('click', () => dialog.close()));
    $('#probe-btn').addEventListener('click', async (e) => {
        showError(null);
        const out = $('#probe-result');
        if (!form.elements.host.value.trim())
            return showError('Enter an IP address to test the home connection.');
        const res = await withBusy(e.currentTarget, 'Testing…', () => window.hub.probeDevice(lorexInput()));
        out.classList.remove('hidden');
        out.replaceChildren();
        if (!res.ok) {
            probeInfo = null;
            out.className = 'probe-result bad';
            out.append(window.Icon('warning'), document.createTextNode(res.error));
            return;
        }
        probeInfo = res.info;
        const f = form.elements;
        if (probeInfo.channels)
            f.channels.value = probeInfo.channels;
        if (!f.name.value && probeInfo.model)
            f.name.placeholder = `Lorex ${probeInfo.model}`;
        out.className = 'probe-result good';
        const lines = [
            `Connected to ${probeInfo.model ? 'Lorex ' + probeInfo.model : 'the recorder'}`,
            probeInfo.channels ? `${probeInfo.channels} camera channels` : null,
            probeInfo.serial ? `Device ID ${probeInfo.serial}` : null,
            probeInfo.firmware ? `Firmware ${probeInfo.firmware}` : null,
        ].filter(Boolean);
        out.append(window.Icon('checkmark'), document.createTextNode(lines.join(' · ')));
    });
    $('#save-lorex').addEventListener('click', async (e) => {
        showError(null);
        const input = lorexInput();
        if (!input.host && !input.serial)
            return showError('Enter the recorder’s IP address, its Device ID, or both.');
        if (probeInfo) {
            input.model = probeInfo.model;
            if (!input.serial && probeInfo.serial)
                input.serial = probeInfo.serial;
            input.channelNames = probeInfo.channelNames;
            if (!input.name && probeInfo.model)
                input.name = `Lorex ${probeInfo.model}`;
        }
        const btn = e.currentTarget;
        if (!(await signInFromForm(btn)))
            return;
        try {
            const device = editing
                ? await withBusy(btn, 'Saving…', () => window.hub.updateDevice(editing.id, input))
                : await withBusy(btn, 'Adding…', () => window.hub.addDevice(input));
            const was = editing;
            dialog.close();
            await refresh();
            if (device.loginWrong) {
                window.ui.alert({
                    kind: 'error',
                    message: `The recorder rejected this password`,
                    detail: `“${device.name}” was saved, but its recorder refused the username or password.${device.loginWrong.triesLeft != null ? ` It allows ${device.loginWrong.triesLeft} more ${device.loginWrong.triesLeft === 1 ? 'try' : 'tries'} before locking the login for a while.` : ''} Use Edit… to correct it.`,
                });
            }
            else if (device.lock) {
                window.ui.alert({
                    message: `Saved “${device.name}”`,
                    detail: `The recorder has locked its login${device.lock.minutes ? ` for about ${device.lock.minutes} more min` : ''} after too many failed attempts (for example, with a wrong password). Its cameras will reconnect by themselves when it unlocks.`,
                });
            }
            else {
                toast(was ? `Saved “${device.name}”` : `Added “${device.name}”`, { kind: 'success' });
            }
        }
        catch (err) {
            showError(cleanError(err));
        }
    });
    function openYccAccount(acct) {
        const f = form.elements;
        f.yccAcctName.value = acct?.name || '';
        f.yccEmail.value = acct?.email || '';
        f.yccPassword.value = '';
        f.yccPassword.placeholder = acct ? 'Unchanged' : '';
        if (acct)
            fillDevicePassword(f.yccPassword, acct.id);
        $('#yccacct-title').textContent = acct ? 'Edit YCC365 Plus Account' : 'YCC365 Plus Account';
        $('#save-yccacct').textContent = acct ? 'Save' : 'Sign In';
        $('#ycc-local-open').classList.toggle('hidden', !!acct);
        setupAccounts.ycc365 = acct || devices.find((d) => d.type === 'ycc365cloud') || null;
        $('#ycc-setup-open').classList.toggle('hidden', !setupAccounts.ycc365);
        showStep('step-ycc365cloud');
    }
    form.querySelector('.brand-card[data-type=ycc365cloud]').addEventListener('click', (e) => {
        e.stopImmediatePropagation();
        openYccAccount(null);
    });
    $('#ycc-local-open').addEventListener('click', () => openLanCamera('ycc365', null));
    let lanBrand = 'ycc365';
    function openLanCamera(brand, acct) {
        lanBrand = brand;
        const b = LAN_BRANDS[brand];
        const f = form.elements;
        $('#lan-icon').className = `sheet-icon ${b.tint}`;
        $('#lan-title').textContent = acct ? `Edit ${b.label} Camera` : `${b.label} Camera`;
        $('#lan-desc').textContent = `Camera Hub finds the camera's video stream on your home network. The IP address is under the camera's settings in the ${b.label} app, or in your router.`;
        $('#save-lan').textContent = acct ? 'Save' : 'Find & Add';
        f.lanName.value = acct?.name || '';
        f.lanHost.value = acct?.host || '';
        f.lanUser.value = acct?.username ?? 'admin';
        f.lanPass.value = '';
        f.lanPass.placeholder = acct ? 'Unchanged' : b.passHint;
        if (acct)
            fillDevicePassword(f.lanPass, acct.id);
        showStep('step-lan');
    }
    form.querySelector('.brand-card[data-type=cam720]').addEventListener('click', (e) => {
        e.stopImmediatePropagation();
        openCam720Account(null);
    });
    function openArentiAccount(acct) {
        const f = form.elements;
        f.arentiAcctName.value = acct?.name || '';
        f.arentiEmail.value = acct?.email || '';
        f.arentiPassword.value = '';
        f.arentiPassword.placeholder = acct ? 'Unchanged' : '';
        if (acct)
            fillDevicePassword(f.arentiPassword, acct.id);
        $('#arentiacct-title').textContent = acct ? 'Edit Arenti Account' : 'Arenti Account';
        $('#save-arentiacct').textContent = acct ? 'Save' : 'Sign In';
        $('#arenti-local-open').classList.toggle('hidden', !!acct);
        setupAccounts.arenti = acct || devices.find((d) => d.type === 'arenticloud') || null;
        $('#arenti-setup-open').classList.toggle('hidden', !setupAccounts.arenti);
        showStep('step-arenticloud');
    }
    const SETUP_BRANDS = {
        arenti: {
            label: 'Arenti',
            tint: 'tint-arenti',
            reset: 'To reset a camera, hold its reset button until it beeps; this removes it from any account it was on.',
            note: 'Most Arenti cameras only join 2.4 GHz Wi-Fi. The Wi-Fi password goes into the QR code and isn’t saved.',
            name: true,
            back: () => openArentiAccount(editing),
            start: (id, input) => window.hub.arentiSetupStart(id, input),
            poll: (id) => window.hub.arentiSetupPoll(id),
            cancel: (id) => window.hub.arentiSetupCancel(id),
        },
        ycc365: {
            label: 'YCC365 Plus',
            tint: 'tint-ycc',
            reset: 'To reset a camera, hold its reset button until it says it’s resetting.',
            note: 'YCC365 Plus cameras only join 2.4 GHz Wi-Fi. The QR code carries the Wi-Fi password and a sign-in code for this account, so only show it to your camera. Neither is saved.',
            name: false,
            back: () => openYccAccount(editing),
            start: (id, input) => window.hub.yccSetupStart(id, input),
            poll: (id) => window.hub.yccSetupPoll(id),
            cancel: (id) => window.hub.yccSetupCancel(id),
        },
        cam720: {
            label: 'Cam720',
            tint: 'tint-cam720',
            reset: 'To reset a camera, hold its reset button until it speaks or restarts.',
            note: 'Most Cam720 cameras only join 2.4 GHz Wi-Fi. The Wi-Fi password is sent to the camera over its own Wi-Fi and isn’t saved. Cameras that use a SIM card need the Cam720 app.',
            name: true,
            hotspot: true,
            back: () => openCam720Account(editing),
            start: (id, input) => window.hub.cam720SetupStart(id, input),
            poll: (id) => window.hub.cam720SetupPoll(id),
            cancel: (id) => window.hub.cam720SetupCancel(id),
        },
        v720: {
            label: 'V720',
            tint: 'tint-v720',
            reset: 'To reset a camera, hold its MODE or reset button until the light flashes quickly.',
            note: 'V720 cameras only join 2.4 GHz Wi-Fi with a name in plain letters and numbers. The Wi-Fi password is sent over Bluetooth and isn’t saved. The camera will belong to Camera Hub, so it won’t show in the V720 app.',
            name: true,
            bluetooth: { service: 0xfff9, write: 0xfff8, names: ['a9', 'A9', 'NAX_2', 'NAX_0'] },
            back: () => openV720(editing),
            start: (id, input) => window.hub.v720SetupStart(id, input),
            poll: (id) => window.hub.v720SetupPoll(id),
            cancel: (id) => window.hub.v720SetupCancel(id),
        },
        mydlink: {
            label: 'D-Link',
            tint: 'tint-dlink',
            reset: 'To reset a camera, hold its reset button for 10 seconds, until the light changes.',
            note: 'For D-Link cameras that the mydlink app sets up over Bluetooth, such as the DCS-8000LH. Most only join 2.4 GHz Wi-Fi. The Wi-Fi password is sent over Bluetooth and isn’t saved.',
            name: false,
            pin: true,
            bluetooth: { service: '0000d001-0000-1000-8000-00805f9b34fb', names: ['DCS-'], step: (id, name, answer) => window.hub.mydlinkSetupStep(id, name, answer) },
            back: () => openMydlink(editing),
            start: (id, input) => window.hub.mydlinkSetupStart(id, input),
            cancel: (id) => window.hub.mydlinkSetupCancel(id),
        },
        eufy: {
            label: 'Eufy',
            tint: 'tint-eufy',
            reset: 'Then hold its SYNC button for 2 seconds, until it beeps.',
            note: 'This computer has to be on the same network as the camera, which only joins 2.4 GHz Wi-Fi. The QR code carries the Wi-Fi password, so only show it to your camera. It isn’t saved. Newer cameras may not accept the code. Pair those in the eufy app.',
            name: true,
            back: () => showStep('step-eufy-way'),
            start: (id, input) => window.hub.eufyPairStart(id, input),
            poll: (id) => window.hub.eufyPairPoll(id),
            cancel: (id) => window.hub.eufyPairCancel(id),
        },
        eufyBluetooth: {
            label: 'Eufy',
            tint: 'tint-eufy',
            reset: 'Then hold its SYNC, SETUP or reset button until it beeps or its light flashes.',
            note: 'The camera only joins 2.4 GHz Wi-Fi. The Wi-Fi password is sent over Bluetooth and isn’t saved.',
            name: true,
            serial: true,
            bluetooth: { find: (input) => window.hub.eufyBluetoothSearch(input.serial), step: (id, name, answer) => window.hub.eufyBluetoothStep(id, name, answer) },
            back: () => showStep('step-eufy-way'),
            start: (id, input) => window.hub.eufyBluetoothPairStart(id, input),
            poll: async (id) => {
                const { expired, cameras } = await window.hub.eufyPairPoll(id);
                const [camera] = cameras;
                if (camera?.state === 'added')
                    return { phase: 'added', name: camera.name || camera.sn };
                if (camera)
                    return { phase: 'failed', message: camera.message };
                return expired ? { phase: 'failed', message: 'The camera has your account, but didn’t show up on it. Check it in the eufy app.' } : { phase: 'listing' };
            },
            cancel: (id) => window.hub.eufyPairCancel(id),
        },
        eufyHotspot: {
            label: 'Eufy',
            hotspot: true,
            noHotspot: 'No camera yet. Check that your computer is on the camera’s Wi-Fi. If no FloodlightCam network shows up, reset the camera and wait a minute. Turn off any VPN.',
            poll: (id) => window.hub.eufyPairPoll(id),
            cancel: (id) => window.hub.eufyPairCancel(id),
        },
    };
    SETUP_BRANDS.eufyBase = {
        ...SETUP_BRANDS.eufyBluetooth,
        title: 'Set Up a New HomeBase',
        base: true,
        reset: '',
        note: 'The Wi-Fi password is sent over Bluetooth and isn’t saved.',
        name: false,
        back: () => openEufyBase(setupAccounts.eufyBase),
    };
    const BASE_WORDS = {
        'Looking for the camera…': 'Looking for the HomeBase…',
        'Choose your camera. Other cameras nearby can show up here too, so check the name.': 'Choose your HomeBase. If there are several, its name ends with the last 4 characters of the MAC address on its label.',
        'No camera yet. Keep it close to this computer and check that it’s ready to connect. If it isn’t, reset it.': 'No HomeBase yet. Press its SYNC button for 2 seconds, until its light flashes green, and keep it close to this computer.',
        'Connecting to the camera…': 'Connecting to the HomeBase…',
        'The camera is joining your Wi-Fi…': 'The HomeBase is joining your Wi-Fi. This can take 2 minutes…',
        'Adding the camera to your account…': 'Adding the HomeBase to your account…',
        'The camera is on your Wi-Fi.': 'The HomeBase is on your Wi-Fi.',
        'Waiting for the new camera to show up on your account…': 'Waiting for the HomeBase to show up on your account…',
        'The camera didn’t answer over Bluetooth. Keep it close to this computer and start again.': 'The HomeBase didn’t answer over Bluetooth. Keep it close to this computer and start again.',
        'The connection to the camera was lost. Keep it close to this computer and start again.': 'The connection to the HomeBase was lost. Keep it close to this computer and start again.',
        'The camera has your account, but didn’t show up on it. Check it in the eufy app.': 'The HomeBase has your account, but didn’t show up on it. Check it in the eufy app.',
    };
    const setupAccounts = { arenti: null, ycc365: null, cam720: null, v720: null, mydlink: null, eufy: null, eufyBluetooth: null, eufyBase: null };
    let setupBrand = 'arenti';
    let camSetup = null;
    let camSetupAsk = 0;
    function stopCamSetup() {
        camSetupAsk++;
        if (!camSetup)
            return;
        camSetup.stopped = true;
        clearTimeout(camSetup.timer);
        clearInterval(camSetup.flip);
        camSetup.end?.();
        SETUP_BRANDS[camSetup.brand].cancel(camSetup.id).catch(() => { });
        camSetup = null;
    }
    dialog.addEventListener('close', stopCamSetup);
    async function fillWifiName(input) {
        for (const old of ['setupSsid', 'arentiSetupSsid'])
            localStorage.removeItem(old);
        input.value = localStorage.getItem('joinedSsid') || '';
        const { current, known } = await window.hub.wifiNames().catch(() => ({ current: '', known: [] }));
        $('#wifi-names').replaceChildren(...known.map((name) => {
            const option = document.createElement('option');
            option.value = name;
            return option;
        }));
        if (input.value || !current)
            return;
        input.value = current;
        if (document.activeElement === input)
            input.select();
    }
    const rememberWifiName = (ssid) => ssid && localStorage.setItem('joinedSsid', ssid);
    for (const el of [form.elements.setupSsid, $('#lorex-setup-ssid')])
        el.addEventListener('focus', () => el.select());
    function openCamSetup(brand) {
        setupBrand = brand;
        const b = SETUP_BRANDS[brand];
        const acct = setupAccounts[brand];
        const f = form.elements;
        $('#cam-setup-title').textContent = b.title || `Set Up a New ${b.label} Camera`;
        $('#cam-setup-intro').classList.toggle('hidden', !!b.base);
        $('#cam-setup-base-intro').classList.toggle('hidden', !b.base);
        for (const id of ['#cam-setup-icon', '#cam-setup-qr-icon', '#cam-setup-bluetooth-icon'])
            $(id).className = `sheet-icon ${b.tint}`;
        $('#cam-setup-account').textContent = acct ? `“${acct.name}”` : 'this account';
        $('#cam-setup-reset').textContent = b.reset;
        $('#cam-setup-note').textContent = b.note;
        $('#cam-setup-name-field').classList.toggle('hidden', !b.name);
        $('#cam-setup-pin-field').classList.toggle('hidden', !b.pin);
        $('#cam-setup-serial-field').classList.toggle('hidden', !b.serial);
        fillWifiName(f.setupSsid);
        f.setupPassword.value = '';
        f.setupName.value = '';
        f.setupPin.value = '';
        f.setupSerial.value = '';
        $('#cam-setup-next').textContent = b.hotspot || b.bluetooth ? 'Continue' : 'Show QR Code';
        showStep('step-cam-setup');
    }
    async function accountSaved(brand, device, existed) {
        if (existed || device.channelCount) {
            dialog.close();
            await refresh();
            toast(existed ? `Saved “${device.name}”` : `Added “${device.name}” — ${plural(device.channelCount, 'camera')}`, { kind: 'success' });
            return;
        }
        await refresh();
        toast(`Added “${device.name}”. It has no cameras yet, so set up the first one here.`, { kind: 'success' });
        if (!dialog.open)
            return;
        editing = device;
        for (const b of form.querySelectorAll('[data-back]'))
            b.textContent = 'Cancel';
        setupAccounts[brand] = device;
        openCamSetup(brand);
    }
    for (const el of document.querySelectorAll('[data-setup-brand]')) {
        el.addEventListener('click', () => openCamSetup(el.dataset.setupBrand));
    }
    $('#cam-setup-back').addEventListener('click', () => {
        stopCamSetup();
        if (addReturn && !SETUP_BRANDS[setupBrand].label.startsWith('Eufy'))
            showStep('step-brand');
        else
            SETUP_BRANDS[setupBrand].back();
    });
    for (const el of [$('#cam-setup-qr-back'), $('#cam-setup-hotspot-back'), $('#cam-setup-bluetooth-back')]) {
        el.addEventListener('click', () => {
            stopCamSetup();
            showStep('step-cam-setup');
        });
    }
    for (const el of [$('#cam-setup-done'), $('#cam-setup-hotspot-done'), $('#cam-setup-bluetooth-done')])
        el.addEventListener('click', () => dialog.close());
    function setupStatusLine(kind, icon, text) {
        const line = document.createElement('div');
        line.className = `line ${kind}`;
        const message = document.createElement('span');
        message.textContent = text;
        line.append(icon === 'spinner' ? Object.assign(document.createElement('span'), { className: 'spinner tiny' }) : window.Icon(icon), message);
        return line;
    }
    function showCamSetupStatus(cameras, { elapsedS, warning } = {}) {
        const box = $('#cam-setup-status');
        const brand = SETUP_BRANDS[setupBrand].label;
        const lines = [];
        for (const c of cameras) {
            const label = !c.sn ? c.name || 'The camera' : c.name && c.name !== c.sn ? `${c.name} (${c.sn})` : c.sn;
            if (c.state === 'added')
                lines.push(setupStatusLine('ok', 'checkmark', c.unlisted ? `${label} is on your account, but isn’t in its camera list yet. Open the account and save it again in a few minutes.` : `${label} is on your account.`));
            else if (c.state === 'listing')
                lines.push(setupStatusLine('', 'spinner', `${label} was added. Loading it…`));
            else if (c.state === 'taken')
                lines.push(setupStatusLine('bad', 'warning', `${label} is on another ${brand} account. Remove it there, or reset the camera and try again.`));
            else if (c.state === 'error')
                lines.push(setupStatusLine('bad', 'warning', c.message ? `${label}: ${window.i18n.t(c.message)}` : `${label}: couldn’t be added.`));
            else
                lines.push(setupStatusLine('', 'spinner', `Found ${label}. Checking it with the ${brand} cloud…`));
        }
        if (!cameras.some((c) => c.state === 'added')) {
            if (!cameras.length) {
                const m = Math.floor(elapsedS / 60);
                const s = String(elapsedS % 60).padStart(2, '0');
                lines.push(setupStatusLine('', 'spinner', `Waiting for the camera… ${m}:${s}`));
                if (elapsedS > 150) {
                    lines.push(setupStatusLine('warn', 'warning', 'No camera yet. Check the Wi-Fi name and password (it must be a 2.4 GHz network), reset the camera, and show it the code again.'));
                }
            }
        }
        if (warning)
            lines.push(setupStatusLine('warn', 'warning', warning));
        box.replaceChildren(...lines);
    }
    function runHotspotSetup(id, brand, acct, ssid) {
        const b = SETUP_BRANDS[brand];
        const box = $('#cam-setup-hotspot-status');
        const steps = [...$('#cam-setup-hotspot-steps').children];
        for (const el of document.querySelectorAll('[data-hotspot]'))
            el.classList.toggle('hidden', el.dataset.hotspot !== brand);
        const session = { id, brand, timer: null, flip: null, stopped: false };
        camSetup = session;
        $('#cam-setup-hotspot-done').classList.add('hidden');
        showStep('step-cam-setup-hotspot');
        let phase = null;
        let since = 0;
        const show = (st) => {
            if (st.phase !== phase)
                [phase, since] = [st.phase, Date.now()];
            const waited = (Date.now() - since) / 1000;
            const current = { join: 0, rejoin: 2, connecting: 3, listing: 3 }[phase] ?? -1;
            steps.forEach((li, i) => li.classList.toggle('current', i === current));
            const lines = [];
            if (phase === 'join') {
                lines.push(setupStatusLine('', 'spinner', 'Looking for the camera…'));
                if (waited > 60)
                    lines.push(setupStatusLine('warn', 'warning', b.noHotspot || 'No camera yet. Check that your computer is on the camera’s Wi-Fi. If no JA- network shows up, reset the camera and wait a minute. Turn off any VPN.'));
            }
            else if (phase === 'rejoin') {
                lines.push(st.unsure ? setupStatusLine('warn', 'warning', 'The camera’s Wi-Fi went away before it confirmed the details. It probably has them.') : setupStatusLine('ok', 'checkmark', 'The camera has your Wi-Fi details.'));
                lines.push(setupStatusLine('', 'spinner', `Now join your usual Wi-Fi again. Waiting for the ${b.label} cloud…`));
            }
            else if (phase === 'connecting') {
                lines.push(setupStatusLine('', 'spinner', 'Waiting for the camera to go online…'));
                if (waited > 120)
                    lines.push(setupStatusLine('warn', 'warning', 'The camera isn’t online yet. The Wi-Fi name or password may be wrong, or the network isn’t 2.4 GHz. Reset the camera, then go back and try again.'));
            }
            else if (phase === 'listing') {
                lines.push(setupStatusLine('', 'spinner', 'The camera was added. Loading it…'));
            }
            else if (phase === 'added') {
                lines.push(setupStatusLine('ok', 'checkmark', st.unlisted ? `${st.name} is on your account, but isn’t in its camera list yet. Open the account and save it again in a few minutes.` : `${st.name} is on your account.`));
            }
            else if (phase === 'taken') {
                lines.push(setupStatusLine('bad', 'warning', `This camera is on another ${b.label} account. Remove it there, then try again.`));
            }
            else {
                lines.push(setupStatusLine('bad', 'warning', st.message || 'Setup didn’t finish. Go back and try again.'));
            }
            box.replaceChildren(...lines);
        };
        show({ phase: 'join' });
        const tick = async () => {
            if (session.stopped)
                return;
            let st;
            try {
                st = await b.poll(id);
            }
            catch (err) {
                st = { phase: 'failed', message: cleanError(err) };
            }
            if (session.stopped)
                return;
            show(st);
            if (st.phase === 'added') {
                rememberWifiName(ssid);
                $('#cam-setup-hotspot-done').classList.remove('hidden');
                await refresh();
                toast(`Added “${st.name}” to “${acct.name}”`, { kind: 'success' });
            }
            if (['added', 'taken', 'failed'].includes(st.phase))
                return;
            session.timer = setTimeout(tick, 2000);
        };
        session.timer = setTimeout(tick, 500);
    }
    let onBluetoothFound = null;
    window.hub.onBluetoothDevices((found) => onBluetoothFound?.(found));
    function within(ms, work) {
        let timer;
        return Promise.race([work, new Promise((_, fail) => (timer = setTimeout(() => fail(new Error('timeout')), ms)))]).finally(() => clearTimeout(timer));
    }
    async function withCameraService(device, uuid, work) {
        for (let tries = 1;; tries++) {
            try {
                const server = await within(15000, device.gatt.connect());
                return await work(await within(15000, server.getPrimaryService(uuid)));
            }
            catch (err) {
                device.gatt.disconnect();
                if (tries >= 3)
                    throw err;
            }
        }
    }
    const writeSetupMessage = (device, bluetooth, message) => withCameraService(device, bluetooth.service, async (service) => {
        const target = await within(15000, service.getCharacteristic(bluetooth.write));
        const bytes = new TextEncoder().encode(message);
        await within(15000, target.properties.write ? target.writeValueWithResponse(bytes) : target.writeValueWithoutResponse(bytes));
    });
    async function followSetupSteps(session, bluetooth, onPhase) {
        const { device, id } = session;
        const service = await withCameraService(device, bluetooth.service, (s) => s);
        const known = new Map();
        const find = async (uuid) => {
            if (!known.has(uuid))
                known.set(uuid, await within(15000, service.getCharacteristic(uuid)));
            return known.get(uuid);
        };
        const heard = [];
        let wake = null;
        const onHeard = (e) => {
            const { buffer, byteOffset, byteLength } = e.target.value;
            heard.push(new Uint8Array(buffer.slice(byteOffset, byteOffset + byteLength)));
            wake?.();
        };
        device.addEventListener('gattserverdisconnected', () => wake?.());
        const nextHeard = async (ms) => {
            if (!heard.length && device.gatt.connected) {
                await new Promise((resolve) => {
                    const timer = setTimeout(resolve, ms);
                    wake = () => (clearTimeout(timer), resolve());
                });
                wake = null;
            }
            if (!heard.length && !device.gatt.connected)
                throw new Error('disconnected');
            return heard.shift() || null;
        };
        let answer;
        for (;;) {
            const step = await bluetooth.step(id, device.name, answer);
            if (session.stopped || step.done || step.failed)
                return step;
            onPhase(step.phase);
            try {
                if (step.op === 'next')
                    answer = { value: await nextHeard(step.ms) };
                else if (step.op === 'has')
                    answer = { value: await find(step.char).then(() => true, (err) => { if (device.gatt.connected)
                            return false; throw err; }) };
                else {
                    const target = await find(step.char);
                    if (step.op === 'read')
                        answer = { value: new TextDecoder().decode(await within(15000, target.readValue())) };
                    else if (step.op === 'listen') {
                        target.addEventListener('characteristicvaluechanged', onHeard);
                        await within(15000, target.startNotifications());
                        answer = {};
                    }
                    else {
                        const bytes = typeof step.value === 'string' ? new TextEncoder().encode(step.value) : step.value;
                        await within(15000, target.properties.write ? target.writeValueWithResponse(bytes) : target.writeValueWithoutResponse(bytes));
                        answer = {};
                    }
                }
            }
            catch (err) {
                answer = { error: err.message || 'failed', lost: !device.gatt.connected };
            }
        }
    }
    async function runBluetoothSetup(brand, acct, input) {
        stopCamSetup();
        const b = SETUP_BRANDS[brand];
        const statusLine = (kind, icon, text) => setupStatusLine(kind, icon, (b.base && BASE_WORDS[text]) || text);
        let { bluetooth } = b;
        if (bluetooth.find) {
            const ask = camSetupAsk;
            let search;
            try {
                search = await bluetooth.find(input);
            }
            catch (err) {
                return showError(cleanError(err));
            }
            if (ask !== camSetupAsk)
                return;
            if (!search) {
                await openEufyWay('app');
                return showError('Camera Hub can’t pair this model itself. Pair it in the eufy app, and it’s added here.');
            }
            if (search.hotspot) {
                let started;
                try {
                    started = await withBusy($('#cam-setup-next'), 'Getting ready…', () => window.hub.eufyHotspotPairStart(acct.id, input));
                }
                catch (err) {
                    return ask === camSetupAsk ? showError(cleanError(err)) : undefined;
                }
                if (ask !== camSetupAsk)
                    return window.hub.eufyPairCancel(started.id).catch(() => { });
                return runHotspotSetup(started.id, 'eufyHotspot', acct, input.ssid);
            }
            bluetooth = { ...bluetooth, ...search };
        }
        const eufy = brand.startsWith('eufy');
        offerEufyApp('step-cam-setup-bluetooth', false);
        const box = $('#cam-setup-bluetooth-status');
        const list = $('#cam-setup-bluetooth-list');
        const again = $('#cam-setup-bluetooth-again');
        const session = { id: null, brand, timer: null, flip: null, stopped: false, device: null };
        camSetup = session;
        session.end = () => {
            onBluetoothFound = null;
            window.hub.bluetoothPick('');
            session.device?.gatt.disconnect();
        };
        const show = (...lines) => box.replaceChildren(...lines);
        const fail = (message) => {
            if (session.stopped)
                return;
            stopCamSetup();
            list.classList.add('hidden');
            show(statusLine('bad', 'warning', message));
            again.classList.remove('hidden');
            offerEufyApp('step-cam-setup-bluetooth', eufy);
            again.onclick = () => runBluetoothSetup(brand, acct, input);
        };
        again.classList.add('hidden');
        $('#cam-setup-bluetooth-done').classList.add('hidden');
        list.classList.add('hidden');
        list.replaceChildren();
        show(statusLine('', 'spinner', 'Looking for the camera…'));
        showStep('step-cam-setup-bluetooth');
        session.timer = setTimeout(() => {
            if (!list.children.length)
                show(statusLine('', 'spinner', 'Looking for the camera…'), statusLine('warn', 'warning', 'No camera yet. Keep it close to this computer and check that it’s ready to connect. If it isn’t, reset it.'));
            if (!list.children.length)
                offerEufyApp('step-cam-setup-bluetooth', eufy);
        }, 20000);
        onBluetoothFound = (found) => {
            if (!found.length)
                return;
            offerEufyApp('step-cam-setup-bluetooth', false);
            show(statusLine('', 'spinner', 'Choose your camera. Other cameras nearby can show up here too, so check the name.'));
            list.classList.remove('hidden');
            list.replaceChildren(...found.map((d) => {
                const item = document.createElement('button');
                item.type = 'button';
                item.className = 'discover-item';
                item.textContent = d.name || b.label;
                item.addEventListener('click', () => window.hub.bluetoothPick(d.id));
                return item;
            }));
        };
        const search = navigator.bluetooth
            ? navigator.bluetooth.requestDevice({ filters: bluetooth.filters || bluetooth.names.map((namePrefix) => ({ namePrefix })), optionalServices: [bluetooth.service] })
            : Promise.reject(new Error('no Bluetooth'));
        const ready = b.start(acct?.id, input);
        ready.then((started) => (session.stopped ? b.cancel(started.id).catch(() => { }) : (session.id = started.id)), (err) => fail(cleanError(err)));
        try {
            session.device = await search;
        }
        catch {
            return fail('Camera Hub can’t use Bluetooth. Turn it on, and check that Camera Hub may use it in your computer’s privacy settings.');
        }
        clearTimeout(session.timer);
        onBluetoothFound = null;
        if (session.stopped)
            return;
        list.classList.add('hidden');
        show(statusLine('', 'spinner', 'Connecting to the camera…'));
        const added = async (name) => {
            rememberWifiName(input.ssid);
            show(statusLine('ok', 'checkmark', `${name} is on your account.`));
            $('#cam-setup-bluetooth-done').classList.remove('hidden');
            stopCamSetup();
            await refresh();
            toast(`Added “${name}” to “${acct?.name || b.label}”`, { kind: 'success' });
        };
        if (bluetooth.step) {
            const phases = { connect: 'Connecting to the camera…', power: 'Checking the doorbell’s power…', unlock: 'Checking the PIN code…', wifi: 'The camera is joining your Wi-Fi…', register: 'Adding the camera to your account…' };
            let result;
            try {
                await ready;
                if (session.stopped)
                    return;
                result = await followSetupSteps(session, bluetooth, (phase) => {
                    const lines = phase === 'register' ? [statusLine('ok', 'checkmark', 'The camera is on your Wi-Fi.')] : [];
                    if (phases[phase])
                        show(...lines, statusLine('', 'spinner', `${phases[phase]}`));
                });
            }
            catch (err) {
                return fail(err.name && err.name !== 'Error' ? 'The camera didn’t answer over Bluetooth. Keep it close to this computer and start again.' : cleanError(err));
            }
            if (session.stopped)
                return;
            if (result.failed)
                return fail(result.failed);
            if (!b.poll)
                return added(result.done.name);
        }
        else {
            try {
                const { message } = await ready;
                if (session.stopped)
                    return;
                await writeSetupMessage(session.device, bluetooth, message);
            }
            catch {
                return fail('Couldn’t send the Wi-Fi details to the camera. Move it closer, reset it, then try again.');
            }
        }
        const sentAt = Date.now();
        const tick = async () => {
            if (session.stopped)
                return;
            let st;
            try {
                st = await b.poll(session.id);
            }
            catch (err) {
                st = { phase: 'failed', message: cleanError(err) };
            }
            if (session.stopped)
                return;
            if (st.phase === 'failed')
                return fail(st.message);
            if (st.phase === 'added')
                return added(st.name);
            const lines = st.phase === 'listing'
                ? [statusLine('ok', 'checkmark', 'The camera is on your Wi-Fi.'), statusLine('', 'spinner', 'Waiting for the new camera to show up on your account…')]
                : [statusLine('ok', 'checkmark', 'The camera has your Wi-Fi details.'), statusLine('', 'spinner', 'Waiting for the camera to go online…')];
            if (st.phase !== 'listing' && Date.now() - sentAt > 90000)
                lines.push(statusLine('warn', 'warning', 'The camera isn’t online yet. The Wi-Fi name or password may be wrong, or the network isn’t 2.4 GHz. Reset the camera, then go back and try again.'));
            show(...lines);
            session.timer = setTimeout(tick, 3000);
        };
        tick();
    }
    let lorexSetup = null;
    let lorexSetupAsk = 0;
    function stopLorexSetup() {
        lorexSetupAsk++;
        if (!lorexSetup)
            return;
        lorexSetup.stopped = true;
        clearTimeout(lorexSetup.timer);
        window.hub.lorexSetupCancel(lorexSetup.id).catch(() => { });
        lorexSetup = null;
    }
    dialog.addEventListener('close', stopLorexSetup);
    function setLorexWired(wired) {
        $('#lorex-setup-wired').checked = wired;
        $('#lorex-setup-fresh-fields').classList.toggle('hidden', wired);
        $('#lorex-setup-password-hint').classList.toggle('hidden', !wired);
        $('#lorex-setup-password').placeholder = wired ? 'Needed if the camera is new' : 'Choose a password for the camera';
        $('#lorex-setup-note').textContent = wired
            ? 'The admin password goes to Lorex to add the camera. Camera Hub doesn’t save it.'
            : 'Lorex cameras only join 2.4 GHz Wi-Fi. Both passwords go straight to the camera, and the admin password also goes to Lorex to add it. Camera Hub doesn’t save them.';
    }
    function openLorexSetup() {
        stopLorexSetup();
        $('#lorex-setup-account').textContent = remoteState.account
            ? `Adds a new camera to “${remoteState.account}”.`
            : 'Adds a new camera to your Lorex account.';
        for (const id of ['lorex-setup-deviceid', 'lorex-setup-password', 'lorex-setup-wifipw', 'lorex-setup-code'])
            $(`#${id}`).value = '';
        fillWifiName($('#lorex-setup-ssid'));
        $('#lorex-setup-security').value = 'wpa2';
        setLorexWired(false);
        $('#lorex-setup-form-wrap').classList.remove('hidden');
        $('#lorex-setup-steps').classList.add('hidden');
        $('#lorex-setup-status').classList.add('hidden');
        $('#lorex-setup-status').replaceChildren();
        $('#lorex-setup-start').classList.remove('hidden');
        $('#lorex-setup-done').classList.add('hidden');
        showStep('step-lorex-setup');
    }
    $('#lorex-setup-open').addEventListener('click', openLorexSetup);
    $('#lorex-setup-wired').addEventListener('change', (e) => setLorexWired(e.target.checked));
    $('#lorex-setup-back').addEventListener('click', () => {
        stopLorexSetup();
        showStep(addReturn ? 'step-brand' : 'step-lorex');
    });
    $('#lorex-setup-done').addEventListener('click', () => dialog.close());
    $('#lorex-setup-start').addEventListener('click', async (e) => {
        showError(null);
        const wired = $('#lorex-setup-wired').checked;
        const input = {
            deviceId: $('#lorex-setup-deviceid').value.trim(),
            password: $('#lorex-setup-password').value,
            ssid: $('#lorex-setup-ssid').value.trim(),
            wifiPassword: $('#lorex-setup-wifipw').value,
            wifiSecurity: $('#lorex-setup-security').value,
            code: $('#lorex-setup-code').value.trim(),
            wired,
        };
        if (!input.deviceId)
            return showError('Enter the camera’s Device ID.');
        if (!wired && !input.password)
            return showError('Choose an admin password for the camera.');
        if (!wired && !input.ssid)
            return showError('Enter the name of the Wi-Fi network the camera should join.');
        stopLorexSetup();
        const ask = lorexSetupAsk;
        let started;
        try {
            started = await withBusy(e.currentTarget, 'Starting…', () => window.hub.lorexSetupStart(input));
        }
        catch (err) {
            return ask === lorexSetupAsk ? showError(cleanError(err)) : undefined;
        }
        if (ask !== lorexSetupAsk)
            return window.hub.lorexSetupCancel(started.id).catch(() => { });
        runLorexSetup(started.id, wired, input.ssid);
    });
    function runLorexSetup(id, wired, ssid) {
        const box = $('#lorex-setup-status');
        for (const li of $('#lorex-setup-steps').children)
            li.classList.toggle('hidden', wired ? !('wired' in li.dataset) : !('wifi' in li.dataset));
        const steps = [...$('#lorex-setup-steps').children].filter((li) => !li.classList.contains('hidden'));
        const session = { id, timer: null, stopped: false };
        lorexSetup = session;
        $('#lorex-setup-form-wrap').classList.add('hidden');
        $('#lorex-setup-steps').classList.remove('hidden');
        $('#lorex-setup-status').classList.remove('hidden');
        $('#lorex-setup-start').classList.add('hidden');
        $('#lorex-setup-done').classList.add('hidden');
        let phase = null;
        let since = 0;
        const show = (st) => {
            if (st.phase !== phase)
                [phase, since] = [st.phase, Date.now()];
            const waited = (Date.now() - since) / 1000;
            const current = (wired
                ? { discovering: 0, initializing: 0, connecting: 1, binding: 1 }
                : { discovering: 1, initializing: 1, wifi: 1, connecting: 2, binding: 2 })[phase] ?? -1;
            steps.forEach((li, i) => li.classList.toggle('current', i === current));
            const lines = [];
            if (phase === 'discovering') {
                lines.push(setupStatusLine('', 'spinner', wired ? 'Looking for the camera on your network…' : 'Looking for the camera. Join its hotspot now.'));
                if (waited > 60 && !wired)
                    lines.push(setupStatusLine('warn', 'warning', 'No camera found yet. Check that this computer is on the camera’s hotspot, that the Device ID is right, and that any VPN is off.'));
            }
            else if (phase === 'initializing') {
                lines.push(setupStatusLine('', 'spinner', 'Setting the camera’s admin password…'));
            }
            else if (phase === 'wifi') {
                lines.push(setupStatusLine('ok', 'checkmark', 'Admin password set.'));
                lines.push(setupStatusLine('', 'spinner', 'Sending your Wi-Fi details…'));
            }
            else if (phase === 'connecting') {
                lines.push(setupStatusLine('', 'spinner', 'Waiting for the camera to come online…'));
                if (st.offline)
                    lines.push(setupStatusLine('warn', 'wifi', 'This computer is offline. Go back to your own Wi-Fi.'));
                else if (waited > 120 && !wired)
                    lines.push(setupStatusLine('warn', 'warning', 'Not online yet. The Wi-Fi name or password may be wrong, or it isn’t a 2.4 GHz network.'));
            }
            else if (phase === 'binding') {
                lines.push(setupStatusLine('', 'spinner', 'Adding the camera to your account…'));
            }
            else if (phase === 'added') {
                lines.push(setupStatusLine('ok', 'checkmark', st.alreadyOwned ? `${st.name} is already on your account.` : `${st.name} is on your Lorex account.`));
                lines.push(setupStatusLine('', 'cloud', 'Use Find My Recorders to add it to Camera Hub.'));
            }
            else if (phase === 'taken') {
                lines.push(setupStatusLine('bad', 'warning', 'This camera is on another Lorex account. Reset it (or remove it there) first, then try again.'));
            }
            else {
                lines.push(setupStatusLine('bad', 'warning', st.message || 'Setup didn’t finish. Go back and try again.'));
            }
            box.replaceChildren(...lines);
        };
        show({ phase: 'discovering' });
        const tick = async () => {
            if (session.stopped)
                return;
            let st;
            try {
                st = await window.hub.lorexSetupPoll(id);
            }
            catch (err) {
                st = { phase: 'failed', message: cleanError(err) };
            }
            if (session.stopped)
                return;
            show(st);
            if (st.phase === 'added') {
                if (!wired)
                    rememberWifiName(ssid);
                $('#lorex-setup-done').classList.remove('hidden');
                await refresh();
                toast(`Added “${st.name}” to your Lorex account`, { kind: 'success' });
                return;
            }
            if (st.phase === 'taken' || st.phase === 'failed') {
                $('#lorex-setup-form-wrap').classList.remove('hidden');
                $('#lorex-setup-steps').classList.add('hidden');
                $('#lorex-setup-start').classList.remove('hidden');
                return;
            }
            session.timer = setTimeout(tick, 2000);
        };
        session.timer = setTimeout(tick, 500);
    }
    $('#cam-setup-next').addEventListener('click', async (e) => {
        showError(null);
        const brand = setupBrand;
        const b = SETUP_BRANDS[brand];
        const acct = setupAccounts[brand];
        const f = form.elements;
        const ssid = f.setupSsid.value;
        if (!ssid.trim())
            return showError('Enter the name of the Wi-Fi network the camera should join.');
        if (b.pin && !f.setupPin.value.trim())
            return showError('Enter the PIN code from the camera’s label.');
        if (!acct && brand !== 'v720')
            return showError(`Add your ${b.label} account first.`);
        if (b.bluetooth)
            return runBluetoothSetup(brand, acct, { ssid, password: f.setupPassword.value, name: f.setupName.value, pin: f.setupPin.value, serial: f.setupSerial.value });
        stopCamSetup();
        const ask = camSetupAsk;
        let started;
        try {
            started = await withBusy(e.currentTarget, b.hotspot ? 'Getting ready…' : 'Getting a setup code…', () => b.start(acct.id, { ssid, password: f.setupPassword.value, name: b.name ? f.setupName.value : '' }));
        }
        catch (err) {
            return ask === camSetupAsk ? showError(cleanError(err)) : undefined;
        }
        if (ask !== camSetupAsk)
            return b.cancel(started.id).catch(() => { });
        if (b.hotspot)
            return runHotspotSetup(started.id, brand, acct, ssid);
        const svgs = started.qrSvgs || [started.qrSvg];
        const card = $('#cam-setup-qr');
        const count = $('#cam-setup-qr-count');
        card.classList.remove('expired');
        let shown = 0;
        const showCode = () => {
            card.innerHTML = svgs[shown];
            count.textContent = `Code ${shown + 1} of ${svgs.length}`;
        };
        showCode();
        count.classList.toggle('hidden', svgs.length < 2);
        $('#cam-setup-qr-multi').classList.toggle('hidden', svgs.length < 2);
        $('#cam-setup-done').classList.add('hidden');
        offerEufyApp('step-cam-setup-qr', false);
        showStep('step-cam-setup-qr');
        const session = { id: started.id, brand, timer: null, flip: null, stopped: false };
        camSetup = session;
        if (svgs.length > 1) {
            session.flip = setInterval(() => {
                shown = (shown + 1) % svgs.length;
                showCode();
            }, 2000);
        }
        const startedAt = Date.now();
        let failures = 0;
        let announced = false;
        showCamSetupStatus([], { elapsedS: 0 });
        const tick = async () => {
            if (session.stopped)
                return;
            let warning;
            let result = { cameras: [] };
            try {
                result = await b.poll(session.id);
                failures = 0;
            }
            catch (err) {
                failures++;
                const why = cleanError(err);
                warning = why.includes(b.label) ? why : `Couldn’t reach the ${b.label} cloud: ${why}`;
                if (failures >= 10) {
                    session.stopped = true;
                    clearInterval(session.flip);
                    showCamSetupStatus([], { elapsedS: Math.round((Date.now() - startedAt) / 1000), warning: `${warning} Setup stopped.` });
                    return;
                }
            }
            if (session.stopped)
                return;
            if (result.expired) {
                clearInterval(session.flip);
                card.classList.add('expired');
                $('#cam-setup-status').replaceChildren(setupStatusLine('warn', 'warning', 'This setup code has expired. Go back and show a new one.'));
                offerEufyApp('step-cam-setup-qr', brand === 'eufy');
                session.stopped = true;
                return;
            }
            const cameras = result.cameras || [];
            const key = (c) => c.sn || c.id;
            if (cameras.length)
                session.seen = [...(session.seen || []).filter((old) => old.state === 'added' && !cameras.some((c) => key(c) === key(old))), ...cameras];
            const elapsedS = Math.round((Date.now() - startedAt) / 1000);
            showCamSetupStatus(session.seen || cameras, { elapsedS, warning });
            if (brand === 'eufy')
                offerEufyApp('step-cam-setup-qr', cameras.length ? cameras.some((c) => c.state === 'error') : elapsedS > 60);
            const added = (session.seen || []).filter((c) => c.state === 'added');
            if (added.length && !announced) {
                announced = true;
                rememberWifiName(ssid);
                $('#cam-setup-done').classList.remove('hidden');
                await refresh();
                toast(`Added ${added.length === 1 ? 'the new camera' : `${added.length} new cameras`} to “${acct.name}”`, { kind: 'success' });
            }
            session.timer = setTimeout(tick, brand === 'ycc365' ? 4000 : 2000);
        };
        session.timer = setTimeout(tick, 1500);
    });
    form.querySelector('.brand-card[data-type=arenticloud]').addEventListener('click', (e) => {
        e.stopImmediatePropagation();
        openArentiAccount(null);
    });
    $('#arenti-local-open').addEventListener('click', () => openLanCamera('arenti', null));
    $('#save-arentiacct').addEventListener('click', async (e) => {
        showError(null);
        const f = form.elements;
        if (!f.arentiEmail.value.trim())
            return showError('Enter the e-mail you use in the Arenti app.');
        if (!editing && !f.arentiPassword.value)
            return showError('Enter your Arenti password.');
        try {
            const was = editing;
            const device = await withBusy(e.currentTarget, 'Signing in…', () => window.hub.arentiSignIn({
                id: editing?.id,
                name: f.arentiAcctName.value,
                email: f.arentiEmail.value.trim(),
                password: f.arentiPassword.value,
            }));
            await accountSaved('arenti', device, !!was);
        }
        catch (err) {
            showError(cleanError(err));
        }
    });
    function openV720(acct) {
        setupAccounts.v720 = acct || devices.find((d) => d.type === 'v720cloud') || null;
        const f = form.elements;
        f.v720Name.value = acct?.name || '';
        f.v720Code.value = '';
        f.v720Name.closest('label').classList.toggle('hidden', !acct && devices.some((d) => d.type === 'v720cloud'));
        $('#v720-title').textContent = acct ? 'Edit V720 Cameras' : 'Add a V720 Camera';
        $('#save-v720').textContent = acct ? 'Save' : 'Add';
        $('#v720-status').replaceChildren();
        showStep('step-v720');
    }
    form.querySelector('.brand-card[data-type=v720]').addEventListener('click', (e) => {
        e.stopImmediatePropagation();
        openV720(null);
    });
    function gotV720Code(text) {
        form.elements.v720Code.value = text;
        $('#v720-status').replaceChildren(setupStatusLine('ok', 'checkmark', 'QR code read. Choose Add or Save to go on.'));
    }
    form.elements.v720Code.addEventListener('input', () => $('#v720-status').replaceChildren());
    const scanVideo = $('#v720-scan-video');
    const scanCamera = $('#v720-scan-camera');
    const scanStatus = $('#v720-scan-status');
    let scan = null;
    function stopScan() {
        if (!scan)
            return;
        clearTimeout(scan.timer);
        scan.stream?.getTracks().forEach((t) => t.stop());
        scan = null;
        scanVideo.srcObject = null;
    }
    const SCAN_PROBLEMS = {
        NotAllowedError: 'Camera Hub isn’t allowed to use this computer’s camera. Allow it in the system’s privacy settings, then try again.',
        NotFoundError: 'This computer has no camera. Choose a picture of the code or paste its text instead.',
        NotReadableError: 'The camera is in use by another app. Close that app, then try again.',
    };
    async function startScan(deviceId) {
        stopScan();
        const session = (scan = { stream: null, timer: null });
        const ended = () => scan !== session;
        scanStatus.replaceChildren(setupStatusLine('', 'spinner', 'Starting the camera…'));
        try {
            const stream = await navigator.mediaDevices.getUserMedia({
                audio: false,
                video: { width: { ideal: 1280 }, height: { ideal: 720 }, ...(deviceId && { deviceId: { exact: deviceId } }) },
            });
            if (ended())
                return stream.getTracks().forEach((t) => t.stop());
            session.stream = stream;
            const [track] = stream.getVideoTracks();
            track.addEventListener('ended', () => {
                if (ended())
                    return;
                stopScan();
                scanStatus.replaceChildren(setupStatusLine('warn', 'warning', 'The camera stopped. Go back and try again.'));
            });
            scanVideo.srcObject = stream;
            await scanVideo.play();
            const cameras = (await navigator.mediaDevices.enumerateDevices()).filter((d) => d.kind === 'videoinput');
            if (ended())
                return;
            scanCamera.replaceChildren(...cameras.map((c) => Object.assign(document.createElement('option'), { value: c.deviceId, textContent: c.label || c.deviceId })));
            scanCamera.value = track.getSettings().deviceId;
            $('#v720-scan-cameras').classList.toggle('hidden', cameras.length < 2);
        }
        catch (err) {
            if (ended())
                return;
            stopScan();
            return scanStatus.replaceChildren(setupStatusLine('bad', 'warning', SCAN_PROBLEMS[err.name] || 'Couldn’t start the camera. Choose a picture of the code or paste its text instead.'));
        }
        scanStatus.replaceChildren(setupStatusLine('', 'spinner', 'Looking for the QR code…'));
        const look = () => {
            if (ended())
                return;
            const started = performance.now();
            const text = window.QrReader.readVideo(scanVideo);
            if (text) {
                closeScan();
                return gotV720Code(text);
            }
            session.timer = setTimeout(look, Math.max(120, performance.now() - started));
        };
        look();
    }
    function closeScan() {
        stopScan();
        showStep('step-v720');
    }
    $('#v720-scan').addEventListener('click', () => {
        $('#v720-status').replaceChildren();
        $('#v720-scan-cameras').classList.add('hidden');
        showStep('step-v720-scan');
        startScan();
    });
    scanCamera.addEventListener('change', () => startScan(scanCamera.value));
    $('#v720-scan-back').addEventListener('click', closeScan);
    dialog.addEventListener('close', stopScan);
    document.addEventListener('visibilitychange', () => {
        if (document.hidden && scan)
            closeScan();
    });
    $('#v720-picture').addEventListener('click', () => $('#v720-file').click());
    $('#v720-file').addEventListener('change', async (e) => {
        const file = e.target.files[0];
        e.target.value = '';
        if (!file)
            return;
        showError(null);
        try {
            const picture = await createImageBitmap(file);
            const text = window.QrReader.readPicture(picture);
            picture.close();
            if (!text)
                return showError('No QR code found in this picture.');
            gotV720Code(text);
        }
        catch {
            showError('Couldn’t read this picture.');
        }
    });
    $('#save-v720').addEventListener('click', async (e) => {
        showError(null);
        const f = form.elements;
        const shareCode = f.v720Code.value.trim();
        if (!editing && !shareCode)
            return showError('Enter the share code from the V720 app.');
        try {
            const was = editing;
            const device = await withBusy(e.currentTarget, was ? 'Saving…' : 'Adding…', () => window.hub.v720Save({ id: was?.id, name: f.v720Name.value, shareCode }));
            dialog.close();
            await refresh();
            toast(was ? `Saved “${device.name}”` : `Added “${device.name}” — ${plural(device.channelCount, 'camera')}`, { kind: 'success' });
        }
        catch (err) {
            showError(cleanError(err));
        }
    });
    let mydlinkCode = null;
    function openMydlink(acct) {
        const f = form.elements;
        f.mydlinkName.value = acct?.name || '';
        f.mydlinkEmail.value = acct?.email || '';
        f.mydlinkPassword.value = '';
        f.mydlinkPassword.placeholder = acct ? 'Unchanged' : '';
        if (acct)
            fillDevicePassword(f.mydlinkPassword, acct.id);
        $('#mydlink-title').textContent = acct ? 'Edit mydlink Account' : 'mydlink Account';
        $('#save-mydlink').textContent = acct ? 'Save' : 'Sign In';
        setupAccounts.mydlink = acct || devices.find((d) => d.type === 'mydlinkcloud') || null;
        $('#mydlink-setup-open').classList.toggle('hidden', !setupAccounts.mydlink);
        showStep('step-mydlink');
    }
    form.querySelector('.brand-card[data-type=mydlink]').addEventListener('click', (e) => {
        e.stopImmediatePropagation();
        openMydlink(null);
    });
    function endMydlinkCode() {
        if (!mydlinkCode)
            return;
        clearTimeout(mydlinkCode.timer);
        window.hub.mydlinkTwoStep(mydlinkCode.id, 'cancel').catch(() => { });
        mydlinkCode = null;
    }
    dialog.addEventListener('close', endMydlinkCode);
    async function mydlinkDone(device, existed) {
        if (mydlinkCode)
            clearTimeout(mydlinkCode.timer);
        mydlinkCode = null;
        await accountSaved('mydlink', device, existed);
    }
    function openMydlinkCode(id, by, existed) {
        const session = { id, by, existed, timer: null };
        mydlinkCode = session;
        const email = by === 'email';
        form.elements.mydlinkCode.value = '';
        $('#mydlink-code-text').textContent = email
            ? 'This account uses two-step sign-in. Enter the code mydlink just e-mailed you.'
            : 'This account uses two-step sign-in. Open the mydlink app on your phone and approve this sign-in.';
        $('#mydlink-code-field').classList.toggle('hidden', !email);
        $('#mydlink-code-next').classList.toggle('hidden', !email);
        $('#mydlink-code-status').replaceChildren(...(email ? [] : [setupStatusLine('', 'spinner', 'Waiting for your approval…')]));
        showStep('step-mydlink-code');
        if (email)
            return;
        const ask = async () => {
            let device = null;
            try {
                device = await window.hub.mydlinkTwoStep(id, 'approved');
            }
            catch (err) {
                if (mydlinkCode === session)
                    showError(cleanError(err));
            }
            if (mydlinkCode !== session)
                return;
            if (device)
                return mydlinkDone(device, existed);
            session.timer = setTimeout(ask, 4000);
        };
        session.timer = setTimeout(ask, 4000);
    }
    $('#mydlink-code-back').addEventListener('click', () => {
        endMydlinkCode();
        showStep('step-mydlink');
    });
    $('#mydlink-code-resend').addEventListener('click', async (e) => {
        showError(null);
        if (!mydlinkCode)
            return;
        try {
            await withBusy(e.currentTarget, 'Sending…', () => window.hub.mydlinkTwoStep(mydlinkCode.id, 'resend'));
            toast('Sent again', { kind: 'success' });
        }
        catch (err) {
            showError(cleanError(err));
        }
    });
    $('#mydlink-code-next').addEventListener('click', async (e) => {
        showError(null);
        const session = mydlinkCode;
        const code = form.elements.mydlinkCode.value.trim();
        if (!session)
            return;
        if (!code)
            return showError('Enter the code from the e-mail.');
        try {
            const device = await withBusy(e.currentTarget, 'Signing in…', () => window.hub.mydlinkTwoStep(session.id, 'verify', code));
            if (device && mydlinkCode === session)
                await mydlinkDone(device, session.existed);
        }
        catch (err) {
            if (mydlinkCode === session)
                showError(cleanError(err));
        }
    });
    $('#save-mydlink').addEventListener('click', async (e) => {
        showError(null);
        const f = form.elements;
        if (!f.mydlinkEmail.value.trim())
            return showError('Enter the e-mail you use in the mydlink app.');
        if (!editing && !f.mydlinkPassword.value)
            return showError('Enter your mydlink password.');
        try {
            const was = editing;
            const result = await withBusy(e.currentTarget, 'Signing in…', () => window.hub.mydlinkSignIn({ id: was?.id, name: f.mydlinkName.value, email: f.mydlinkEmail.value.trim(), password: f.mydlinkPassword.value }));
            if (!result.twoStep)
                return await mydlinkDone(result, !!was);
            if (dialog.open)
                openMydlinkCode(result.id, result.twoStep, !!was);
            else
                window.hub.mydlinkTwoStep(result.id, 'cancel').catch(() => { });
        }
        catch (err) {
            showError(cleanError(err));
        }
    });
    function openCam720Account(acct) {
        const f = form.elements;
        f.cam720AcctName.value = acct?.name || '';
        f.cam720Email.value = acct?.email || '';
        f.cam720Password.value = '';
        f.cam720Password.placeholder = acct ? 'Unchanged' : '';
        if (acct)
            fillDevicePassword(f.cam720Password, acct.id);
        $('#cam720acct-title').textContent = acct ? 'Edit Cam720 Account' : 'Cam720 Account';
        $('#save-cam720acct').textContent = acct ? 'Save' : 'Sign In';
        $('#cam720-local-open').classList.toggle('hidden', !!acct);
        setupAccounts.cam720 = acct || devices.find((d) => d.type === 'cam720cloud') || null;
        $('#cam720-setup-open').classList.toggle('hidden', !setupAccounts.cam720);
        showStep('step-cam720cloud');
    }
    $('#cam720-local-open').addEventListener('click', () => openLanCamera('cam720', null));
    $('#save-cam720acct').addEventListener('click', async (e) => {
        showError(null);
        const f = form.elements;
        if (!f.cam720Email.value.trim())
            return showError('Enter the e-mail you use in the Cam720 app.');
        if (!editing && !f.cam720Password.value)
            return showError('Enter your Cam720 password.');
        try {
            const was = editing;
            const device = await withBusy(e.currentTarget, 'Signing in…', () => window.hub.cam720SignIn({
                id: editing?.id,
                name: f.cam720AcctName.value,
                email: f.cam720Email.value.trim(),
                password: f.cam720Password.value,
            }));
            await accountSaved('cam720', device, !!was);
        }
        catch (err) {
            showError(cleanError(err));
        }
    });
    $('#save-yccacct').addEventListener('click', async (e) => {
        showError(null);
        const f = form.elements;
        if (!f.yccEmail.value.trim())
            return showError('Enter the e-mail you use in the YCC365 Plus app.');
        if (!editing && !f.yccPassword.value)
            return showError('Enter your YCC365 Plus password.');
        try {
            const was = editing;
            const device = await withBusy(e.currentTarget, 'Signing in…', () => window.hub.yccSignIn({
                id: editing?.id,
                name: f.yccAcctName.value,
                email: f.yccEmail.value.trim(),
                password: f.yccPassword.value,
            }));
            await accountSaved('ycc365', device, !!was);
        }
        catch (err) {
            showError(cleanError(err));
        }
    });
    $('#save-lan').addEventListener('click', async (e) => {
        showError(null);
        const f = form.elements;
        if (!f.lanHost.value.trim())
            return showError('Enter the camera\'s IP address.');
        const input = { name: f.lanName.value, host: f.lanHost.value.trim(), username: f.lanUser.value.trim(), password: isSavedPassword(f.lanPass) ? '' : f.lanPass.value };
        try {
            const was = editing;
            const device = await withBusy(e.currentTarget, 'Looking for the camera…', () => editing ? window.hub.updateDevice(editing.id, input) : window.hub.addDevice({ type: lanBrand, ...input }));
            dialog.close();
            await refresh();
            toast(was ? `Saved “${device.name}”` : `Added “${device.name}”`, { kind: 'success' });
        }
        catch (err) {
            showError(cleanError(err));
        }
    });
    $('#save-rtsp').addEventListener('click', async (e) => {
        showError(null);
        const f = form.elements;
        try {
            const was = editing;
            const device = editing
                ? await withBusy(e.currentTarget, 'Saving…', () => window.hub.updateDevice(editing.id, { name: f.rtspName.value, url: f.url.value.trim() }))
                : await withBusy(e.currentTarget, 'Adding…', () => window.hub.addDevice({ type: 'rtsp', name: f.rtspName.value, url: f.url.value.trim() }));
            dialog.close();
            await refresh();
            toast(was ? `Saved “${device.name}”` : `Added “${device.name}”`, { kind: 'success' });
        }
        catch (err) {
            showError(cleanError(err));
        }
    });
    function setSidebarHidden(hidden) {
        document.body.classList.toggle('sidebar-hidden', hidden);
        prefs.set('sidebarHidden', hidden);
        requestAnimationFrame(() => {
            paintSeg($('#layout-seg'));
            paintSeg($('#conn-switch'));
        });
    }
    function runCommand(cmd, arg) {
        switch (cmd) {
            case 'add':
                return openDialog();
            case 'settings':
                return openAppSettings();
            case 'lorex-key':
                return openDialog({ lorexKey: true });
            case 'find':
                if (document.body.classList.contains('sidebar-hidden'))
                    setSidebarHidden(false);
                searchInput.focus();
                searchInput.select();
                return;
            case 'view:all':
                return setFilter('all');
            case 'view:favorites':
                return setFilter('favorites');
            case 'view:device': {
                const d = typeof arg === 'number' ? devices[arg] : devices.find((x) => x.id === arg);
                return d && setFilter(d.id);
            }
            case 'layout':
                return setLayout(arg);
            case 'sidebar':
                return setSidebarHidden(!document.body.classList.contains('sidebar-hidden'));
            case 'next':
                return step(1);
            case 'prev':
                return step(-1);
            case 'autoplay':
                return setAutoplay(!autoplay);
            case 'play-all':
                return playAll();
            case 'reconnect-all':
                for (const t of tiles) {
                    t.attempts = 0;
                    t.transcode = false;
                    t.start();
                }
                return toast('Reconnecting all cameras', { icon: 'retry' });
            default:
        }
    }
    $('#add-device').addEventListener('click', () => openDialog());
    $('#add-device-inline').addEventListener('click', () => openDialog());
    $('#empty-add').addEventListener('click', () => openDialog());
    $('#nav-all').addEventListener('click', () => setFilter('all'));
    $('#nav-favorites').addEventListener('click', () => setFilter('favorites'));
    $('#nav-hidden').addEventListener('click', () => setFilter('hidden'));
    $('#nav-events').addEventListener('click', () => setFilter('events'));
    $('#nav-alerts').addEventListener('click', () => setFilter('alerts'));
    const setCustomRangeOpen = (open) => {
        $('#events-custom-range').classList.toggle('hidden', !open);
        const chip = $('#events-range-custom');
        if (open)
            markEventRange(chip);
        chip.setAttribute('aria-expanded', open ? 'true' : 'false');
    };
    $('#events-refresh').addEventListener('click', () => loadBrowserEvents({ force: true }));
    for (const button of document.querySelectorAll('[data-event-days]')) {
        button.addEventListener('click', () => { selectEventDays(button.dataset.eventDays); setCustomRangeOpen(false); });
    }
    $('#events-range-custom').addEventListener('click', () => {
        setCustomRangeOpen(true);
        $('#events-from').focus();
    });
    $('#events-from').addEventListener('change', () => {
        setCustomRangeOpen(true);
        loadBrowserEvents();
    });
    $('#events-to').addEventListener('change', () => {
        setCustomRangeOpen(true);
        loadBrowserEvents();
    });
    $('#events-camera-type').addEventListener('change', () => loadBrowserEvents());
    $('#events-kind').addEventListener('change', () => renderBrowserEvents());
    $('#alerts-enabled').addEventListener('change', async (event) => {
        const toggle = event.currentTarget;
        toggle.disabled = true;
        try {
            renderAlertGroups(await window.hub.setCameraAlertsEnabled(toggle.checked));
        }
        catch (error) {
            toast(cleanError(error), { kind: 'error' });
            await refreshAlertGroups();
        }
    });
    $('#exit-focus').addEventListener('click', exitFocus);
    $('#focus-prev').addEventListener('click', () => step(-1));
    $('#focus-next').addEventListener('click', () => step(1));
    $('#sidebar-hide').addEventListener('click', () => setSidebarHidden(true));
    $('#sidebar-show').addEventListener('click', () => setSidebarHidden(false));
    $('#fullscreen-btn').addEventListener('click', () => (focused ? setImmersive(true) : window.hub.toggleFullScreen()));
    $('#app-menu').addEventListener('click', (e) => {
        const r = e.currentTarget.getBoundingClientRect();
        window.hub.popupAppMenu({ x: Math.round(r.left), y: Math.round(r.bottom + 4) });
    });
    for (const b of $('#layout-seg').querySelectorAll('[data-cols]'))
        b.addEventListener('click', () => setLayout(b.dataset.cols));
    searchInput.addEventListener('input', () => {
        query = searchInput.value;
        applySearch();
    });
    searchInput.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            e.stopPropagation();
            if (searchInput.value) {
                searchInput.value = '';
                query = '';
                applySearch();
            }
            else
                searchInput.blur();
        }
        if (e.key === 'Enter') {
            const first = visibleTiles()[0];
            if (first)
                focus(first);
        }
    });
    document.addEventListener('keydown', (e) => {
        if (document.querySelector('dialog[open]'))
            return;
        const typing = /^(INPUT|SELECT|TEXTAREA)$/.test(document.activeElement?.tagName || '');
        const mod = env.isMac ? e.metaKey : e.ctrlKey;
        if (!env.isMac && mod && !e.altKey) {
            const digit = /^Digit(\d)$/.exec(e.code)?.[1];
            if (e.code === 'KeyN' && !e.shiftKey)
                return e.preventDefault(), runCommand('add');
            if (e.code === 'Comma' && !e.shiftKey)
                return e.preventDefault(), runCommand('settings');
            if (e.code === 'KeyF' && !e.shiftKey)
                return e.preventDefault(), runCommand('find');
            if (e.code === 'KeyF' && e.shiftKey)
                return e.preventDefault(), runCommand('view:favorites');
            if (e.code === 'KeyB')
                return e.preventDefault(), runCommand('sidebar');
            if (e.code === 'KeyR' && e.shiftKey)
                return e.preventDefault(), runCommand('reconnect-all');
            if (e.code === 'KeyP' && e.shiftKey)
                return e.preventDefault(), runCommand('play-all');
            if (digit && e.shiftKey)
                return e.preventDefault(), runCommand('layout', digit === '0' ? 'auto' : Math.min(Number(digit), 4));
            if (digit === '0')
                return e.preventDefault(), runCommand('view:all');
            if (digit)
                return e.preventDefault(), runCommand('view:device', Number(digit) - 1);
        }
        if (!env.isMac && e.key === 'F11')
            return e.preventDefault(), window.hub.toggleFullScreen();
        if (typing)
            return;
        if (e.key === 'Escape') {
            if (window.CameraSettings.isOpen())
                window.CameraSettings.close();
            else if (immersive)
                setImmersive(false);
            else if (focused)
                exitFocus();
            else if (query) {
                searchInput.value = '';
                query = '';
                applySearch();
            }
            return;
        }
        if (e.key === '/' && !mod) {
            e.preventDefault();
            runCommand('find');
            return;
        }
        if (focused && (e.key === 'ArrowRight' || e.key === 'ArrowLeft')) {
            e.preventDefault();
            step(e.key === 'ArrowRight' ? 1 : -1);
            return;
        }
        if (!focused && document.activeElement?.classList.contains('tile') && /^Arrow/.test(e.key)) {
            const vis = visibleTiles();
            const i = vis.findIndex((t) => t.el === document.activeElement);
            const cols = Number(getComputedStyle(grid).getPropertyValue('--cols')) || 1;
            const delta = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: cols, ArrowUp: -cols }[e.key];
            const next = vis[i + delta];
            if (next) {
                e.preventDefault();
                next.el.focus();
            }
        }
    });
    window.hub.onMenuCommand?.((cmd, arg) => runCommand(cmd, arg));
    window.hub.onWindowState?.((s) => {
        document.body.classList.toggle('is-fullscreen', !!s.fullscreen);
        document.body.classList.toggle('window-inactive', s.focused === false);
        if ('fullscreen' in s) {
            if (!s.fullscreen && immersive) {
                enteredFullScreen = false;
                setImmersive(false);
            }
            const btn = $('#fullscreen-btn');
            btn.replaceChildren(window.Icon(s.fullscreen ? 'collapse' : 'fullscreen'));
            btn.title = s.fullscreen ? 'Exit full screen' : 'Full screen';
        }
    });
    window.hub.onAccent?.((hex) => applyAccent(hex));
    function renderUpdate(st) {
        const card = $('#update-card');
        if (!st || !['downloading', 'verifying', 'ready'].includes(st.status)) {
            card.classList.add('hidden');
            return;
        }
        card.classList.remove('hidden');
        const ready = st.status === 'ready';
        card.classList.toggle('ready', ready);
        $('#update-title').textContent = ready ? `Version ${st.version} is ready` : `Downloading ${st.version}…`;
        $('#update-sub').textContent = ready
            ? 'Restart now, or it installs next time you quit.'
            : st.status === 'verifying'
                ? 'Checking the download…'
                : `${Math.round((st.progress || 0) * 100)}%`;
        $('#update-bar').classList.toggle('hidden', ready);
        $('#update-bar-fill').style.width = `${Math.round((st.progress || 0) * 100)}%`;
        $('#update-install').classList.toggle('hidden', !ready);
    }
    let lastUpdateStatus = null;
    window.hub.onUpdateState?.((st) => {
        if (st.status === 'ready' && lastUpdateStatus !== 'ready')
            toast(`Camera Hub ${st.version} is ready to install`, { icon: 'sparkle', timeout: 5000 });
        lastUpdateStatus = st.status;
        renderUpdate(st);
    });
    window.hub.updateState?.().then(renderUpdate).catch(() => { });
    $('#update-install').addEventListener('click', () => window.hub.installUpdate());
    const checkBtn = $('#check-updates');
    let checkReset = null;
    function setCheckLabel(text, state) {
        clearTimeout(checkReset);
        checkBtn.textContent = text;
        checkBtn.dataset.state = state || '';
        if (state === 'current' || state === 'error' || state === 'unavailable') {
            checkReset = setTimeout(() => setCheckLabel('Check for Updates'), 5000);
        }
    }
    checkBtn.addEventListener('click', async () => {
        if (checkBtn.disabled)
            return;
        checkBtn.disabled = true;
        setCheckLabel('Checking…', 'busy');
        try {
            const st = await window.hub.checkForUpdates({ inline: true });
            if (st?.status === 'current')
                setCheckLabel('Up to date', 'current');
            else if (st?.status === 'ready')
                setCheckLabel('Update ready', 'ready');
            else if (st?.status === 'downloading' || st?.status === 'verifying')
                setCheckLabel('Downloading…', 'busy');
            else if (st?.status === 'unavailable') {
                setCheckLabel('Not available', 'unavailable');
                toast('This copy of Camera Hub can’t update itself (development builds never do).', { icon: 'info' });
            }
            else if (st?.status === 'error') {
                setCheckLabel('Couldn’t check', 'error');
                toast(st.message || 'Couldn’t check for updates.', { kind: 'error' });
            }
            else
                setCheckLabel('Check for Updates');
        }
        catch (err) {
            setCheckLabel('Couldn’t check', 'error');
            toast(cleanError(err), { kind: 'error' });
        }
        finally {
            checkBtn.disabled = false;
        }
    });
    window.hub.onUpdateState?.((st) => {
        if (st.status === 'ready')
            setCheckLabel('Update ready', 'ready');
    });
    function applyAccent(hex) {
        if (!/^#?[0-9a-f]{6}/i.test(hex || ''))
            return;
        const h = hex.replace('#', '').slice(0, 6);
        const root = document.documentElement.style;
        root.setProperty('--accent', `#${h}`);
        const [r, g, b] = [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16));
        root.setProperty('--accent-rgb', `${r}, ${g}, ${b}`);
        const part = (v) => ((v = (v * 0.86) / 255) <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
        const light = 0.2126 * part(r) + 0.7152 * part(g) + 0.0722 * part(b);
        root.setProperty('--on-accent', light > 0.3 ? '#0b0b0f' : '#ffffff');
    }
    window.hub.onDevicesChanged(() => refresh());
    async function loadPower(tile) {
        try {
            const p = await window.hub.cameraPower(tile.deviceId, tile.channel);
            if (tiles.includes(tile))
                tile.setPower(p);
        }
        catch {
        }
    }
    window.hub.onEufyProperty((c) => {
        if (c.target !== 'device' || !/^(battery|chargingStatus)$/.test(c.name))
            return;
        for (const t of tiles)
            if (t.eufySerial === c.serial)
                loadPower(t);
    });
    window.hub.onDeviceStatus((id, status) => {
        if (status?.state !== 'connected')
            return;
        for (const t of tiles)
            if (t.deviceId === id && t.eufySerial)
                loadPower(t);
    });
    setInterval(() => {
        for (const t of tiles)
            if (t.eufySerial || t.powerBadge && !t.powerBadge.classList.contains('hidden'))
                loadPower(t);
    }, 10 * 60 * 1000);
    let pushedReload = null;
    window.hub.onEventPushed?.(({ event }) => {
        if (filter !== 'events' || !eventRangeInitialized)
            return;
        const toInput = $('#events-to');
        const to = new Date(toInput.value).getTime();
        if (!Number.isFinite(to) || Date.now() - to > 15 * 60 * 1000 || Number(event?.start) < to - 15 * 60 * 1000)
            return;
        clearTimeout(pushedReload);
        pushedReload = setTimeout(() => {
            toInput.value = inputDateTime(new Date());
            loadBrowserEvents();
        }, 1500);
    });
    window.hub.onAlertOpen?.(({ deviceId, channel, event }) => {
        const device = devices.find((item) => item.id === deviceId);
        if (!device)
            return;
        playBrowserEvent({ ...event, deviceId, channel, deviceType: device.type });
    });
    window.hub.onCameraRenamed(({ deviceId, channel, name }) => {
        const d = devices.find((x) => x.id === deviceId);
        if (!d)
            return;
        d.channelNames = { ...(d.channelNames || {}), [channel]: name };
        if (d.type === 'eufy' && d.cameras?.[channel - 1])
            d.cameras[channel - 1].name = name;
        const tile = tiles.find((t) => t.deviceId === deviceId && t.channel === channel);
        if (tile) {
            tile.labelEl.textContent = name;
            tile.el.setAttribute('aria-label', name);
        }
        window.CameraSettings.setTitle?.(deviceId, channel, name);
        if (focused === tile)
            updateTitle();
    });
    window.hub.onDeviceStatus((id, status) => {
        const d = devices.find((x) => x.id === id);
        if (!d)
            return;
        const wasConnected = d.status?.state === 'connected';
        d.status = status;
        renderSidebar();
        if (!wasConnected && status.state === 'connected') {
            for (const t of tiles)
                if (t.deviceId === id && t.stopped && !t.autoIdle && t.retryBtn.textContent === 'Retry')
                    t.start();
        }
    });
    function gridSignature() {
        return JSON.stringify([devices.map((d) => [d.id, d.type, d.name, d.channelCount, d.channelNames, d.hasLocal, d.hasRemote, d.preferredMode, (d.cameras || []).map((c) => [c.serial ?? c.id, c.name, !!c.battery])]), [...hiddenCameras]]);
    }
    let builtSignature = null;
    async function refresh() {
        const previous = new Map(devices.map((d) => [d.id, d._mode]));
        devices = sortDevices(await window.hub.listDevices());
        followMovedCameras(devices);
        for (const d of devices)
            if (previous.has(d.id))
                d._mode = previous.get(d.id);
        if (!['all', 'favorites', 'hidden', 'events', 'alerts'].includes(filter) && !devices.some((d) => d.id === filter))
            filter = 'all';
        renderSidebar();
        const sig = `${filter}|${gridSignature()}`;
        if (sig === builtSignature && tiles.length)
            return updateTitle();
        builtSignature = sig;
        renderGrid();
    }
    let reresolving = false;
    async function reresolveLorexModes() {
        if (reresolving)
            return;
        reresolving = true;
        try {
            for (const d of devices) {
                if (d.type !== 'lorex' || d.preferredMode !== 'auto')
                    continue;
                let mode;
                try {
                    mode = await window.hub.lorexResolveMode(d.id);
                }
                catch {
                    continue;
                }
                if (!mode || mode === d._mode)
                    continue;
                d._mode = mode;
                for (const t of tiles) {
                    if (t.deviceId === d.id && !t.stopped) {
                        t.setMode(mode);
                        t.attempts = 0;
                        t.start();
                    }
                }
            }
        }
        finally {
            reresolving = false;
        }
    }
    window.hub.onNetworkChanged?.(async () => {
        const isLorex = (t) => devices.find((x) => x.id === t.deviceId)?.type === 'lorex';
        for (const t of tiles)
            if (!isLorex(t))
                t.networkChanged();
        await reresolveLorexModes();
        for (const t of tiles) {
            const d = devices.find((x) => x.id === t.deviceId);
            if (d?.type === 'lorex' && !t.stopped) {
                t.attempts = 0;
                t.start();
            }
        }
    });
    window.hub.onLorexLoginRetry?.((id) => {
        for (const t of tiles) {
            if (t.deviceId === id && t.stopped && !t.autoIdle) {
                t.attempts = 0;
                t.start();
            }
        }
        toast('The recorder unlocked its login — reconnecting', { icon: 'retry' });
    });
    window.addEventListener('online', () => {
        reresolveLorexModes();
        for (const t of tiles)
            t.retryNow();
    });
    window.addEventListener('offline', reresolveLorexModes);
    setInterval(reresolveLorexModes, 20000);
    window.addEventListener('resize', () => {
        paintSeg($('#layout-seg'));
        paintSeg($('#conn-switch'));
    });
    function applyLanguage({ choice = 'system', locale } = {}) {
        window.i18n?.setLocale(locale, choice !== 'system');
        clockFmt = newClock();
        $('#language-select').value = choice;
        paintSeg($('#appearance-seg'));
    }
    function paintAppearance(mode = 'system') {
        for (const b of document.querySelectorAll('#appearance-seg .seg-btn')) {
            b.classList.toggle('on', b.dataset.appearance === mode);
            b.setAttribute('aria-checked', String(b.dataset.appearance === mode));
        }
        paintSeg($('#appearance-seg'));
    }
    function openAppSettings() {
        const dlg = $('#settings-dialog');
        if (dlg.open || document.querySelector('dialog[open]'))
            return;
        dlg.showModal();
        paintSeg($('#appearance-seg'));
    }
    $('#open-settings').addEventListener('click', openAppSettings);
    $('#settings-dialog').addEventListener('click', (e) => { if (e.target === e.currentTarget)
        e.currentTarget.close(); });
    $('#appearance-seg').addEventListener('click', (e) => {
        const mode = e.target.closest('.seg-btn')?.dataset.appearance;
        if (mode)
            window.hub.setAppearance(mode);
    });
    $('#language-select').addEventListener('change', (e) => window.hub.setLanguage(e.target.value));
    window.hub.onAppearance?.(paintAppearance);
    window.hub.onLanguage?.((state) => {
        applyLanguage(state);
        refresh();
    });
    (async function init() {
        try {
            Object.assign(env, await window.hub.env());
        }
        catch {
        }
        applyLanguage({ choice: env.language, locale: env.locale });
        paintAppearance(env.appearance);
        env.isMac = env.platform === 'darwin';
        document.body.classList.add(`platform-${env.platform}`);
        document.body.classList.add(`material-${env.material || 'none'}`);
        if (env.reducedTransparency)
            document.body.classList.add('reduce-transparency');
        if (env.demo) {
            document.body.classList.add('demo');
            window.__camhub = { openDialog, startTileRename, setAutoplay, devices: () => devices, tiles: () => tiles };
        }
        applyAccent(env.accent);
        if (env.version)
            $('#version-text').textContent = `Camera Hub ${env.version}`;
        $('#open-settings').title = env.isMac ? 'Settings (⌘,)' : 'Settings (Ctrl+,)';
        $('#search-kbd').textContent = env.isMac ? '⌘F' : 'Ctrl F';
        if (!env.isMac)
            for (const el of [$('#add-device'), $('#add-device-inline')])
                el.title = 'Add Camera (Ctrl+N)';
        refreshRemoteSection();
        if (prefs.get('sidebarHidden', false))
            document.body.classList.add('sidebar-hidden');
        $('#autoplay-switch').checked = autoplay;
        $('#autoplay-pref').checked = autoplay;
        if (env.fullscreen)
            document.body.classList.add('is-fullscreen');
        window.Icon.hydrate();
        layout();
        await refresh();
        requestAnimationFrame(() => document.body.classList.add('ready'));
    })();
    const downloadRows = new Map();
    let downloadsHost = null;
    function downloadsCard() {
        if (!downloadsHost) {
            downloadsHost = document.createElement('div');
            downloadsHost.className = 'downloads';
            document.body.append(downloadsHost);
        }
        return downloadsHost;
    }
    function closeDownload(id) {
        const row = downloadRows.get(id);
        if (!row)
            return;
        downloadRows.delete(id);
        row.el.classList.add('leaving');
        setTimeout(() => row.el.remove(), 250);
    }
    function fmtTime(sec) {
        const s = Math.max(0, Math.round(sec));
        return s >= 60 ? `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}` : `0:${String(s).padStart(2, '0')}`;
    }
    window.hubDownloads = {
        fail(err) {
            const msg = String(err?.message || err || '').replace(/^Error invoking remote method '[^']+': (Error: )?/, '');
            if (msg)
                showDownload(`err${Date.now()}`, { state: 'error', name: 'Recording', message: msg });
        },
    };
    function showDownload(id, st) {
        let row = downloadRows.get(id);
        if (!row) {
            const el = document.createElement('div');
            el.className = 'download-row';
            const icon = window.Icon('download');
            const text = document.createElement('div');
            text.className = 'download-text';
            const name = document.createElement('div');
            name.className = 'download-name';
            const status = document.createElement('div');
            status.className = 'download-status';
            const track = document.createElement('div');
            track.className = 'download-track';
            const bar = document.createElement('div');
            bar.className = 'download-bar';
            track.append(bar);
            text.append(name, track, status);
            const action = document.createElement('button');
            action.type = 'button';
            action.className = 'btn glass small';
            el.append(icon, text, action);
            downloadsCard().append(el);
            row = { el, name, bar, status, action };
            downloadRows.set(id, row);
        }
        row.name.textContent = st.name || 'Recording';
        row.el.dataset.state = st.state;
        const setAction = (label, fn) => {
            row.action.textContent = label;
            row.action.onclick = (e) => (e.stopPropagation(), fn());
        };
        if (st.state === 'starting' || st.state === 'saving') {
            row.bar.style.width = `${Math.round((st.fraction || 0) * 100)}%`;
            row.status.textContent = st.state === 'starting' ? 'Connecting to the camera…' : `Saving… ${fmtTime(st.seconds || 0)} of ${fmtTime(st.total || 0)}`;
            setAction('Cancel', () => window.hub.cancelDownload(id));
        }
        else if (st.state === 'done') {
            row.bar.style.width = '100%';
            row.status.textContent = 'Saved';
            setAction(env.isMac ? 'Show in Finder' : 'Show in Folder', () => {
                window.hub.revealDownload(st.file);
                closeDownload(id);
            });
            setTimeout(() => closeDownload(id), 60000);
        }
        else {
            row.status.textContent = st.state === 'cancelled' ? 'Cancelled' : st.message || 'Couldn’t save the recording.';
            setAction('Close', () => closeDownload(id));
            if (st.state === 'cancelled')
                setTimeout(() => closeDownload(id), 4000);
        }
    }
    window.hub.onDownloadProgress?.(showDownload);
})();
