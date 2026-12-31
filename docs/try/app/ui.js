(function () {
    const cleanError = (err) => String(err?.message || err || '').replace(/^Error invoking remote method '[^']+': (Error: )?/, '');
    const host = () => document.getElementById('toasts');
    function toast(message, { kind = 'info', icon, timeout = 3200 } = {}) {
        const el = document.createElement('div');
        el.className = `toast ${kind}`;
        el.setAttribute('role', kind === 'error' ? 'alert' : 'status');
        const name = icon || (kind === 'error' ? 'warning' : kind === 'success' ? 'checkmark' : 'info');
        el.append(window.Icon(name));
        const text = document.createElement('span');
        text.textContent = message;
        el.append(text);
        host().append(el);
        requestAnimationFrame(() => el.classList.add('in'));
        const remove = () => {
            el.classList.remove('in');
            el.classList.add('out');
            setTimeout(() => el.remove(), 320);
        };
        const t = setTimeout(remove, timeout);
        el.addEventListener('click', () => {
            clearTimeout(t);
            remove();
        });
        return remove;
    }
    async function confirm({ message, detail, confirmLabel = 'OK', destructive = false }) {
        try {
            return await window.hub.confirm({ message, detail, confirmLabel, destructive });
        }
        catch {
            return window.confirm([message, detail].filter(Boolean).join('\n\n'));
        }
    }
    async function alert({ message, detail, kind = 'info' }) {
        try {
            await window.hub.alert({ message, detail, kind });
        }
        catch {
            window.alert([message, detail].filter(Boolean).join('\n\n'));
        }
    }
    async function menu(items, at) {
        try {
            return await window.hub.popupMenu(items, at);
        }
        catch {
            return null;
        }
    }
    window.ui = { toast, confirm, alert, menu, cleanError };
})();
