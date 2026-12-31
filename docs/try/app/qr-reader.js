(function (root, factory) {
    if (typeof module === 'object' && module.exports)
        module.exports = factory(require('jsqr'));
    else
        root.QrReader = factory(root.jsQR);
})(typeof self !== 'undefined' ? self : this, (jsQR) => {
    const PICTURE_SIZES = [1000, 600, 1800, 350];
    const VIDEO_SIZES = [800, 500];
    function fit(width, height, longest) {
        const scale = Math.min(1, longest / Math.max(width, height));
        return [Math.max(1, Math.round(width * scale)), Math.max(1, Math.round(height * scale))];
    }
    function readPixels({ data, width, height }, { inverted = true } = {}) {
        return jsQR(data, width, height, { inversionAttempts: inverted ? 'attemptBoth' : 'dontInvert' })?.data || null;
    }
    let canvas = null;
    function pixels(source, [width, height]) {
        canvas ||= document.createElement('canvas');
        Object.assign(canvas, { width, height });
        const ctx = canvas.getContext('2d', { willReadFrequently: true });
        ctx.fillStyle = '#fff';
        ctx.fillRect(0, 0, width, height);
        ctx.drawImage(source, 0, 0, width, height);
        return ctx.getImageData(0, 0, width, height);
    }
    function readPicture(picture) {
        const tried = new Set();
        for (const longest of PICTURE_SIZES) {
            const size = fit(picture.width, picture.height, longest);
            if (tried.has(size.join()))
                continue;
            tried.add(size.join());
            const text = readPixels(pixels(picture, size));
            if (text)
                return text;
        }
        return null;
    }
    let frame = 0;
    function readVideo(video) {
        if (!video.videoWidth)
            return null;
        const longest = VIDEO_SIZES[frame++ % VIDEO_SIZES.length];
        return readPixels(pixels(video, fit(video.videoWidth, video.videoHeight, longest)), { inverted: false });
    }
    return { fit, readPixels, readPicture, readVideo };
});
