import { Store } from "express-session";
import { createStore } from "./create-store.js";

class JsonSessionStore extends Store {
    #store;
    #sync;

    constructor(filePath) {
        super();
        const { store, sync } = createStore(filePath);
        this.#store = store;
        this.#sync = sync;
    }

    get(sid, callback) {
        callback(null, this.#store[sid]);
    }

    async set(sid, session, callback) {
        this.#store[sid] = session;
        await this.#sync();
        callback(null);
    }

    async destroy(sid, callback) {
        delete this.#store[sid];
        await this.#sync();
        callback(null);
    }

    length(callback) {
        callback(null, Object.keys(this.#store).length);
    }

    async clear(callback) {
        Object.keys(this.#store).forEach((key) => {
            delete this.#store[key];
        });
        await this.#sync();
        callback(null);
    }
}

export default JsonSessionStore;
