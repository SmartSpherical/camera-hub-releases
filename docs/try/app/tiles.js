(function () {
    const P = window.Tile.prototype;
    const tiles = (window.DemoTiles = new Map());
    P.resetMedia = function () {
        this.teardownMedia();
        this.setPlaying(false);
        tiles.set(this.streamKey, this);
        queueMicrotask(() => this.streamKey && tiles.set(this.streamKey, this));
    };
    P.teardownMedia = function () {
        this.keepLastPicture();
        if (this.video.srcObject) {
            this.video.srcObject.getTracks().forEach((t) => t.stop());
            this.video.srcObject = null;
        }
        if (this.playing)
            this.setPlaying(false);
    };
    P.showFeed = function (canvas) {
        const v = this.video;
        v.srcObject = canvas.captureStream(30);
        v.play().catch(() => { });
        this.lastData = this.firstData = Date.now();
        clearInterval(this.demoAlive);
        this.demoAlive = setInterval(() => (this.video.srcObject === null ? clearInterval(this.demoAlive) : (this.lastData = Date.now())), 1000);
        const ready = () => {
            if (this.playback)
                this.playbackBase = v.currentTime;
            this.setPlaying(true);
            this.playedAt = Date.now();
            this.worked = true;
            this.failing = false;
            this.setStatus(null);
        };
        if (v.readyState >= 2)
            ready();
        else
            v.addEventListener('loadeddata', ready, { once: true });
    };
    const stop = P.stopStream;
    P.stopStream = function (options) {
        tiles.delete(this.streamKey);
        return stop.call(this, options);
    };
})();
