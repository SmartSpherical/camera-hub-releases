(function (root, factory) {
    const api = factory();
    if (typeof module !== 'undefined' && module.exports)
        module.exports = api;
    else
        root.CameraPlaces = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
    const cameraIds = (device) => (Array.isArray(device?.cameras) ? device.cameras.map((c) => String(c.serial ?? c.id)) : null);
    function cameraMoves(old, now) {
        if (!old || !now)
            return null;
        const place = new Map(now.map((id, i) => [id, i + 1]));
        const moved = old.some((id, i) => place.get(id) !== i + 1) || now.some((id) => !old.includes(id));
        if (!moved)
            return null;
        return (at) => {
            const text = String(at);
            const id = text.startsWith('#') ? text.slice(1) : old[Number(text) - 1];
            if (id === undefined)
                return at;
            return place.get(id) ?? `#${id}`;
        };
    }
    function moveKeys(keys, deviceId, move) {
        const start = `${deviceId}:`;
        return [...new Set([...keys].map((key) => (key.startsWith(start) ? start + move(key.slice(start.length)) : key)))];
    }
    function moveEntries(object, deviceId, move) {
        return Object.fromEntries(Object.entries(object || {}).map(([key, value]) => [moveKeys([key], deviceId, move)[0], value]));
    }
    return { cameraIds, cameraMoves, moveKeys, moveEntries };
});
