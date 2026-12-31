(function (root, factory) {
    const api = factory();
    if (typeof module !== 'undefined' && module.exports)
        module.exports = api;
    else
        root.EventGroups = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
    function groupEvents(events, windowMs = 5 * 60 * 1000) {
        const sorted = events.slice().sort((a, b) => b.start - a.start);
        const groups = [];
        const latestByCamera = new Map();
        for (const event of sorted) {
            const cameraKey = JSON.stringify([event.deviceId, event.channel]);
            const current = latestByCamera.get(cameraKey);
            if (current &&
                current.items[0].start - event.start <= windowMs) {
                current.items.push(event);
            }
            else {
                const group = { deviceId: event.deviceId, channel: event.channel, items: [event] };
                groups.push(group);
                latestByCamera.set(cameraKey, group);
            }
        }
        return groups;
    }
    return { groupEvents };
});
