(function () {
    const locales = window.CameraHubLocales;
    let locale = 'en';
    let dates;
    const attributes = ['title', 'aria-label', 'aria-description', 'placeholder', 'alt'];
    const textSources = new WeakMap();
    const attributeSources = new WeakMap();
    const deviceText = { device: true };
    const optionsFor = (element) => (element?.closest('.settings-body') ? deviceText : undefined);
    function translateNode(node) {
        const current = node.nodeValue;
        const previous = textSources.get(node);
        const original = previous && current === previous.translated ? previous.original : current;
        const leading = /^\s*/.exec(original)[0];
        const trailing = /\s*$/.exec(original)[0];
        const text = original.trim().replace(/\s+/g, ' ');
        if (!text)
            return;
        const translated = locales.translate(text, locale, optionsFor(node.parentElement));
        const output = translated === text ? original : `${leading}${translated}${trailing}`;
        textSources.set(node, { original, translated: output });
        if (output !== current)
            node.nodeValue = output;
    }
    function translateAttribute(element, name) {
        const current = element.getAttribute(name);
        if (!current)
            return;
        let sources = attributeSources.get(element);
        if (!sources) {
            sources = new Map();
            attributeSources.set(element, sources);
        }
        const previous = sources.get(name);
        const original = previous && current === previous.translated ? previous.original : current;
        const translated = locales.translate(original, locale, optionsFor(element));
        sources.set(name, { original, translated });
        if (translated !== current)
            element.setAttribute(name, translated);
    }
    function translateElement(element) {
        if (element.nodeType === Node.TEXT_NODE) {
            translateNode(element);
            return;
        }
        if (element.nodeType !== Node.ELEMENT_NODE && element.nodeType !== Node.DOCUMENT_FRAGMENT_NODE)
            return;
        const walker = document.createTreeWalker(element, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT);
        let node = element.nodeType === Node.ELEMENT_NODE ? element : null;
        while (node || walker.nextNode()) {
            const current = node || walker.currentNode;
            node = null;
            if (current.nodeType === Node.TEXT_NODE) {
                translateNode(current);
            }
            else {
                for (const name of attributes)
                    translateAttribute(current, name);
            }
        }
    }
    const observer = new MutationObserver((records) => {
        for (const record of records) {
            if (record.type === 'characterData')
                translateNode(record.target);
            else if (record.type === 'attributes') {
                const element = record.target;
                translateAttribute(element, record.attributeName);
            }
            else {
                for (const node of record.addedNodes)
                    translateElement(node);
            }
        }
    });
    observer.observe(document.documentElement, {
        attributes: true,
        attributeFilter: attributes,
        characterData: true,
        childList: true,
        subtree: true,
    });
    function setLocale(systemLocale, picked = false) {
        locale = locales.resolveLocale(systemLocale);
        dates = picked ? locale : undefined;
        document.documentElement.lang = locale;
        document.documentElement.dataset.locale = locale;
        translateElement(document.body);
    }
    window.i18n = {
        setLocale,
        t: (value) => locales.translate(value, locale),
        get dates() {
            return dates;
        },
        get locale() {
            return locale;
        },
    };
})();
