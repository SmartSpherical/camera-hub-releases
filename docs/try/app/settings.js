(function () {
    const panel = document.querySelector('#settings-panel');
    const body = panel.querySelector('.settings-body');
    const titleEl = panel.querySelector('.settings-title');
    const subEl = panel.querySelector('.settings-sub');
    let current = null;
    let openToken = 0;
    panel.querySelector('.settings-close').addEventListener('click', () => close());
    window.hub.onEufyProperty((c) => {
        if (!current)
            return;
        const serialMatches = c.target === 'station' ? c.serial === current.stationSerial : c.serial === current.serial;
        if (!serialMatches)
            return;
        if (c.name === 'picture' && c.target === 'device' && c.value) {
            const img = body.querySelector('.settings-picture');
            if (img)
                img.src = c.value;
        }
        current.controls.get(`${c.target}:${c.name}`)?.update(c.value);
    });
    const clean = (err) => String(err?.message || err).replace(/^Error invoking remote method '[^']+': (Error: )?/, '');
    const humanize = (name) => name
        .replace(/^hidden-/, '')
        .replace(/([a-z])([A-Z])/g, '$1 $2')
        .replace(/^./, (c) => c.toUpperCase());
    const ABOUT = new Set(['name', 'model', 'serialNumber', 'hardwareVersion', 'softwareVersion', 'type', 'stationSerialNumber', 'lanIpAddress', 'macAddress']);
    const CATEGORIES = [
        ['Detection', /motion|person|pet|vehicle|detect|sensitiv|radar|loiter|delivery|package|stranger|crying|sound(?!s)|face/i],
        ['Video', /video|night|watermark|hdr|quality|resolution|flip|rotat|mirror|image|stream|codec|distortion|zoom/i],
        ['Lights & siren', /light|led|spotlight|flood|lamp|siren/i],
        ['Audio', /audio|micro|speaker|volume|ringtone|chime|voice|mute/i],
        ['Notifications', /notif|push|alert/i],
        ['Recording', /record|clip|retrigger|storage|cooldown|continuous/i],
        ['Power', /power|battery|charg|working ?mode|energy|sleep/i],
    ];
    const SECTION_ORDER = ['Security mode', 'Status', 'Detection', 'Video', 'Lights & siren', 'Audio', 'Notifications', 'Recording', 'Power', 'Other settings', 'About', 'Base station', 'Recorder'];
    function categorize(p) {
        if (ABOUT.has(p.name))
            return 'About';
        if (!p.writeable)
            return 'Status';
        for (const [cat, re] of CATEGORIES)
            if (re.test(p.name) || re.test(p.label))
                return cat;
        return 'Other settings';
    }
    function format(p, value) {
        if (value === undefined || value === null || value === '')
            return '—';
        if (p.type === 'boolean')
            return value ? 'On' : 'Off';
        if (p.states && String(value) in p.states)
            return p.states[value];
        return `${value}${p.unit ? ` ${p.unit}` : ''}`;
    }
    function el(tag, cls, text) {
        const e = document.createElement(tag);
        if (cls)
            e.className = cls;
        if (text !== undefined)
            e.textContent = text;
        return e;
    }
    function row(p, target) {
        const r = el('div', `setting-row type-${p.writeable ? p.type || 'text' : 'readonly'}${p.type === 'number' && p.min != null && p.max != null && !p.states && p.writeable ? ' is-range' : ''}`);
        const label = el('div', 'setting-label', p.label || humanize(p.name));
        if (p.description)
            label.title = p.description;
        const valueBox = el('div', 'setting-value');
        const err = el('div', 'setting-error hidden');
        r.append(label, valueBox, err);
        let value = p.value;
        let control;
        let update;
        const commit = async (next, revert) => {
            err.classList.add('hidden');
            r.classList.add('busy');
            try {
                await window.hub.cameraSet(current.deviceId, current.channel, target, p.name, next);
                value = next;
            }
            catch (e) {
                err.textContent = clean(e);
                err.classList.remove('hidden');
                revert();
            }
            finally {
                r.classList.remove('busy');
            }
        };
        if (!p.writeable) {
            const text = el('span', 'setting-readonly', format(p, value));
            valueBox.append(text);
            update = (v) => {
                value = v;
                text.textContent = format(p, v);
            };
        }
        else if (p.type === 'boolean') {
            control = el('input', 'switch');
            control.type = 'checkbox';
            control.checked = !!value;
            control.setAttribute('aria-label', label.textContent);
            control.addEventListener('change', () => commit(control.checked, () => (control.checked = !!value)));
            valueBox.append(control);
            update = (v) => {
                value = v;
                control.checked = !!v;
            };
        }
        else if (p.type === 'number' && p.states) {
            control = el('select');
            for (const [k, v] of Object.entries(p.states)) {
                const o = el('option', null, v);
                o.value = k;
                control.append(o);
            }
            control.value = String(value);
            control.setAttribute('aria-label', label.textContent);
            control.addEventListener('change', () => commit(Number(control.value), () => (control.value = String(value))));
            valueBox.append(control);
            update = (v) => {
                value = v;
                control.value = String(v);
            };
        }
        else if (p.type === 'number' && p.min != null && p.max != null) {
            control = el('input');
            control.type = 'range';
            control.min = p.min;
            control.max = p.max;
            control.step = p.steps || 1;
            control.value = value;
            control.setAttribute('aria-label', label.textContent);
            const out = el('span', 'range-value', format(p, value));
            const fill = () => control.style.setProperty('--pct', `${((Number(control.value) - p.min) / (p.max - p.min || 1)) * 100}%`);
            fill();
            control.addEventListener('input', () => {
                out.textContent = format(p, Number(control.value));
                fill();
            });
            control.addEventListener('change', () => commit(Number(control.value), () => {
                control.value = value;
                out.textContent = format(p, value);
                fill();
            }));
            valueBox.append(control, out);
            update = (v) => {
                value = v;
                control.value = v;
                out.textContent = format(p, v);
                fill();
            };
        }
        else {
            control = el('input');
            control.type = p.type === 'number' ? 'number' : 'text';
            if (p.maxLength)
                control.maxLength = p.maxLength;
            control.value = value;
            control.setAttribute('aria-label', label.textContent);
            const save = () => {
                const next = p.type === 'number' ? Number(control.value) : control.value;
                if (next !== value)
                    commit(next, () => (control.value = value));
            };
            control.addEventListener('change', save);
            control.addEventListener('keydown', (e) => e.key === 'Enter' && control.blur());
            valueBox.append(control);
            update = (v) => {
                value = v;
                if (document.activeElement !== control)
                    control.value = v;
            };
        }
        current.controls.set(`${target}:${p.name}`, { update });
        return r;
    }
    const SECTION_ICONS = {
        Controls: 'target', 'Security mode': 'lock', Status: 'signal', Detection: 'person', Video: 'video',
        'Lights & siren': 'bulb', Audio: 'siren', Notifications: 'info', Recording: 'history', Power: 'battery',
        'Other settings': 'gear', About: 'info', 'Base station': 'house', Recorder: 'recorder',
    };
    function section(title, open) {
        const d = el('details', 'settings-section');
        d.open = open;
        const summary = el('summary');
        summary.append(window.Icon(SECTION_ICONS[title] || 'gear', { className: 'section-icon' }), el('span', 'section-title', title), window.Icon('chevron.down', { className: 'section-chevron' }));
        const group = el('div', 'group');
        d.append(summary, group);
        body.append(d);
        return group;
    }
    function actionButton(label, action, arg, opts = {}) {
        const b = el('button', `btn small ${opts.className || ''}`.trim());
        b.type = 'button';
        if (opts.icon)
            b.append(window.Icon(opts.icon));
        if (label)
            b.append(document.createTextNode(label));
        if (opts.title) {
            b.title = opts.title;
            b.setAttribute('aria-label', opts.title);
        }
        b.addEventListener('click', async () => {
            if (opts.confirm) {
                const ok = await window.ui.confirm({
                    message: opts.confirm,
                    detail: opts.detail,
                    confirmLabel: opts.confirmLabel || label || 'OK',
                    destructive: !!opts.destructive,
                });
                if (!ok)
                    return;
            }
            b.disabled = true;
            b.classList.add('busy');
            try {
                await window.hub.cameraAction(current.deviceId, current.channel, action, arg);
                if (opts.done)
                    window.ui.toast(opts.done, { kind: 'success' });
            }
            catch (e) {
                window.ui.toast(clean(e), { kind: 'error' });
            }
            finally {
                b.disabled = false;
                b.classList.remove('busy');
            }
        });
        return b;
    }
    function toggleControl(name, action, initial) {
        const b = el('button', 'btn small toggle', '');
        b.type = 'button';
        let on = initial === true;
        const paint = () => {
            b.replaceChildren(window.Icon('bulb'), document.createTextNode(`${name} ${on ? 'On' : 'Off'}`));
            b.classList.toggle('on', on);
            b.setAttribute('aria-pressed', String(on));
        };
        paint();
        b.addEventListener('click', async () => {
            const next = !on;
            b.disabled = true;
            try {
                await window.hub.cameraAction(current.deviceId, current.channel, action, next ? 'on' : 'off');
                on = next;
                paint();
            }
            catch (e) {
                window.ui.toast(clean(e), { kind: 'error' });
            }
            finally {
                b.disabled = false;
            }
        });
        return b;
    }
    function renderActions(d) {
        const a = d.actions;
        if (!Object.values(a).some(Boolean))
            return;
        const s = section('Controls', true);
        s.classList.add('actions', 'controls-panel');
        if (a.panTilt) {
            const wrap = el('div', 'ptz-wrap');
            const pad = el('div', 'ptz');
            pad.setAttribute('role', 'group');
            pad.setAttribute('aria-label', 'Pan and tilt');
            pad.setAttribute('aria-describedby', 'ptz-hint');
            const titles = { up: 'Tilt up', down: 'Tilt down', left: 'Pan left', right: 'Pan right', rotate: 'Rotate 360°' };
            const icons = { up: 'chevron.up', down: 'chevron.down', left: 'chevron.left', right: 'chevron.right', rotate: 'rotate' };
            for (const dir of ['up', 'left', 'right', 'down']) {
                pad.append(actionButton('', 'pan', dir, { title: titles[dir], icon: icons[dir], className: `ptz-btn ptz-${dir}` }));
            }
            if (a.rotate !== false)
                pad.append(actionButton('', 'pan', 'rotate', { title: titles.rotate, icon: icons.rotate, className: 'ptz-btn ptz-center' }));
            else
                pad.append(el('span', 'ptz-center ptz-dot'));
            wrap.append(pad);
            const hint = el('span', 'visually-hidden', 'Tap an arrow to move the camera in that direction.');
            hint.id = 'ptz-hint';
            wrap.append(hint);
            if (a.presets) {
                const presets = el('div', 'ptz-presets');
                presets.append(el('div', 'preset-title', 'Presets'));
                const grid = el('div', 'preset-grid');
                for (let i = 0; i < 4; i++) {
                    grid.append(actionButton(String(i + 1).padStart(2, '0'), 'preset', i, { title: `Go to saved position ${i + 1}`, className: 'preset-button' }));
                }
                presets.append(grid);
                wrap.append(presets);
            }
            s.append(wrap);
        }
        else if (a.presets) {
            const presets = el('div', 'action-row preset-row');
            for (let i = 0; i < 4; i++)
                presets.append(actionButton(`Preset ${i + 1}`, 'preset', i, { className: 'preset-button' }));
            s.append(el('div', 'action-label', 'Go to saved position'), presets);
        }
        if (a.light || a.siren) {
            if (s.children.length)
                s.append(el('div', 'control-divider'));
            const det = el('div', 'action-row');
            if (a.light)
                det.append(toggleControl('Spotlight', 'light', d.deterrence?.light));
            if (a.siren) {
                det.append(actionButton('Sound Siren', 'sirenPulse', 10, { icon: 'siren', className: 'destructive', confirm: 'Sound this camera’s siren for 10 seconds?', detail: 'It will be loud for anyone near the camera.', confirmLabel: 'Sound Siren', destructive: true, done: 'Siren sounding for 10 seconds' }));
                det.append(actionButton('Siren Off', 'siren', 'off'));
            }
            const accessory = el('div', 'control-accessory');
            accessory.append(el('div', 'action-label', 'Lights & siren'), det);
            s.append(accessory);
        }
        const misc = el('div', 'action-row');
        if (a.calibrate)
            misc.append(actionButton('Recalibrate', 'calibrate', null, { icon: 'target', confirm: 'Recalibrate pan & tilt?', detail: 'The camera will move through its full range.', confirmLabel: 'Recalibrate' }));
        if (a.alarm) {
            misc.append(actionButton('Sound Siren', 'alarm', 10, { icon: 'siren', className: 'destructive', confirm: 'Sound this camera’s siren for 10 seconds?', confirmLabel: 'Sound Siren', destructive: true, done: 'Siren sounding for 10 seconds' }));
            misc.append(actionButton('Stop Siren', 'alarmStop', undefined, { done: 'Siren stopped' }));
        }
        if (a.stationAlarm) {
            misc.append(actionButton('Base Alarm', 'stationAlarm', 10, { icon: 'siren', className: 'destructive', confirm: 'Sound the base station alarm for 10 seconds?', confirmLabel: 'Sound Alarm', destructive: true, done: 'Base station alarm sounding for 10 seconds' }));
            misc.append(actionButton('Stop Alarm', 'stationAlarmStop', undefined, { done: 'Alarm stopped' }));
        }
        if (a.reboot) {
            const label = d.rebootLabel || (d.stationName ? 'Reboot Base Station' : 'Reboot Camera');
            misc.append(actionButton(label.replace(/\b\w/g, (c) => c.toUpperCase()), 'reboot', null, { icon: 'power', confirm: `${label}?`, detail: 'Cameras on it will be offline for a minute or two.', confirmLabel: 'Reboot', destructive: true, done: 'Rebooting…' }));
        }
        if (misc.children.length) {
            if (s.children.length)
                s.append(el('div', 'control-divider'));
            const other = el('div', 'control-accessory');
            other.append(el('div', 'action-label', 'More controls'), misc);
            s.append(other);
        }
    }
    const VITALS = new Set(['battery', 'chargingStatus', 'wifiRssi', 'wifiSignalLevel', 'softwareVersion']);
    const prop = (d, name) => d.device.find((p) => p.name === name);
    function wifiQuality(rssi) {
        if (rssi >= -55)
            return 'Excellent';
        if (rssi >= -67)
            return 'Good';
        if (rssi >= -75)
            return 'Fair';
        return 'Weak';
    }
    function vital(icon, value, caption, cls) {
        const v = el('div', `vital ${cls || ''}`.trim());
        const glyph = el('div', 'vital-icon');
        glyph.append(icon);
        const text = el('div', 'vital-text');
        text.append(el('div', 'vital-value', value), el('div', 'vital-caption', caption));
        v.append(glyph, text);
        v.title = `${caption}: ${value}`;
        return v;
    }
    function hero(d, deviceId, channel) {
        const card = el('div', 'cam-hero');
        const media = el('div', 'cam-hero-media');
        media.style.setProperty('--idle-h', String(window.idleHue?.(`${deviceId}:${channel}`) ?? 222));
        if (d.picture) {
            const img = el('img', 'settings-picture');
            img.alt = 'Latest snapshot from this camera';
            img.src = d.picture;
            img.onerror = () => img.remove();
            media.append(img);
        }
        else {
            media.classList.add('empty');
            media.append(window.Icon('video', { className: 'cam-hero-glyph' }));
        }
        card.append(media);
        const vitals = el('div', 'vitals');
        const battery = prop(d, 'battery');
        if (battery && Number.isFinite(Number(battery.value))) {
            const level = Math.round(Number(battery.value));
            const status = Number(prop(d, 'chargingStatus')?.value);
            const charging = status === 1 || status === 4;
            const caption = status === 1 ? 'Charging' : status === 4 ? 'Solar charging' : status === 3 ? 'Plugged in' : 'Battery';
            const cls = `battery${charging ? ' charging' : ''}${level <= 20 && !charging ? ' low' : ''}`;
            vitals.append(vital(window.batteryGlyph(level, charging), `${level}%`, caption, cls));
        }
        const rssi = Number(prop(d, 'wifiRssi')?.value);
        if (Number.isFinite(rssi) && rssi < 0) {
            vitals.append(vital(window.Icon('wifi'), wifiQuality(rssi), 'Wi-Fi', 'wifi'));
            vitals.lastChild.title = `Wi-Fi: ${wifiQuality(rssi)} (${rssi} dBm)`;
        }
        const firmware = prop(d, 'softwareVersion')?.value;
        if (firmware)
            vitals.append(vital(window.Icon('info'), String(firmware), 'Firmware', 'firmware'));
        if (vitals.children.length)
            card.append(vitals);
        return card;
    }
    async function open({ deviceId, channel, title }) {
        const token = ++openToken;
        current = { deviceId, channel, serial: null, stationSerial: null, controls: new Map() };
        titleEl.textContent = title;
        subEl.textContent = '';
        const loading = el('div', 'settings-loading');
        loading.append(el('div', 'spinner'), el('span', null, 'Loading settings…'));
        body.replaceChildren(loading);
        panel.classList.remove('hidden');
        document.body.classList.add('settings-open');
        window.dispatchEvent(new Event('resize'));
        let d;
        try {
            d = await window.hub.cameraDetails(deviceId, channel);
        }
        catch (e) {
            if (token !== openToken)
                return;
            const msg = el('div', 'settings-loading error');
            msg.append(window.Icon('warning'), el('span', null, clean(e)));
            body.replaceChildren(msg);
            return;
        }
        if (token !== openToken)
            return;
        current.serial = d.serial;
        current.stationSerial = d.stationSerial;
        subEl.textContent = [d.model, d.stationName ? `on ${d.stationName}` : null].filter(Boolean).join(' · ');
        body.replaceChildren();
        body.append(hero(d, deviceId, channel));
        renderActions(d);
        const groups = new Map();
        const add = (name, node) => {
            if (!groups.has(name))
                groups.set(name, []);
            groups.get(name).push(node);
        };
        for (const p of d.station) {
            if (p.name === 'guardMode' || p.name === 'currentMode')
                add('Security mode', row(p, 'station'));
        }
        for (const p of d.device)
            if (!VITALS.has(p.name))
                add(categorize(p), row(p, 'device'));
        if (d.stationName || d.stationSection) {
            for (const p of d.station) {
                if (p.name !== 'guardMode' && p.name !== 'currentMode')
                    add(d.stationSection || 'Base station', row(p, 'station'));
            }
        }
        let opened = 0;
        for (const name of SECTION_ORDER) {
            const rows = groups.get(name);
            if (!rows?.length)
                continue;
            const s = section(name, opened < 2 || name === 'Security mode');
            opened++;
            s.append(...rows);
        }
        if (!groups.size && !body.querySelector('.settings-section'))
            body.append(el('div', 'settings-note', 'This camera doesn\'t report any settings.'));
    }
    function close() {
        openToken++;
        current = null;
        panel.classList.add('hidden');
        document.body.classList.remove('settings-open');
        window.dispatchEvent(new Event('resize'));
    }
    function setTitle(deviceId, channel, name) {
        if (current && current.deviceId === deviceId && current.channel === channel)
            titleEl.textContent = name;
    }
    window.CameraSettings = { open, close, setTitle, isOpen: () => !!current };
})();
