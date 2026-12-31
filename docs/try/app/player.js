(function () {
    const registry = new Map();
    let generation = 0;
    const lastPictures = new Map();
    window.hub.onStreamData((key, chunk) => registry.get(key)?.onData(chunk));
    window.hub.onStreamPcm?.((key, chunk) => registry.get(key)?.speaker?.push(chunk));
    class MicCapture {
        async open() {
            this.stream = await navigator.mediaDevices.getUserMedia({
                audio: { channelCount: 1, echoCancellation: true, noiseSuppression: true, autoGainControl: true },
            });
            this.ctx = new AudioContext({ latencyHint: 'interactive' });
            return this.ctx.sampleRate;
        }
        run(onChunk) {
            const src = this.ctx.createMediaStreamSource(this.stream);
            this.node = this.ctx.createScriptProcessor(2048, 1, 1);
            this.node.onaudioprocess = (e) => {
                const f = e.inputBuffer.getChannelData(0);
                const pcm = new Int16Array(f.length);
                for (let i = 0; i < f.length; i++)
                    pcm[i] = Math.max(-1, Math.min(1, f[i])) * 0x7fff;
                onChunk(pcm.buffer);
            };
            src.connect(this.node);
            this.node.connect(this.ctx.destination);
        }
        stop() {
            if (this.node)
                this.node.onaudioprocess = null;
            try {
                this.node?.disconnect();
            }
            catch {
            }
            this.stream?.getTracks().forEach((t) => t.stop());
            this.ctx?.close().catch(() => { });
        }
    }
    class PcmSpeaker {
        constructor() {
            this.ctx = new AudioContext({ sampleRate: 16000, latencyHint: 'playback' });
            this.next = 0;
            this.rest = null;
        }
        push(chunk) {
            let bytes = chunk instanceof Uint8Array ? chunk : new Uint8Array(chunk);
            if (this.rest) {
                const joined = new Uint8Array(this.rest.length + bytes.length);
                joined.set(this.rest);
                joined.set(bytes, this.rest.length);
                bytes = joined;
                this.rest = null;
            }
            if (bytes.length % 2) {
                this.rest = bytes.slice(-1);
                bytes = bytes.subarray(0, bytes.length - 1);
            }
            const n = bytes.length / 2;
            if (!n)
                return;
            const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.length);
            const buf = this.ctx.createBuffer(1, n, 16000);
            const out = buf.getChannelData(0);
            for (let i = 0; i < n; i++)
                out[i] = view.getInt16(i * 2, true) / 32768;
            const now = this.ctx.currentTime;
            if (this.next < now + 0.05)
                this.next = now + 0.25;
            if (this.next > now + 1.2)
                return;
            const src = this.ctx.createBufferSource();
            src.buffer = buf;
            src.connect(this.ctx.destination);
            src.start(this.next);
            this.next += buf.duration;
        }
        close() {
            this.ctx.close().catch(() => { });
        }
    }
    window.hub.onStreamStatus((key, status) => registry.get(key)?.onStatus(status));
    window.hub.onStreamMode?.((key, mode) => registry.get(key)?.setMode(mode));
    function findBox(bytes, name) {
        const c = [...name].map((ch) => ch.charCodeAt(0));
        for (let i = 4; i + 3 < bytes.length; i++) {
            if (bytes[i] === c[0] && bytes[i + 1] === c[1] && bytes[i + 2] === c[2] && bytes[i + 3] === c[3])
                return i;
        }
        return -1;
    }
    function detectCodec(bytes) {
        const avc = findBox(bytes, 'avcC');
        if (avc >= 0 && bytes.length > avc + 7) {
            const hex = (n) => n.toString(16).padStart(2, '0');
            return `avc1.${hex(bytes[avc + 5])}${hex(bytes[avc + 6])}${hex(bytes[avc + 7])}`;
        }
        if (findBox(bytes, 'hvcC') >= 0) {
            const tag = findBox(bytes, 'hev1') >= 0 ? 'hev1' : 'hvc1';
            return `${tag}.1.6.L150.90`;
        }
        if (findBox(bytes, 'moof') >= 0)
            return 'unknown';
        return null;
    }
    function concat(chunks) {
        const total = chunks.reduce((n, c) => n + c.length, 0);
        const out = new Uint8Array(total);
        let o = 0;
        for (const c of chunks) {
            out.set(c, o);
            o += c.length;
        }
        return out;
    }
    const chip = (icon, title, cls = '') => {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = `chip ${cls}`.trim();
        b.title = title;
        b.setAttribute('aria-label', title);
        b.append(window.Icon(icon));
        return b;
    };
    const soundFileTiles = new Set();
    window.hub?.onTalkEnded?.((deviceId, channel) => {
        for (const t of soundFileTiles)
            if (t.deviceId === deviceId && String(t.channel) === String(channel))
                t.soundFileEnded();
    });
    class Tile {
        constructor({ deviceId, channel, title, subtitle }) {
            this.deviceId = deviceId;
            this.channel = channel;
            this.quality = 'sub';
            this.transcode = false;
            this.streamKey = null;
            this.playback = null;
            this.eventLoader = null;
            this.playing = false;
            this.el = document.createElement('div');
            this.el.className = 'tile';
            this.el.style.setProperty('--idle-h', String(idleHue(`${deviceId}:${channel}`)));
            this.el.tabIndex = 0;
            this.el.setAttribute('role', 'group');
            this.el.setAttribute('aria-label', title);
            this.video = document.createElement('video');
            this.video.muted = true;
            this.video.autoplay = true;
            this.video.playsInline = true;
            this.video.disablePictureInPicture = true;
            this.video.addEventListener('resize', () => {
                const { videoWidth: w, videoHeight: h } = this.video;
                this.el.classList.toggle('wide', Math.abs(w / h / (16 / 9) - 1) < 0.02);
                if (w && h)
                    this.el.style.setProperty('--ratio', String(Math.min(Math.max(w / h, 0.75), 2.4)));
            });
            const scrim = document.createElement('div');
            scrim.className = 'tile-scrim';
            this.statusEl = document.createElement('div');
            this.statusEl.className = 'tile-status';
            this.spinner = document.createElement('div');
            this.spinner.className = 'spinner hidden';
            this.statusIcon = document.createElement('div');
            this.statusIcon.className = 'status-icon hidden';
            this.statusText = document.createElement('span');
            this.statusText.className = 'status-text';
            this.retryBtn = document.createElement('button');
            this.retryBtn.type = 'button';
            this.retryBtn.className = 'btn glass small hidden';
            this.retryBtn.textContent = 'Retry';
            this.retryBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                this.transcode = false;
                this.attempts = 0;
                this.auto = false;
                this.start();
            });
            this.statusEl.append(this.spinner, this.statusIcon, this.statusText, this.retryBtn);
            const top = document.createElement('div');
            top.className = 'tile-top';
            const badges = document.createElement('div');
            badges.className = 'tile-badges';
            this.liveBadge = document.createElement('span');
            this.liveBadge.className = 'badge live hidden';
            this.liveBadge.textContent = 'Live';
            this.modeEl = document.createElement('span');
            this.modeEl.className = 'badge mode hidden';
            this.hdBadge = document.createElement('span');
            this.hdBadge.className = 'badge hd hidden';
            this.hdBadge.textContent = 'HD';
            this.powerBadge = document.createElement('span');
            this.powerBadge.className = 'badge power hidden';
            badges.append(this.liveBadge, this.modeEl, this.hdBadge, this.powerBadge);
            this.badgesEl = badges;
            const controls = document.createElement('div');
            controls.className = 'tile-controls';
            this.starBtn = chip('star', 'Add to Favorites', 'star');
            this.settingsBtn = chip('gear', 'Camera settings', 'hidden');
            this.playbackBtn = chip('history', 'Playback (recorded video)', 'hidden');
            this.playbackBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                if (this.onPlayback?.())
                    return;
                this.eventLoader ? this.toggleEvents() : this.togglePlaybackBar();
            });
            this.liveChip = document.createElement('button');
            this.liveChip.type = 'button';
            this.liveChip.className = 'chip text live hidden';
            this.liveChip.textContent = 'Go Live';
            this.liveChip.title = 'Return to live view';
            this.liveChip.addEventListener('click', (e) => {
                e.stopPropagation();
                this.goLive();
            });
            this.hdBtn = document.createElement('button');
            this.hdBtn.type = 'button';
            this.hdBtn.className = 'chip text';
            this.hdBtn.textContent = 'HD';
            this.hdBtn.title = 'Switch between the low-bandwidth and full-quality stream';
            this.hdBtn.setAttribute('aria-pressed', 'false');
            this.hdBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                this.setQuality(this.quality === 'main' ? 'sub' : 'main');
            });
            this.expandBtn = chip('expand', 'Expand (double-click)', 'expand');
            this.hasAudio = false;
            this.soundOn = false;
            this.soundBtn = chip('speaker.slash', 'Sound on', 'sound hidden');
            this.soundBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                this.setSound(!this.soundOn);
            });
            this.talkBtn = chip('mic', 'Hold to talk', 'talk hidden');
            this.talkBtn.addEventListener('click', (e) => e.stopPropagation());
            this.talkBtn.addEventListener('pointerdown', (e) => {
                if (e.button !== 0)
                    return;
                e.stopPropagation();
                this.talkBtn.setPointerCapture?.(e.pointerId);
                this.beginTalk();
            });
            for (const ev of ['pointerup', 'pointercancel', 'lostpointercapture'])
                this.talkBtn.addEventListener(ev, () => this.endTalk());
            this.fileBtn = chip('music', 'Play a sound through the camera…', 'talk file hidden');
            this.fileBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                this.toggleSoundFile({ keyboard: e.detail === 0 });
            });
            controls.append(this.liveChip, this.soundBtn, this.talkBtn, this.fileBtn, this.starBtn, this.settingsBtn, this.playbackBtn, this.hdBtn, this.expandBtn);
            const star = document.createElement('span');
            star.className = 'tile-star';
            star.setAttribute('aria-hidden', 'true');
            star.append(window.Icon('star.fill'));
            top.append(badges, controls, star);
            const bottom = document.createElement('div');
            bottom.className = 'tile-bottom';
            const caption = document.createElement('div');
            caption.className = 'tile-caption';
            const label = document.createElement('div');
            label.className = 'tile-label';
            label.textContent = title;
            this.labelEl = label;
            this.subEl = document.createElement('div');
            this.subEl.className = 'tile-sub';
            if (subtitle)
                this.subEl.textContent = subtitle;
            caption.append(label, this.subEl);
            this.clockEl = document.createElement('div');
            this.clockEl.className = 'tile-clock';
            bottom.append(caption, this.clockEl);
            this.eventsOverlay = document.createElement('div');
            this.eventsOverlay.className = 'events-overlay hidden';
            const evHead = document.createElement('div');
            evHead.className = 'events-head';
            const evTitle = document.createElement('span');
            evTitle.textContent = 'Recordings';
            const evClose = chip('xmark', 'Close recordings', 'small');
            evClose.addEventListener('click', (e) => {
                e.stopPropagation();
                this.eventsOverlay.classList.add('hidden');
            });
            evHead.append(evTitle, evClose);
            this.eventsList = document.createElement('div');
            this.eventsList.className = 'events-list';
            this.eventsOverlay.append(evHead, this.eventsList);
            this.eventsOverlay.addEventListener('click', (e) => e.stopPropagation());
            this.eventsOverlay.addEventListener('dblclick', (e) => e.stopPropagation());
            this.soundsOverlay = document.createElement('div');
            this.soundsOverlay.className = 'events-overlay sounds-overlay hidden';
            this.soundsOverlay.setAttribute('role', 'dialog');
            this.soundsOverlay.setAttribute('aria-label', 'Sounds');
            const sndHead = document.createElement('div');
            sndHead.className = 'events-head';
            const sndTitle = document.createElement('span');
            sndTitle.textContent = 'Sounds';
            const sndClose = chip('xmark', 'Close sounds', 'small');
            sndClose.addEventListener('click', (e) => {
                e.stopPropagation();
                this.closeSounds();
            });
            sndHead.append(sndTitle, sndClose);
            this.soundsList = document.createElement('div');
            this.soundsList.className = 'events-list sounds-list';
            this.soundsOverlay.append(sndHead, this.soundsList);
            for (const ev of ['click', 'dblclick', 'pointerdown'])
                this.soundsOverlay.addEventListener(ev, (e) => e.stopPropagation());
            this.soundsOverlay.addEventListener('keydown', (e) => {
                if (e.key === 'Escape') {
                    e.stopPropagation();
                    this.closeSounds();
                    this.fileBtn.focus();
                }
            });
            this.playbackBar = document.createElement('div');
            this.playbackBar.className = 'playback-bar hidden';
            this.playbackBar.addEventListener('click', (e) => e.stopPropagation());
            this.playbackBar.addEventListener('dblclick', (e) => e.stopPropagation());
            const pbIcon = window.Icon('history');
            this.pbInput = document.createElement('input');
            this.pbInput.type = 'datetime-local';
            this.pbInput.step = '1';
            this.pbInput.setAttribute('aria-label', 'Play recordings from');
            const pbPlay = document.createElement('button');
            pbPlay.type = 'button';
            pbPlay.className = 'btn glass small primary-glass';
            pbPlay.append(window.Icon('play'), document.createTextNode('Play'));
            pbPlay.addEventListener('click', (e) => {
                e.stopPropagation();
                if (this.pbInput.value)
                    this.startPlayback(this.pbInput.value);
            });
            this.pbLive = document.createElement('button');
            this.pbLive.type = 'button';
            this.pbLive.className = 'btn glass small';
            this.pbLive.textContent = 'Live';
            this.pbLive.addEventListener('click', (e) => {
                e.stopPropagation();
                this.goLive();
            });
            this.pbLength = document.createElement('select');
            this.pbLength.className = 'pb-length';
            this.pbLength.setAttribute('aria-label', 'How much to save');
            for (const [m, label] of [[1, '1 min'], [5, '5 min'], [15, '15 min'], [30, '30 min']])
                this.pbLength.append(new Option(label, String(m), m === 5, m === 5));
            this.pbLength.addEventListener('click', (e) => e.stopPropagation());
            const pbSave = document.createElement('button');
            pbSave.type = 'button';
            pbSave.className = 'btn glass small';
            pbSave.title = 'Save this stretch of footage as an MP4';
            pbSave.append(window.Icon('download'), document.createTextNode('Save'));
            pbSave.addEventListener('click', (e) => {
                e.stopPropagation();
                this.saveFootage(this.pbInput.value, Number(this.pbLength.value) || 5);
            });
            const pbClose = chip('xmark', 'Close playback bar', 'small');
            pbClose.addEventListener('click', (e) => {
                e.stopPropagation();
                this.playbackBar.classList.add('hidden');
            });
            this.playbackBar.append(pbIcon, this.pbInput, pbPlay, this.pbLive, this.pbLength, pbSave, pbClose);
            this.zoomChip = document.createElement('button');
            this.zoomChip.type = 'button';
            this.zoomChip.className = 'zoom-chip hidden';
            this.zoomChip.title = 'Show the whole picture (0)';
            this.zoomChip.addEventListener('click', (e) => {
                e.stopPropagation();
                this.resetZoom();
            });
            this.zoomChip.addEventListener('dblclick', (e) => e.stopPropagation());
            this.el.append(this.video, scrim, this.statusEl, top, bottom, this.zoomChip, this.playbackBar, this.eventsOverlay, this.soundsOverlay);
            this.setupZoom();
            this.attempts = 0;
            this.watchdog = setInterval(() => {
                if (this.stopped || !this.streamKey || this.retryTimer)
                    return;
                const now = Date.now();
                const idle = now - this.lastData;
                if (this.playing) {
                    if (idle > 15000)
                        this.scheduleReconnect('The camera stopped sending video — reconnecting…');
                }
                else if (idle > 55000) {
                    this.scheduleReconnect('The camera didn’t answer in time.');
                }
                else if (this.firstData && now - this.firstData > 25000) {
                    this.scheduleReconnect('The camera didn’t send video. It may be offline or asleep.');
                }
                else if (!this.failing && now - this.askedAt > 10000 && this.status === 'Connecting…') {
                    this.setStatus('Still connecting…');
                }
            }, 2000);
        }
        setupZoom() {
            this.zoom = { scale: 1, x: 0, y: 0 };
            const expanded = () => this.el.classList.contains('is-focused');
            this.el.addEventListener('wheel', (e) => {
                if (!e.ctrlKey && !expanded())
                    return;
                if (e.target.closest('.events-overlay, .playback-bar'))
                    return;
                e.preventDefault();
                const factor = Math.exp(-Math.max(-50, Math.min(50, e.deltaY)) * (e.ctrlKey ? 0.01 : 0.002));
                this.zoomAt(this.zoom.scale * factor, e.clientX, e.clientY);
            }, { passive: false });
            let drag = null;
            this.el.addEventListener('mousedown', (e) => {
                if (e.button !== 0 || this.zoom.scale <= 1)
                    return;
                if (e.target.closest('button, input, select, .events-overlay, .playback-bar'))
                    return;
                e.preventDefault();
                drag = { x: e.clientX, y: e.clientY, ox: this.zoom.x, oy: this.zoom.y, moved: false };
                this.el.classList.add('panning');
            });
            window.addEventListener('mousemove', (e) => {
                if (!drag)
                    return;
                const dx = e.clientX - drag.x;
                const dy = e.clientY - drag.y;
                if (Math.abs(dx) + Math.abs(dy) > 3)
                    drag.moved = true;
                this.zoom.x = drag.ox + dx;
                this.zoom.y = drag.oy + dy;
                this.applyZoom();
            });
            window.addEventListener('mouseup', () => {
                if (!drag)
                    return;
                const moved = drag.moved;
                drag = null;
                this.el.classList.remove('panning');
                if (moved)
                    this.panEndedAt = Date.now();
            });
            this.el.addEventListener('click', (e) => Date.now() - (this.panEndedAt || 0) < 300 && e.stopImmediatePropagation(), { capture: true });
            this.el.addEventListener('keydown', (e) => {
                if (e.target !== this.el || e.metaKey || e.ctrlKey || e.altKey)
                    return;
                const r = this.el.getBoundingClientRect();
                const cx = r.left + r.width / 2;
                const cy = r.top + r.height / 2;
                if (e.key === '+' || e.key === '=')
                    this.zoomAt(this.zoom.scale * 1.5, cx, cy);
                else if (e.key === '-' || e.key === '_')
                    this.zoomAt(this.zoom.scale / 1.5, cx, cy);
                else if (e.key === '0')
                    this.resetZoom();
                else
                    return;
                e.preventDefault();
                e.stopPropagation();
            });
            new ResizeObserver(() => (this.applyZoom(), this.fitBadges())).observe(this.el);
            for (const ev of ['mouseenter', 'mouseleave', 'focusin', 'focusout'])
                this.el.addEventListener(ev, () => this.fitBadges());
        }
        zoomAt(scale, clientX, clientY) {
            const next = Math.max(1, Math.min(8, scale));
            const r = this.el.getBoundingClientRect();
            const px = clientX - r.left;
            const py = clientY - r.top;
            const k = next / this.zoom.scale;
            this.zoom.x = px - (px - this.zoom.x) * k;
            this.zoom.y = py - (py - this.zoom.y) * k;
            this.zoom.scale = next;
            this.applyZoom();
        }
        resetZoom() {
            this.zoom = { scale: 1, x: 0, y: 0 };
            this.applyZoom();
        }
        applyZoom() {
            const z = this.zoom;
            if (!z)
                return;
            if (z.scale < 1.01)
                Object.assign(z, { scale: 1, x: 0, y: 0 });
            const w = this.el.clientWidth;
            const h = this.el.clientHeight;
            z.x = Math.min(0, Math.max(w - w * z.scale, z.x));
            z.y = Math.min(0, Math.max(h - h * z.scale, z.y));
            const zoomed = z.scale > 1;
            this.video.style.transform = zoomed ? `translate(${z.x}px, ${z.y}px) scale(${z.scale})` : '';
            this.el.classList.toggle('zoomed', zoomed);
            if (this.reorderable !== false)
                this.el.draggable = !zoomed;
            this.zoomChip.classList.toggle('hidden', !zoomed);
            this.zoomChip.textContent = `${z.scale < 2 ? z.scale.toFixed(1) : Math.round(z.scale * 10) / 10}×`;
        }
        setSubtitle(text) {
            this.subEl.textContent = text || '';
        }
        setPower(p) {
            const b = this.powerBadge;
            if (!p || !Number.isFinite(p.level)) {
                b.classList.add('hidden');
                return;
            }
            const charging = p.state === 'charging' || p.state === 'solar';
            b.replaceChildren(batteryGlyph(p.level, charging), Object.assign(document.createElement('span'), { className: 'badge-text', textContent: `${p.level}%` }));
            b.classList.toggle('low', p.level <= 20 && !charging);
            b.classList.toggle('charging', charging);
            const how = { charging: 'charging', solar: 'charging from solar', plugged: 'plugged in' }[p.state];
            b.title = `Battery ${p.level}%${how ? `, ${how}` : ''}`;
            b.setAttribute('aria-label', b.title);
            b.classList.remove('hidden');
            this.fitBadges?.();
        }
        setFavorite(on) {
            this.starBtn.replaceChildren(window.Icon(on ? 'star.fill' : 'star'));
            this.starBtn.classList.toggle('on', on);
            this.starBtn.title = on ? 'Remove from Favorites' : 'Add to Favorites';
            this.starBtn.setAttribute('aria-label', this.starBtn.title);
            this.el.classList.toggle('is-favorite', on);
        }
        setPlaying(on) {
            this.playing = on;
            this.el.classList.toggle('is-playing', on);
            this.liveBadge.classList.toggle('hidden', !on);
            this.liveBadge.textContent = this.playback ? 'Playback' : 'Live';
            this.liveBadge.classList.toggle('playback', !!this.playback);
            this.hdBadge.classList.toggle('hidden', !on || this.quality !== 'main');
            this.fitBadges();
        }
        fitBadges() {
            cancelAnimationFrame(this.fitFrame);
            this.fitFrame = requestAnimationFrame(() => {
                const b = this.badgesEl;
                b.classList.remove('crowded');
                const room = b.getBoundingClientRect();
                const cut = [...b.children].some((c) => {
                    if (c.classList.contains('hidden'))
                        return false;
                    const r = c.getBoundingClientRect();
                    return r.top < room.bottom && r.right > room.right + 0.5;
                });
                b.classList.toggle('crowded', cut);
            });
        }
        scheduleReconnect(message) {
            if (this.stopped || this.retryTimer)
                return;
            const played = this.playedAt;
            if (played && Date.now() - played > 20000)
                this.attempts = 0;
            this.playedAt = 0;
            this.attempts = (this.attempts || 0) + 1;
            if (this.playback && this.attempts > 5)
                return this.fail(message);
            const delay = Math.min(1000 * 2 ** (this.attempts - 1), 30000);
            this.failing = !played || this.attempts > 1;
            this.setStatus(message, this.failing);
            this.stopStream({ keepOpen: false });
            this.retryTimer = setTimeout(() => this.retryNow(), delay);
        }
        retryNow() {
            if (!this.retryTimer)
                return;
            clearTimeout(this.retryTimer);
            this.retryTimer = null;
            if (!this.stopped)
                this.start({ quiet: this.failing });
        }
        networkChanged() {
            if (this.stopped)
                return;
            this.attempts = 0;
            if (this.retryTimer)
                this.retryNow();
            else if (this.streamKey && Date.now() - this.lastData > 3000) {
                this.stopStream({ keepOpen: false });
                this.start();
            }
        }
        setQuality(q) {
            this.quality = q;
            this.hdBtn.classList.toggle('on', q === 'main');
            this.hdBtn.setAttribute('aria-pressed', String(q === 'main'));
            this.transcode = false;
            this.onQuality?.(q);
            this.start();
        }
        setMode(mode) {
            if (!mode) {
                this.modeEl.classList.add('hidden');
                return;
            }
            const text = document.createElement('span');
            text.className = 'badge-text';
            text.textContent = mode === 'remote' ? 'Cloud' : 'Home';
            this.modeEl.replaceChildren(window.Icon(mode === 'remote' ? 'cloud' : 'house'), text);
            this.modeEl.classList.toggle('cloud', mode === 'remote');
            this.modeEl.title = mode === 'remote' ? 'Streaming through the Lorex cloud' : 'Streaming over your home network';
            this.modeEl.classList.remove('hidden');
            this.fitBadges();
        }
        enablePlayback() {
            this.playbackBtn.classList.remove('hidden');
        }
        enableEventPlayback(loader) {
            this.eventLoader = loader;
            this.playbackBtn.classList.remove('hidden');
        }
        setLiveChip(playing) {
            this.liveChip.classList.toggle('hidden', !playing);
        }
        async toggleEvents() {
            if (!this.eventsOverlay.classList.contains('hidden')) {
                this.eventsOverlay.classList.add('hidden');
                return;
            }
            this.closeSounds();
            this.eventsOverlay.classList.remove('hidden');
            this.onOpenEvents?.();
            this.eventsList.innerHTML = '';
            const note = document.createElement('div');
            note.className = 'events-empty';
            note.textContent = 'Loading recordings…';
            this.eventsList.append(note);
            try {
                const result = await this.eventLoader();
                if (this.eventsOverlay.classList.contains('hidden'))
                    return;
                const events = (Array.isArray(result) ? result : result?.events || [])
                    .filter((ev) => ev.playable !== false)
                    .sort((a, b) => Number(b.start) - Number(a.start));
                const summary = Array.isArray(result) ? null : result?.summary;
                this.eventsList.innerHTML = '';
                if (!events.length) {
                    if (summary?.count) {
                        const when = summary.latest
                            ? ` · latest ${new Date(summary.latest).toLocaleString(window.i18n?.dates, { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}`
                            : '';
                        note.textContent = `${summary.count} recording${summary.count === 1 ? '' : 's'} on the HomeBase${when}. These stay on the base station — this app can’t play them back.`;
                    }
                    else {
                        note.textContent = 'No recordings in the last 28 days';
                    }
                    this.eventsList.append(note);
                    return;
                }
                let queue = Promise.resolve();
                const thumbObserver = this.thumbLoader && 'IntersectionObserver' in window
                    ? new IntersectionObserver((entries) => {
                        for (const en of entries) {
                            if (!en.isIntersecting)
                                continue;
                            const ph = en.target;
                            thumbObserver.unobserve(ph);
                            queue = queue.then(async () => {
                                if (this.eventsOverlay.classList.contains('hidden') || !ph.isConnected)
                                    return;
                                const src = await this.thumbLoader(ph.picture).catch(() => null);
                                if (!src || !ph.isConnected)
                                    return;
                                const img = Object.assign(document.createElement('img'), { src, alt: '' });
                                img.className = 'event-thumb';
                                ph.replaceWith(img);
                            });
                        }
                    }, { root: this.eventsList, rootMargin: '120px' })
                    : null;
                for (const ev of events) {
                    const row = document.createElement('button');
                    row.className = 'event-row';
                    const placeholder = () => {
                        const ph = Object.assign(document.createElement('span'), { className: 'event-thumb-empty' });
                        ph.append(window.Icon('play'));
                        return ph;
                    };
                    if (ev.thumbnail) {
                        const img = document.createElement('img');
                        img.src = ev.thumbnail;
                        img.loading = 'lazy';
                        img.onerror = () => img.replaceWith(placeholder());
                        row.append(img);
                    }
                    const meta = document.createElement('span');
                    meta.className = 'event-meta';
                    const d = new Date(ev.start);
                    const dur = ev.end > ev.start ? Math.round((ev.end - ev.start) / 1000) : null;
                    const when = document.createElement('span');
                    when.className = 'event-when';
                    when.textContent = d.toLocaleString(window.i18n?.dates, { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' });
                    const what = document.createElement('span');
                    what.className = 'event-what';
                    what.textContent = [dur ? (dur >= 120 ? `${Math.round(dur / 60)} min` : `${dur}s`) : null, ev.label || (ev.hasHuman ? 'Person' : 'Motion'), ev.kind === 'cloud' ? 'Cloud' : null].filter(Boolean).join(' · ');
                    meta.append(when, what);
                    row.append(meta);
                    if (!ev.thumbnail) {
                        const ph = placeholder();
                        row.prepend(ph);
                        if ((ev.thumbPath || ev.picture) && this.thumbLoader) {
                            ph.picture = ev.thumbPath || ev.picture;
                            thumbObserver?.observe(ph);
                        }
                    }
                    row.addEventListener('click', (e) => {
                        e.stopPropagation();
                        this.startEventPlayback(ev);
                    });
                    const item = document.createElement('div');
                    item.className = 'event-item';
                    const dl = document.createElement('button');
                    dl.type = 'button';
                    dl.className = 'event-dl';
                    dl.title = 'Save recording';
                    dl.setAttribute('aria-label', 'Save recording');
                    dl.append(window.Icon('download'));
                    dl.addEventListener('click', (e) => {
                        e.stopPropagation();
                        const seconds = ev.end > ev.start ? (ev.end - ev.start) / 1000 + 2 : 60;
                        this.saveRecording({ event: ev }, ev.start, seconds);
                    });
                    item.append(row, dl);
                    this.eventsList.append(item);
                }
            }
            catch (err) {
                this.eventsList.innerHTML = '';
                note.textContent = (err?.message || 'Couldn’t load recordings').replace(/^Error invoking remote method '[^']+': (Error: )?/, '');
                this.eventsList.append(note);
            }
        }
        saveRecording(playback, start, seconds) {
            window.hub
                .downloadRecording(this.deviceId, this.channel, playback, { name: this.labelEl?.textContent || 'Camera', start, seconds })
                .catch((err) => window.hubDownloads?.fail(err));
        }
        startEventPlayback(ev, at = Number(ev.start)) {
            this.playback = at > Number(ev.start) ? { event: ev, at } : { event: ev };
            this.playbackAt = at;
            this.eventsOverlay.classList.add('hidden');
            this.setLiveChip(true);
            this.attempts = 0;
            this.start();
        }
        playbackPosition() {
            if (!this.playback)
                return null;
            const into = this.playbackBase == null ? 0 : this.video.currentTime - this.playbackBase;
            return this.playbackAt + Math.max(0, into) * 1000;
        }
        hold(on) {
            if (!this.playback)
                return;
            this.held = on;
            if (on)
                return this.video.pause();
            if (this.heldFull) {
                if (this.anyTime)
                    this.playFrom(new Date(this.playbackPosition()));
                else
                    this.startEventPlayback(this.playback.event, this.playbackPosition());
                return;
            }
            this.video.play().catch(() => { });
            if (this.finishing) {
                this.finishing = false;
                this.fail(...this.ending);
            }
        }
        togglePlaybackBar(at = null) {
            const showing = this.playbackBar.classList.toggle('hidden');
            if (!showing && (at || !this.pbInput.value)) {
                const d = new Date(Math.min(at || Infinity, Date.now() - 60000));
                d.setSeconds(0, 0);
                const pad = (n) => String(n).padStart(2, '0');
                this.pbInput.value = `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}:00`;
            }
            this.pbLive.classList.toggle('on', !!this.playback);
        }
        startPlayback(localDatetime) {
            const m = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})(?::(\d{2}))?$/.exec(localDatetime);
            if (!m)
                return;
            const [, Y, Mo, D, H, Mi, S = '00'] = m;
            this.playFrom(new Date(Number(Y), Number(Mo) - 1, Number(D), Number(H), Number(Mi), Number(S)));
        }
        playFrom(startDate) {
            const endDate = new Date(startDate.getTime() + 2 * 3600 * 1000);
            const fmt = (dt) => {
                const pad = (n) => String(n).padStart(2, '0');
                return `${dt.getFullYear()}_${pad(dt.getMonth() + 1)}_${pad(dt.getDate())}_${pad(dt.getHours())}_${pad(dt.getMinutes())}_${pad(dt.getSeconds())}`;
            };
            this.playback = { start: fmt(startDate), end: fmt(endDate) };
            this.playbackAt = startDate.getTime();
            this.pbLive.classList.add('on');
            this.setLiveChip(true);
            this.attempts = 0;
            this.start();
        }
        saveFootage(localDatetime, minutes) {
            const m = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})(?::(\d{2}))?$/.exec(localDatetime || '');
            if (!m)
                return;
            const [, Y, Mo, D, H, Mi, S = '00'] = m;
            const startDate = new Date(Number(Y), Number(Mo) - 1, Number(D), Number(H), Number(Mi), Number(S));
            const endDate = new Date(startDate.getTime() + minutes * 60000);
            const fmt = (dt) => {
                const pad = (n) => String(n).padStart(2, '0');
                return `${dt.getFullYear()}_${pad(dt.getMonth() + 1)}_${pad(dt.getDate())}_${pad(dt.getHours())}_${pad(dt.getMinutes())}_${pad(dt.getSeconds())}`;
            };
            this.saveRecording({ start: fmt(startDate), end: fmt(endDate) }, startDate.getTime(), minutes * 60);
        }
        goLive() {
            if (!this.playback)
                return;
            this.playback = null;
            this.pbLive.classList.remove('on');
            this.setLiveChip(false);
            this.attempts = 0;
            this.start();
        }
        pause(message, options) {
            this.stopStream(options);
            this.stopped = true;
            this.teardownMedia();
            this.setStatus(message, true, 'Start live view');
        }
        start({ quiet = false } = {}) {
            clearTimeout(this.finishTimer);
            this.finishing = false;
            this.held = this.heldFull = false;
            this.playbackBase = null;
            this.stopStream();
            this.stopped = false;
            this.askedAt = this.lastData = Date.now();
            this.firstData = 0;
            if (!quiet) {
                this.failing = false;
                this.setStatus('Connecting…');
            }
            this.resetMedia();
            this.showLastPicture();
            this.streamKey = `${this.deviceId}:${this.channel}#${++generation}`;
            if (this.soundOn)
                this.soundPending = true;
            registry.set(this.streamKey, this);
            const key = this.streamKey;
            window.hub
                .startStream(this.streamKey, this.deviceId, this.channel, {
                quality: this.quality,
                transcode: this.transcode,
                playback: this.playback || undefined,
            })
                .then((answer) => {
                if (answer?.later && this.streamKey === key)
                    this.scheduleReconnect(answer.later);
            })
                .catch((err) => this.streamKey === key && this.fail(err.message.replace(/^Error invoking remote method '[^']+': (Error: )?/, '')));
        }
        stopStream({ keepOpen = true } = {}) {
            clearTimeout(this.retryTimer);
            this.retryTimer = null;
            if (this.streamKey) {
                registry.delete(this.streamKey);
                window.hub.stopStream(this.streamKey, { keepOpen });
                this.streamKey = null;
            }
        }
        destroy() {
            if (this.playingFile)
                this.toggleSoundFile();
            this.closeSounds();
            this.speaker?.close();
            this.speaker = null;
            clearTimeout(this.finishTimer);
            this.stopped = true;
            clearInterval(this.watchdog);
            this.stopStream();
            this.teardownMedia();
            this.el.remove();
        }
        resetMedia() {
            this.teardownMedia();
            this.codec = null;
            this.sb = null;
            this.queue = [];
            this.initChunks = [];
            this.initLen = 0;
            this.setPlaying(false);
            const ms = new MediaSource();
            this.ms = ms;
            this.objectUrl = URL.createObjectURL(ms);
            this.video.src = this.objectUrl;
            ms.addEventListener('sourceopen', () => this.ms === ms && this.tryInit(), { once: true });
        }
        get cameraKey() {
            return `${this.deviceId}:${this.channel}`;
        }
        keepLastPicture() {
            const v = this.video;
            if (!this.playing || this.playback || !v.videoWidth || v.readyState < 2)
                return;
            const canvas = document.createElement('canvas');
            canvas.width = Math.min(480, v.videoWidth);
            canvas.height = Math.round((canvas.width * v.videoHeight) / v.videoWidth);
            try {
                canvas.getContext('2d').drawImage(v, 0, 0, canvas.width, canvas.height);
            }
            catch {
                return;
            }
            lastPictures.set(this.cameraKey, canvas.toDataURL('image/jpeg', 0.7));
        }
        showLastPicture() {
            const picture = this.playback ? null : lastPictures.get(this.cameraKey);
            if (picture)
                this.video.poster = picture;
            else if (this.playback)
                this.video.removeAttribute('poster');
        }
        teardownMedia() {
            this.keepLastPicture();
            if (this.objectUrl) {
                URL.revokeObjectURL(this.objectUrl);
                this.objectUrl = null;
                this.video.removeAttribute('src');
                this.video.load();
            }
            this.ms = null;
            this.sb = null;
            this.queue = [];
            if (this.playing)
                this.setPlaying(false);
        }
        setCanTalk(on) {
            this.talkBtn.classList.toggle('hidden', !on);
            this.fileBtn.classList.toggle('hidden', !on);
            if (!on) {
                this.endTalk();
                if (this.playingFile)
                    this.toggleSoundFile();
            }
        }
        async toggleSoundFile({ keyboard = false } = {}) {
            if (this.playingFile) {
                this.soundFileEnded();
                return window.hub.talkStop();
            }
            if (!this.soundsOverlay.classList.contains('hidden'))
                return this.closeSounds();
            if (this.fileBtn.classList.contains('busy'))
                return;
            const list = await window.hub.sounds?.().catch(() => null);
            if (!list)
                return this.playSound(null);
            this.eventsOverlay.classList.add('hidden');
            this.renderSounds(list);
            this.soundsOverlay.classList.remove('hidden');
            this.fileBtn.classList.add('open');
            this.fileBtn.setAttribute('aria-expanded', 'true');
            this.soundsOutside = (e) => { if (!this.soundsOverlay.contains(e.target) && !e.target.closest?.('[data-sounds]') && e.target !== this.fileBtn && !this.fileBtn.contains(e.target))
                this.closeSounds(); };
            setTimeout(() => this.soundsOutside && document.addEventListener('pointerdown', this.soundsOutside, true));
            if (keyboard)
                this.soundsList.querySelector('button:not(:disabled)')?.focus({ preventScroll: true });
        }
        closeSounds() {
            if (!this.soundsOverlay || this.soundsOverlay.classList.contains('hidden'))
                return;
            this.soundsOverlay.classList.add('hidden');
            this.fileBtn.classList.remove('open');
            this.fileBtn.setAttribute('aria-expanded', 'false');
            if (this.soundsOutside)
                document.removeEventListener('pointerdown', this.soundsOutside, true);
            this.soundsOutside = null;
        }
        renderSounds({ defaults = [], recents = [], hiddenDefaults = 0 }) {
            const rows = [];
            const section = (text) => {
                const h = document.createElement('div');
                h.className = 'sounds-section';
                h.textContent = text;
                rows.push(h);
            };
            const row = (sound, icon) => {
                const r = document.createElement('div');
                r.className = 'sound-row';
                const play = document.createElement('button');
                play.type = 'button';
                play.className = 'sound-play';
                play.append(window.Icon(icon));
                const name = document.createElement('span');
                name.className = 'sound-name';
                name.textContent = sound.name;
                play.append(name);
                if (sound.missing) {
                    play.disabled = true;
                    r.classList.add('missing');
                    play.title = 'That sound file was moved or deleted.';
                }
                else {
                    play.title = `Play “${sound.name}” through the camera`;
                    play.addEventListener('click', () => this.playSound(sound.id));
                }
                const remove = chip('xmark', `Remove “${sound.name}”`, 'small sound-remove');
                remove.addEventListener('click', async () => {
                    const next = await window.hub.removeSound(sound.id).catch(() => null);
                    if (next)
                        this.renderSounds(next);
                });
                r.append(play, remove);
                rows.push(r);
            };
            const action = (icon, text, onClick, cls = '') => {
                const b = document.createElement('button');
                b.type = 'button';
                b.className = `sound-action ${cls}`.trim();
                b.append(window.Icon(icon));
                const t = document.createElement('span');
                t.textContent = text;
                b.append(t);
                b.addEventListener('click', onClick);
                rows.push(b);
            };
            if (defaults.length) {
                section('Built-in');
                for (const d of defaults)
                    row(d, 'speaker');
            }
            if (recents.length) {
                section('Recent');
                for (const f of recents)
                    row(f, 'music');
            }
            if (!defaults.length && !recents.length) {
                const empty = document.createElement('div');
                empty.className = 'events-empty';
                empty.textContent = 'No saved sounds';
                rows.push(empty);
            }
            const sep = document.createElement('div');
            sep.className = 'sounds-sep';
            rows.push(sep);
            action('folder', 'Choose Sound File…', () => this.playSound(null), 'primary');
            if (hiddenDefaults)
                action('retry', 'Restore Default Sounds', async () => {
                    const next = await window.hub.restoreDefaultSounds().catch(() => null);
                    if (next)
                        this.renderSounds(next);
                });
            if (recents.length)
                action('trash', 'Clear Recent Sounds', async () => {
                    const next = await window.hub.clearRecentSounds().catch(() => null);
                    if (next)
                        this.renderSounds(next);
                });
            this.soundsList.replaceChildren(...rows);
        }
        async playSound(soundRef) {
            this.closeSounds();
            this.endTalk();
            this.fileBtn.classList.add('busy');
            try {
                const name = await window.hub.talkPlayFile(this.deviceId, this.channel, soundRef);
                if (!name)
                    return;
                this.playingFile = true;
                soundFileTiles.add(this);
                this.fileBtn.classList.add('on');
                this.fileBtn.replaceChildren(window.Icon('stop'));
                this.fileBtn.title = `Playing “${name}” — click to stop`;
                window.ui?.toast(`Playing “${name}” through the camera`);
            }
            catch (e) {
                window.ui?.toast(String(e?.message || e).replace(/^Error invoking remote method '[^']+': (Error: )?/, ''), { kind: 'error' });
            }
            finally {
                this.fileBtn.classList.remove('busy');
            }
        }
        soundFileEnded() {
            if (!this.playingFile)
                return;
            this.playingFile = false;
            soundFileTiles.delete(this);
            this.fileBtn.classList.remove('on');
            this.fileBtn.replaceChildren(window.Icon('music'));
            this.fileBtn.title = 'Play a sound through the camera…';
        }
        async beginTalk() {
            if (this.talking)
                return;
            this.talking = true;
            this.soundFileEnded();
            this.talkBtn.classList.add('on', 'busy');
            this.talkBtn.title = 'Talking… release to stop';
            const mic = (this.mic = new MicCapture());
            try {
                const rate = await mic.open();
                if (this.mic !== mic)
                    return;
                await window.hub.talkStart(this.deviceId, this.channel, rate);
                if (this.mic !== mic)
                    return window.hub.talkStop();
                this.talkBtn.classList.remove('busy');
                mic.run((chunk) => window.hub.talkData(chunk));
            }
            catch (e) {
                if (this.mic === mic) {
                    const msg = String(e?.message || e).replace(/^Error invoking remote method '[^']+': (Error: )?/, '');
                    const denied = e?.name === 'NotAllowedError' || e?.name === 'SecurityError';
                    window.ui?.toast(denied ? 'Camera Hub can’t use the microphone. Allow it in System Settings › Privacy & Security › Microphone.' : msg, { kind: 'error' });
                }
                this.endTalk();
            }
        }
        endTalk() {
            if (!this.talking)
                return;
            this.talking = false;
            const mic = this.mic;
            this.mic = null;
            mic?.stop();
            window.hub.talkStop?.();
            this.talkBtn.classList.remove('on', 'busy');
            this.talkBtn.title = 'Hold to talk';
        }
        setHasAudio(on) {
            this.hasAudio = on;
            this.soundBtn.classList.toggle('hidden', !on);
            if (!on)
                this.setSound(false);
        }
        setSound(on) {
            this.soundOn = on && this.hasAudio;
            this.soundBtn.replaceChildren(window.Icon(this.soundOn ? 'speaker' : 'speaker.slash'));
            this.soundBtn.classList.toggle('on', this.soundOn);
            this.soundBtn.title = this.soundOn ? 'Mute' : 'Sound on';
            this.soundBtn.setAttribute('aria-label', this.soundBtn.title);
            if (this.soundOn) {
                this.speaker ||= new PcmSpeaker();
                this.speaker.ctx.resume?.();
                this.soundPending = true;
                if (this.streamKey)
                    window.hub.setStreamAudio?.(this.streamKey, true).then((ok) => ok && (this.soundPending = false));
            }
            else {
                if (this.streamKey)
                    window.hub.setStreamAudio?.(this.streamKey, false);
                this.speaker?.close();
                this.speaker = null;
                this.soundPending = false;
            }
        }
        onData(chunk) {
            this.lastData = Date.now();
            this.firstData ||= this.lastData;
            if (this.soundOn && this.soundPending && !this.soundAsking) {
                this.soundAsking = true;
                window.hub.setStreamAudio?.(this.streamKey, true).then((ok) => {
                    if (ok)
                        this.soundPending = false;
                    this.soundAsking = false;
                });
            }
            const bytes = chunk instanceof Uint8Array ? chunk : new Uint8Array(chunk);
            if (this.sb) {
                this.queue.push(bytes);
                this.pump();
                return;
            }
            this.initChunks.push(bytes);
            this.initLen += bytes.length;
            if (!this.codec) {
                const codec = detectCodec(concat(this.initChunks));
                if (codec === null) {
                    if (this.initLen > 4e6)
                        this.fallbackOrFail('Unrecognized video format');
                    return;
                }
                if (codec === 'unknown')
                    return this.fallbackOrFail('Unrecognized video format');
                this.codec = codec;
            }
            this.tryInit();
        }
        tryInit() {
            if (this.sb || !this.ms || this.ms.readyState !== 'open' || !this.codec)
                return;
            const mime = `video/mp4; codecs="${this.codec}"`;
            if (!MediaSource.isTypeSupported(mime))
                return this.fallbackOrFail(`Can't play ${this.codec}`);
            try {
                this.sb = this.ms.addSourceBuffer(mime);
            }
            catch (err) {
                return this.fallbackOrFail(err.message);
            }
            this.sb.addEventListener('updateend', () => this.onUpdateEnd());
            this.sb.addEventListener('error', () => this.fallbackOrFail('Playback error'));
            this.queue.push(concat(this.initChunks));
            this.initChunks = [];
            this.pump();
        }
        pump() {
            const sb = this.sb;
            if (!sb || sb.updating || !this.queue.length || this.ms?.readyState !== 'open')
                return;
            const v = this.video;
            if (v.buffered.length) {
                const start = v.buffered.start(0);
                if (v.currentTime - start > 30) {
                    try {
                        sb.remove(start, v.currentTime - 10);
                        return;
                    }
                    catch {
                    }
                }
            }
            try {
                sb.appendBuffer(this.queue.shift());
            }
            catch (err) {
                if (err.name === 'QuotaExceededError' && this.held) {
                    this.queue = [];
                    this.heldFull = true;
                    this.stopStream();
                }
                else if (err.name === 'QuotaExceededError') {
                    this.queue = [];
                    this.start();
                }
                else {
                    this.fallbackOrFail(err.message);
                }
            }
        }
        onUpdateEnd() {
            const v = this.video;
            const b = v.buffered;
            if (b.length) {
                const lastStart = b.start(b.length - 1);
                const end = b.end(b.length - 1);
                const behind = end - v.currentTime;
                if (this.playback) {
                    if (v.currentTime < lastStart)
                        v.currentTime = lastStart;
                    if (v.playbackRate !== 1)
                        v.playbackRate = 1;
                }
                else if (v.currentTime < lastStart || behind > 0.8) {
                    v.currentTime = Math.max(lastStart, end - 0.12);
                    v.playbackRate = 1;
                }
                else if (behind > 0.35) {
                    v.playbackRate = 1.05;
                }
                else if (v.playbackRate !== 1) {
                    v.playbackRate = 1;
                }
                if (v.paused && !this.held)
                    v.play().catch(() => { });
                if (!this.playing && end > lastStart) {
                    if (this.playback)
                        this.playbackBase = Math.max(v.currentTime, lastStart);
                    this.setPlaying(true);
                    this.playedAt = Date.now();
                    this.worked = true;
                    this.failing = false;
                    this.setStatus(null);
                }
            }
            this.pump();
        }
        fallbackOrFail(message) {
            if (this.stopped)
                return;
            if (!this.transcode) {
                this.transcode = true;
                this.start();
                this.setStatus('Converting video format…');
            }
            else if (this.worked && !this.playback) {
                this.scheduleReconnect(message);
            }
            else {
                this.fail(message);
            }
        }
        onStatus(status) {
            if (this.stopped)
                return;
            if (status.fromTheStart && this.playback?.at)
                return this.startEventPlayback(this.playback.event);
            if (status.fatal) {
                this.fail(status.message, status.button);
            }
            else {
                this.scheduleReconnect(status.message);
            }
        }
        fail(message, button, playedOut = false) {
            const v = this.video;
            if (!playedOut && this.playback && this.playing && !this.finishing && v.buffered.length) {
                const left = v.buffered.end(v.buffered.length - 1) - v.currentTime;
                if (left > 0.3) {
                    this.finishing = true;
                    this.stopped = true;
                    clearTimeout(this.retryTimer);
                    this.ending = [message, button];
                    this.finishTimer = setTimeout(() => {
                        if (this.held)
                            return;
                        this.finishing = false;
                        this.fail(message, button, true);
                    }, left * 1000 + 400);
                    return;
                }
            }
            clearTimeout(this.finishTimer);
            this.finishing = false;
            this.stopStream();
            this.stopped = true;
            this.failing = false;
            this.teardownMedia();
            this.setStatus(message, true, button);
        }
        idle(message) {
            this.stopped = true;
            this.setStatus(message, true, 'Start live view');
        }
        setStatus(text, showButton = false, buttonLabel = 'Retry') {
            this.statusEl.classList.toggle('hidden', !text);
            this.status = text;
            this.statusText.textContent = text || '';
            this.retryBtn.textContent = buttonLabel;
            this.retryBtn.classList.toggle('hidden', !showButton);
            this.spinner.classList.toggle('hidden', !text || showButton);
            const kind = !text ? null : !showButton ? 'busy' : buttonLabel === 'Start live view' ? 'idle' : buttonLabel === 'Retry' ? 'error' : 'ended';
            this.statusEl.dataset.kind = kind || '';
            this.el.dataset.state = kind || 'ok';
            const icon = kind === 'idle' ? 'play.round' : kind === 'error' ? 'warning' : kind === 'ended' ? 'retry' : null;
            this.statusIcon.classList.toggle('hidden', !icon);
            if (icon)
                this.statusIcon.replaceChildren(window.Icon(icon));
            if (kind === 'idle') {
                this.retryBtn.classList.add('hidden');
                this.statusIcon.onclick = (e) => {
                    e.stopPropagation();
                    this.retryBtn.click();
                };
                this.statusIcon.setAttribute('role', 'button');
                this.statusIcon.setAttribute('aria-label', 'Start live view');
                this.statusIcon.tabIndex = 0;
            }
            else {
                this.statusIcon.onclick = null;
                this.statusIcon.removeAttribute('role');
                this.statusIcon.removeAttribute('tabindex');
            }
        }
    }
    function batteryGlyph(level, charging) {
        const NS = 'http://www.w3.org/2000/svg';
        const svg = document.createElementNS(NS, 'svg');
        svg.setAttribute('viewBox', '0 0 26 14');
        svg.setAttribute('class', 'battery-glyph');
        svg.setAttribute('aria-hidden', 'true');
        const add = (tag, attrs) => {
            const e = document.createElementNS(NS, tag);
            for (const [k, v] of Object.entries(attrs))
                e.setAttribute(k, v);
            svg.append(e);
            return e;
        };
        add('rect', { x: 0.75, y: 0.75, width: 21.5, height: 12.5, rx: 3.6, class: 'battery-case' });
        add('path', { d: 'M24 5v4', class: 'battery-cap' });
        const w = Math.max(1.5, (18.5 * Math.max(0, Math.min(100, level))) / 100);
        add('rect', { x: 2.25, y: 2.25, width: w.toFixed(2), height: 9.5, rx: 2.1, class: 'battery-fill' });
        if (charging)
            add('path', { d: 'M12.6 2.2 8.4 7.6h3.4l-1.1 4.3 4.3-5.5h-3.4z', class: 'battery-bolt' });
        return svg;
    }
    window.batteryGlyph = batteryGlyph;
    window.idleHue = (key) => idleHue(key);
    function idleHue(key) {
        let h = 2166136261;
        for (let i = 0; i < key.length; i++)
            h = Math.imul(h ^ key.charCodeAt(i), 16777619);
        return 214 + ((h >>> 0) % 35);
    }
    window.Tile = Tile;
})();
