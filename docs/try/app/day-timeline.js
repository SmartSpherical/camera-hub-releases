(function (root, factory) {
    const api = factory();
    if (typeof module !== 'undefined' && module.exports)
        module.exports = api;
    else
        root.DayTimeline = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
    const QUARTER = 15 * 60000;
    const LAST = 5000;
    function dayStart(at, days = 0) {
        const d = new Date(at);
        return new Date(d.getFullYear(), d.getMonth(), d.getDate() + days).getTime();
    }
    const dayWindow = (at) => ({ from: dayStart(at), to: dayStart(at, 1) });
    function hourAround(at) {
        const day = dayWindow(at);
        const wanted = Math.min(Math.max(at - day.from - 2 * QUARTER, 0), day.to - day.from - 4 * QUARTER);
        const from = day.from + Math.round(wanted / QUARTER) * QUARTER;
        return { from, to: from + 4 * QUARTER };
    }
    const fraction = (w, at) => Math.min(Math.max((at - w.from) / (w.to - w.from), 0), 1);
    function labels(w, count) {
        if (w.to - w.from <= 3 * 3600000)
            return Array.from({ length: 5 }, (_, i) => w.from + ((w.to - w.from) * i) / 4);
        const d = new Date(w.from);
        return Array.from({ length: count }, (_, i) => i === count - 1 ? w.to : new Date(d.getFullYear(), d.getMonth(), d.getDate(), (24 / (count - 1)) * i).getTime());
    }
    function pick(at, events, { anyTime, near, now, dragged = false }) {
        if (at >= now - near / 2)
            return { live: true };
        const distance = (e) => (at < e.start ? e.start - at : at > e.end ? at - e.end : 0);
        let closest = null;
        for (const e of events) {
            if (e.playable === false || e.start >= now)
                continue;
            const better = closest && (distance(e) - distance(closest) || Math.abs(at - e.start) - Math.abs(at - closest.start));
            if (!closest || better < 0)
                closest = e;
        }
        if (closest && !distance(closest) && (dragged || closest.end - closest.start >= near)) {
            return { at: Math.max(closest.start, Math.min(at, closest.end - LAST)), event: closest };
        }
        if (anyTime)
            return closest && Math.abs(at - closest.start) <= (dragged ? near / 4 : near) ? { at: closest.start, event: closest } : { at, event: null };
        return closest ? { at: closest.start, event: closest } : null;
    }
    function neighbours(events, at) {
        let before = null;
        let after = null;
        for (const e of events) {
            if (e.playable === false)
                continue;
            if (e.start < at && (!before || e.start > before.start))
                before = e;
            if (e.start > at && (!after || e.start < after.start))
                after = e;
        }
        return { before, after };
    }
    function category(event) {
        const label = String(event.label || '');
        if (event.hasHuman || /person|human|people|face/i.test(label))
            return 'person';
        if (/vehicle|parking|\bcar\b/i.test(label))
            return 'vehicle';
        if (!label || /motion|movement|activity/i.test(label))
            return 'motion';
        return 'other';
    }
    const title = (event) => event.label || (event.hasHuman ? 'Person detected' : 'Motion detected');
    return { dayStart, dayWindow, hourAround, fraction, labels, pick, neighbours, category, title };
});
