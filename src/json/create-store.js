import fs from "fs";

export function createStore(filePath) {
    fs.closeSync(fs.openSync(filePath, "a"));
    const buffer = fs.readFileSync(filePath);
    const store = buffer.length ? JSON.parse(buffer) : {};
    return {
        store,
        sync: async () => {
            await fs.promises.writeFile(
                filePath,
                JSON.stringify(store, null, 4),
            );
        },
    };
}
