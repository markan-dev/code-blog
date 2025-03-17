import { Store } from "express-session";
import { readFileSync, writeFile } from "fs";
import { HttpError } from "../error.js";

class JsonSessionStore extends Store {
    #sessionStore;
    #sync;

    constructor(sessionStorePath) {
        super();
        const fileBuffer = readFileSync(sessionStorePath);
        this.#sessionStore = fileBuffer.length ? JSON.parse(fileBuffer) : {};
        this.#sync = () => {
            writeFile(
                sessionStorePath,
                JSON.stringify(this.#sessionStore, null, 4),
                (err) => {
                    if (err) {
                        console.error(err);
                    }
                },
            );
        };
    }

    get(sid, callback) {
        callback(null, this.#sessionStore[sid]);
    }

    set(sid, session, callback) {
        this.#sessionStore[sid] = session;
        this.#sync();
        callback(null);
    }

    destroy(sid, callback) {
        delete this.#sessionStore[sid];
        this.#sync();
        callback(null);
    }

    length(callback) {
        callback(null, Object.keys(this.#sessionStore).length);
    }

    clear(callback) {
        this.#sessionStore = {};
        this.#sync();
        callback(null);
    }

    touch(sid, session, callback) {
        const currentSession = this.#sessionStore[sid];
        if (currentSession) {
            currentSession.cookie = session.cookie;
            this.#sync();
            callback(null);
        } else {
            callback(new HttpError(500, "Session not found"));
        }
    }
}

export default JsonSessionStore;
