(function (root, factory) {
    const api = factory();
    if (typeof module !== 'undefined' && module.exports)
        module.exports = api;
    else
        root.AutoplayLimit = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
    const FEWEST = 4;
    const LEAST = 2;
    const BUSY = 0.88;
    const CALM = 0.7;
    const BEHIND = 0.75;
    function computerLimit({ cores, memoryGB, hardwareVideo = true } = {}) {
        const perCore = hardwareVideo ? 3 : 1.5;
        return Math.max(FEWEST, Math.min(48, Math.round(perCore * (cores || 4)), Math.round(3 * (memoryGB || 8))));
    }
    function strain({ cpu = 0, struggling = false, videos = [] }) {
        if (cpu > BUSY || struggling)
            return 'computer';
        const behind = videos.filter((v) => v.shown < BEHIND).length;
        if (behind < 2 || behind < videos.length / 4 || videos.every((v) => v.shown < 0.05))
            return null;
        return cpu > CALM ? 'computer' : 'network';
    }
    class Starter {
        constructor({ limit, all, state, start, hold, pausable = () => [], measure, atOnce = 6, slowMs = 8000, everyMs = 1000, lookEvery = 3, strikes = 4, calmLooks = 10, now = Date.now }) {
            Object.assign(this, { limit, all, state, start, hold, pausable, measure, atOnce, slowMs, everyMs, lookEvery, strikes, calmLooks, now });
            this.clear();
        }
        clear() {
            clearInterval(this.timer);
            this.timer = null;
            this.waiting = [];
            this.held = [];
            this.started = new Map();
            this.reason = null;
            this.seen = 0;
            this.calm = 0;
            this.patience = this.calmLooks;
            this.raisedAt = -Infinity;
            this.graceUntil = -Infinity;
            this.ticks = 0;
        }
        run(cameras) {
            this.clear();
            this.waiting = [...cameras];
            this.fill();
            this.timer = setInterval(() => this.tick(), this.everyMs);
        }
        grace(ms = 60000) {
            this.graceUntil = this.now() + ms;
            this.seen = 0;
        }
        async tick() {
            const timer = this.timer;
            if (++this.ticks % this.lookEvery === 0) {
                const found = await this.measure();
                if (timer !== this.timer)
                    return;
                if (found)
                    this.judge(found);
            }
            this.fill();
        }
        judge(found) {
            this.reason = strain(found);
            this.seen = this.reason ? this.seen + 1 : 0;
            this.calm = this.reason || (found.cpu ?? 0) > CALM ? 0 : this.calm + 1;
            if (this.seen >= this.strikes)
                this.lower();
            else if (this.calm >= this.patience)
                this.raise();
        }
        count() {
            return this.all().filter((c) => ['connecting', 'live'].includes(this.state(c))).length;
        }
        lower() {
            if (this.now() < this.graceUntil)
                return;
            this.seen = Math.max(0, this.strikes - 3);
            const running = this.count();
            const fewer = this.pausable().slice(0, Math.max(0, Math.min(Math.ceil(running / 6), running - LEAST)));
            if (running >= FEWEST)
                this.keep(this.waiting.splice(0), this.reason);
            if (!fewer.length)
                return;
            if (this.now() - this.raisedAt < 90000)
                this.patience = Math.min(200, this.patience * 2);
            this.keep(fewer.reverse(), this.reason, true);
        }
        raise() {
            this.calm = 0;
            this.held = this.held.filter((c) => this.state(c) === 'waiting');
            if (this.now() - this.raisedAt > 1800000)
                this.patience = this.calmLooks;
            const running = this.count();
            const more = Math.min(Math.ceil(running / 6) || 1, this.limit - running);
            if (this.waiting.length || !this.held.length || more <= 0)
                return;
            this.raisedAt = this.now();
            this.waiting = this.held.splice(0, more);
        }
        keep(cameras, reason, first = false) {
            if (!cameras.length)
                return;
            this.held = first ? [...cameras, ...this.held] : [...this.held, ...cameras];
            this.hold(cameras, reason);
        }
        fill() {
            this.waiting = this.waiting.filter((c) => this.state(c) === 'waiting');
            const states = this.all().map((c) => [c, this.state(c)]);
            let running = states.filter(([, s]) => s === 'connecting' || s === 'live').length;
            let connecting = states.filter(([c, s]) => s === 'connecting' && this.now() - (this.started.get(c) ?? -Infinity) < this.slowMs).length;
            while (this.waiting.length) {
                if (running >= this.limit)
                    return this.keep(this.waiting.splice(0), 'limit');
                if (running >= FEWEST && this.reason)
                    return;
                if (connecting >= this.atOnce)
                    return;
                const camera = this.waiting.shift();
                this.started.set(camera, this.now());
                this.start(camera);
                running++;
                connecting++;
            }
        }
    }
    return { computerLimit, strain, Starter };
});
