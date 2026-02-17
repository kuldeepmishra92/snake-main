// RAF Collection - Manages requestAnimationFrame callbacks
export class RAFCollection {
    static callbacks = new Set();

    static add(callback) {
        if (this.callbacks.has(callback)) {
            return false;
        }
        this.callbacks.add(callback);
        return true;
    }

    static remove(callback) {
        return this.callbacks.delete(callback);
    }

    static has(callback) {
        return this.callbacks.has(callback);
    }

    static clear() {
        this.callbacks.clear();
    }

    static get length() {
        return this.callbacks.size;
    }

    static forEach(fn) {
        this.callbacks.forEach(fn);
    }

    static get rafArray() {
        return Array.from(this.callbacks).map((callback) => ({ callback }));
    }
}
