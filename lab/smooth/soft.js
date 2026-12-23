{ const g = HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext = function (k, o) { return g.call(this, k, k === '2d' ? { ...o, willReadFrequently: true } : o) } }
