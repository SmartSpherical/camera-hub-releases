(function () {
    const listeners = {};
    const on = (name) => (cb) => { (listeners[name] ||= []).push(cb); };
    const emit = (name, ...args) => (listeners[name] || []).forEach((cb) => cb(...args));
    const wait = (ms) => new Promise((r) => setTimeout(r, ms));
    const params = new URLSearchParams(location.search);
    const isWindows = params.get('platform') ? params.get('platform') === 'windows' : /Windows/.test(navigator.userAgent);
    const clock = /^(\d\d):(\d\d)$/.exec(params.get('clock') || '');
    if (clock) {
        const Real = Date;
        const shift = new Real().setHours(Number(clock[1]), Number(clock[2]), 0, 0) - Real.now();
        window.Date = class extends Real {
            constructor(...a) { a.length ? super(...a) : super(Real.now() + shift); }
            static now() { return Real.now() + shift; }
        };
    }
    if (params.has('tall') || innerWidth < 1000)
        document.addEventListener('DOMContentLoaded', () => document.body.classList.add('sidebar-hidden'));
    const names = (...list) => Object.fromEntries(list.map((n, i) => [i + 1, n]));
    const cams = (prefix, ...list) => list.map((name, i) => ({ id: `${prefix}${i + 1}`, name, model: 'Demo camera', panTilt: true }));
    const cloud = (id, type, name, ...list) => ({ id, type, name, cameras: cams(id, ...list), channelCount: list.length, channelNames: names(...list) });
    const devices = [
        { id: 'house', type: 'demo', demoBrand: 'lorex', demoMode: 'local', name: 'House', model: 'Lorex NVR', hasLocal: true, hasRemote: true, channels: 3, channelCount: 3, channelNames: names('Front Door', 'Driveway', 'Backyard') },
        { id: 'garden', type: 'demo', demoBrand: 'eufy', name: 'Ground Floor', channels: 2, channelCount: 2, channelNames: names('Living Room', 'Side Gate') },
        cloud('upstairs', 'arenticloud', 'Upstairs', 'Nursery'),
        cloud('away', 'ycc365cloud', 'Away', 'Balcony', 'Cabin'),
    ];
    const SCENES = { 'house:1': 'front', 'house:2': 'driveway', 'house:3': 'backyard', 'garden:1': 'living', 'garden:2': 'gate', 'upstairs:1': 'nursery', 'away:1': 'balcony', 'away:2': 'cabin' };
    const find = (id) => devices.find((d) => d.id === id);
    const key = (id, ch) => `${id}:${ch}`;
    const views = new Map();
    const view = (camera) => views.get(camera) || views.set(camera, { x: 0, y: 0, tx: 0, ty: 0, light: false }).get(camera);
    const running = new Map();
    function play(streamKey, camera, quality, at) {
        const canvas = document.createElement('canvas');
        const hd = quality === 'main';
        canvas.width = hd ? 1600 : 960;
        canvas.height = hd ? 900 : 540;
        const ctx = canvas.getContext('2d');
        const v = view(camera);
        const started = performance.now();
        const offset = at ? 1.2 : (Date.now() / 1000) % 3600;
        let last = 0;
        let raf = 0;
        const frame = (now) => {
            raf = requestAnimationFrame(frame);
            if (now - last < 32)
                return;
            last = now;
            v.x += (v.tx - v.x) * 0.08;
            v.y += (v.ty - v.y) * 0.08;
            const z = 1 + Math.min(0.28, Math.hypot(v.tx, v.ty) * 0.9 + (v.moved ? 0.14 : 0));
            v.z = (v.z || 1) + (z - (v.z || 1)) * 0.08;
            ctx.save();
            const { width: w, height: h } = canvas;
            const room = (v.z - 1) / 2;
            ctx.translate(w / 2 - Math.max(-room, Math.min(room, v.x)) * w, h / 2 - Math.max(-room, Math.min(room, v.y)) * h);
            ctx.scale(v.z, v.z);
            ctx.translate(-w / 2, -h / 2);
            window.Scenes.draw(ctx, SCENES[camera], offset + (now - started) / 1000);
            ctx.restore();
            if (v.light) {
                const g = ctx.createRadialGradient(w / 2, h * 0.62, 0, w / 2, h * 0.62, w * 0.5);
                g.addColorStop(0, 'rgba(255,246,220,.42)');
                g.addColorStop(1, 'rgba(255,246,220,0)');
                ctx.fillStyle = g;
                ctx.fillRect(0, 0, w, h);
            }
        };
        frame(started + 40);
        return { canvas, stop: () => cancelAnimationFrame(raf) };
    }
    window.DemoFeed = {
        play,
        still(camera, t = 4.6, width = 320) {
            const canvas = document.createElement('canvas');
            canvas.width = width;
            canvas.height = Math.round((width * 9) / 16);
            window.Scenes.draw(canvas.getContext('2d'), SCENES[camera], t);
            return canvas.toDataURL('image/jpeg', 0.8);
        },
    };
    const P = 'Person detected', V = 'Vehicle detected', M = 'Motion detected';
    const DAYS = {
        'house:1': [P, [7, 12, 40], [8, 41, 25], [11, 20, 55], [14, 14, 80], [16, 38, 45], [18, 22, 35]],
        'house:2': [V, [6, 48, 45], [8, 6, 35], [12, 31, 60], [17, 5, 70], [18, 9, 30]],
        'house:3': [M, [7, 55, 30], [10, 18, 25], [15, 26, 90], [17, 44, 40]],
        'garden:1': [M, [9, 31, 20], [13, 2, 35], [16, 51, 25]],
        'garden:2': [M, [2, 14, 30], [5, 37, 45], [19, 58, 30], [22, 10, 20]],
        'upstairs:1': [M, [6, 20, 25], [13, 40, 30], [20, 15, 20]],
        'away:1': [M, [8, 27, 20], [17, 58, 25]],
        'away:2': [M, [4, 44, 30], [11, 52, 25], [16, 7, 40]],
    };
    function events(id, ch, from, to) {
        const camera = key(id, ch);
        const [label, ...times] = DAYS[camera];
        const out = [];
        const midnight = new Date();
        midnight.setHours(0, 0, 0, 0);
        for (let back = 0; back < 14; back++) {
            const day = new Date(midnight);
            day.setDate(day.getDate() - back);
            times.forEach(([h, m, seconds], i) => {
                const start = new Date(day).setHours(h, (m + back * 11) % 60, (i * 17 + back * 5) % 60, 0);
                out.push({ id: `${id}-${ch}-${back}-${i}`, start, end: start + seconds * 1000, label, hasHuman: label === P, playable: true, thumbnail: null, picture: { camera, t: 3 + (i % 3) } });
            });
        }
        return out.filter((e) => e.start >= from && e.start < Math.min(to, Date.now()));
    }
    const values = new Map();
    function details(id, ch) {
        const d = find(id);
        const kind = d.demoBrand || d.type;
        const get = (name, fallback) => values.get(`${id}:${ch}:${name}`) ?? fallback;
        const row = (name, label, type, value, more = {}) => ({ name, label, type, writeable: true, value: get(name, value), ...more });
        const actions = { panTilt: kind !== 'lorex' || ch === 3, presets: false, rotate: false, calibrate: false, light: kind === 'lorex', siren: kind === 'lorex' || kind === 'eufy', reboot: false };
        return {
            serial: 'DEMO', stationSerial: null, model: 'Demo camera', stationName: d.name, picture: window.DemoFeed.still(key(id, ch), 4.6, 640), actions,
            deterrence: { light: view(key(id, ch)).light }, station: [],
            device: [
                row('name', 'Name', 'string', d.channelNames[ch], { maxLength: 40 }),
                row('motionDetection', 'Motion detection', 'boolean', true),
                row('motionSensitivity', 'Motion sensitivity', 'number', 4, { min: 1, max: 7 }),
                row('nightVision', 'Night vision', 'number', 2, { states: { 0: 'Off', 1: 'Black & white', 2: 'Color' } }),
                row('statusLed', 'Status light', 'boolean', true),
                ...(kind === 'eufy' ? [{ name: 'battery', label: 'Battery', type: 'number', writeable: false, unit: '%', value: ch === 1 ? 87 : 64 }] : []),
                { name: 'wifiRssi', label: 'Wi-Fi signal', type: 'number', writeable: false, unit: 'dBm', value: -52 },
                { name: 'model', label: 'Model', type: 'string', writeable: false, value: 'Demo camera' },
            ],
        };
    }
    const alerts = { enabled: true, off: new Set() };
    const alertState = () => ({
        enabled: alerts.enabled,
        notificationsSupported: true,
        groups: devices.map((d) => ({
            id: d.id, name: d.name, type: d.type, supported: true, reason: '',
            cameras: Object.entries(d.channelNames).map(([ch, name]) => ({ channel: Number(ch), name, enabled: !alerts.off.has(key(d.id, ch)) })),
        })),
    });
    const setAlert = (id, ch, enabled) => (enabled ? alerts.off.delete(key(id, ch)) : alerts.off.add(key(id, ch)));
    function popupMenu(items, at = {}) {
        return new Promise((resolve) => {
            const shade = document.createElement('div');
            shade.className = 'demo-shade';
            const box = document.createElement('div');
            box.className = 'demo-menu';
            box.setAttribute('role', 'menu');
            const close = (id) => { shade.remove(); removeEventListener('keydown', esc, true); resolve(id); };
            const esc = (e) => { if (e.key === 'Escape') {
                e.stopPropagation();
                close(null);
            } };
            const add = (list) => list.forEach((item) => {
                if (item.type === 'separator')
                    return box.append(document.createElement('hr'));
                if (item.submenu)
                    return add(item.submenu);
                const b = document.createElement('button');
                b.type = 'button';
                b.setAttribute('role', 'menuitem');
                b.disabled = item.enabled === false;
                b.textContent = item.label;
                if (item.checked)
                    b.className = 'on';
                b.onclick = () => close(item.id);
                box.append(b);
            });
            add(items);
            shade.onclick = (e) => e.target === shade && close(null);
            shade.oncontextmenu = (e) => { e.preventDefault(); close(null); };
            addEventListener('keydown', esc, true);
            shade.append(box);
            document.body.append(shade);
            const r = box.getBoundingClientRect();
            box.style.left = `${Math.max(8, Math.min(at.x ?? innerWidth / 2 - r.width / 2, innerWidth - r.width - 8))}px`;
            box.style.top = `${Math.max(8, Math.min(at.y ?? innerHeight / 2 - r.height / 2, innerHeight - r.height - 8))}px`;
            box.querySelector('button:not(:disabled)')?.focus();
        });
    }
    function ask({ message, detail, confirmLabel = 'OK', destructive }, cancel = true) {
        return new Promise((resolve) => {
            const shade = document.createElement('div');
            shade.className = 'demo-shade dim';
            const box = document.createElement('div');
            box.className = 'demo-ask';
            box.setAttribute('role', 'alertdialog');
            const h = Object.assign(document.createElement('h2'), { textContent: message || '' });
            const p = Object.assign(document.createElement('p'), { textContent: detail || '' });
            const row = document.createElement('div');
            const done = (v) => { shade.remove(); resolve(v); };
            if (cancel)
                row.append(Object.assign(document.createElement('button'), { type: 'button', textContent: 'Cancel', className: 'btn', onclick: () => done(false) }));
            const ok = Object.assign(document.createElement('button'), { type: 'button', textContent: confirmLabel, className: `btn ${destructive ? 'danger' : 'primary'}`, onclick: () => done(true) });
            row.append(ok);
            box.append(h, p, row);
            shade.append(box);
            document.body.append(shade);
            ok.focus();
        });
    }
    const NEEDS_APP = 'This is the browser demo. Adding your own cameras needs the Mac or Windows app.';
    const hub = {
        env: async () => ({
            platform: isWindows ? 'win32' : 'darwin', locale: params.get('lang') || 'en', language: params.get('lang') || 'en', appearance: 'system', version: '3.0.11', accent: null, material: 'none', demo: true, fullscreen: false,
        }),
        computer: async () => ({ cores: 8, memoryGB: 16, hardwareVideo: true, cpu: 0.2, struggling: false }),
        confirm: (o) => ask(o),
        alert: (o) => ask(o, false),
        popupMenu,
        popupAppMenu: async () => null,
        toggleFullScreen: async () => (document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen?.()),
        appearance: async () => 'system',
        setAppearance: async () => window.ui.toast('The app follows light or dark mode here. You can choose one in the installed app.'),
        setLanguage: async (choice) => emit('onLanguage', { choice, locale: choice === 'system' ? 'en' : choice }),
        updateState: async () => ({ state: 'idle' }),
        checkForUpdates: async () => ({ state: 'idle' }),
        listDevices: async () => structuredClone(devices),
        renameDevice: async (id, name) => { find(id).name = name; emit('onDevicesChanged'); return structuredClone(find(id)); },
        renameCamera: async (id, ch, name) => { find(id).channelNames[ch] = name; emit('onCameraRenamed', { deviceId: id, channel: Number(ch), name }); return name; },
        removeDevice: async (id) => { devices.splice(devices.indexOf(find(id)), 1); emit('onDevicesChanged'); },
        lorexResolveMode: async () => 'local',
        setDeviceMode: async (id) => structuredClone(find(id)),
        lorexRemoteAvailable: async () => true,
        lorexKey: async () => ({ configured: false, server: '', username: '', account: '', helperAvailable: true }),
        wifiNames: async () => ({ current: '', known: [] }),
        cameraEvents: async (id, ch, from, to) => ({ events: events(id, ch, from, to), summary: null, complete: true }),
        syncCameraEvents: async (id, ch, from, to) => ({ events: events(id, ch, from, to), summary: null, complete: true }),
        cameraRecordings: async (id, ch) => events(id, ch, 0, Infinity).reverse(),
        eventPicture: async (_id, _ch, p) => (p ? window.DemoFeed.still(p.camera, p.t) : null),
        cameraPower: async (id, ch) => (id === 'garden' ? { level: ch === 1 ? 87 : 64, state: ch === 1 ? 'battery' : 'charging' } : null),
        cameraDetails: async (id, ch) => details(id, Number(ch)),
        cameraSet: async (id, ch, _target, name, value) => { values.set(`${id}:${ch}:${name}`, value); return value; },
        cameraAction: async (id, ch, action, arg) => {
            await wait(160);
            const v = view(key(id, ch));
            if (action === 'light')
                v.light = arg === 'on';
            if (action === 'pan') {
                v.moved = true;
                const [dx, dy] = { left: [-1, 0], right: [1, 0], up: [0, -1], down: [0, 1] }[arg] || [0, 0];
                v.tx = Math.max(-0.14, Math.min(0.14, v.tx + dx * 0.05));
                v.ty = Math.max(-0.14, Math.min(0.14, v.ty + dy * 0.05));
            }
        },
        cameraAlertsState: async () => alertState(),
        setCameraAlertsEnabled: async (enabled) => { alerts.enabled = enabled; return alertState(); },
        setCameraAlert: async (id, ch, enabled) => { setAlert(id, ch, enabled); return alertState(); },
        setCameraGroupAlerts: async (id, enabled) => { Object.keys(find(id).channelNames).forEach((ch) => setAlert(id, ch, enabled)); return alertState(); },
        startStream: async (streamKey, id, ch, { quality, playback } = {}) => {
            await wait(playback ? 90 : 420 + Math.random() * 700);
            const tile = window.DemoTiles?.get(streamKey);
            if (!tile)
                return {};
            const feed = play(streamKey, key(id, ch), quality, playback ? tile.playbackAt : null);
            running.set(streamKey, feed.stop);
            tile.showFeed(feed.canvas);
            return {};
        },
        stopStream: async (streamKey) => { running.get(streamKey)?.(); running.delete(streamKey); },
        setStreamAudio: async () => true,
        sounds: async () => ({ defaults: ['Dog Barking', 'Doorbell', 'Police Siren'].map((name) => ({ id: name, name })), recents: [], hiddenDefaults: 0 }),
        talkPlayFile: async (id, ch, ref) => { if (!ref)
            throw new Error(NEEDS_APP); setTimeout(() => emit('onTalkEnded', id, ch), 4000); return ref; },
        talkStart: async () => { throw new Error('Talking through a camera needs the app and a real camera.'); },
        talkStop: async () => { },
        downloadRecording: async () => { throw new Error('Saving recordings needs the app and a real camera.'); },
    };
    window.hub = new Proxy(hub, {
        get: (target, name) => {
            if (name in target)
                return target[name];
            if (typeof name !== 'string')
                return undefined;
            if (/^on[A-Z]/.test(name))
                return (target[name] = on(name));
            if (/^(set|bluetooth|talkData|reveal|install|cancel)/.test(name) || /Cancel$/.test(name))
                return async () => null;
            return async () => { throw new Error(NEEDS_APP); };
        },
    });
})();
