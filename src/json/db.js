import { readFileSync, writeFile } from "fs";

class jsonDB {
    #db;
    #sync;

    constructor(dbPath) {
        const fileBuffer = readFileSync(dbPath);
        this.#db = fileBuffer.length ? JSON.parse(fileBuffer) : {};
        this.#sync = () => {
            writeFile(dbPath, JSON.stringify(this.#db, null, 4), (err) => {
                if (err) {
                    console.error(err);
                }
            });
        };
    }

    #getTable(tableName) {
        return (this.#db[tableName] ??= []);
    }

    select(...fieldNames) {
        return new Select(this.#getTable.bind(this), fieldNames);
    }

    insertInto(tableName) {
        return new InsertInto(this.#getTable(tableName), this.#sync);
    }

    deleteFrom(tableName) {
        return new DeleteFrom(this.#getTable(tableName), this.#sync);
    }

    update(tableName) {
        return new Update(this.#getTable(tableName), this.#sync);
    }
}

function select(fieldNames, table) {
    return fieldNames.includes("*")
        ? table
        : table.map((r) => filterObj(r, fieldNames));
}

function createTable(rawTable) {
    return Object.entries(rawTable)
        .filter(([_, r]) => r)
        .map(([id, f]) => {
            return { ...f, id: parseInt(id) };
        });
}

function filterObj(obj, keys) {
    return Object.fromEntries(
        keys
            .map((e) => [e, null])
            .concat(Object.entries(obj).filter(([k, _]) => keys.includes(k))),
    );
}

class Select {
    #tableGetter;
    #fieldNames;

    constructor(tableGetter, fieldNames) {
        this.#tableGetter = tableGetter;
        this.#fieldNames = fieldNames;
    }

    from(tableName) {
        return new SelectFrom(this.#tableGetter, this.#fieldNames, tableName);
    }
}

class SelectFrom {
    #tableGetter;
    #fieldNames;
    #rows;

    constructor(tableGetter, fieldNames, tableName) {
        this.#tableGetter = tableGetter;
        this.#fieldNames = fieldNames;
        this.#rows = this.#tableGetter(tableName);
    }

    leftJoin(tableName, foreignKey) {
        this.#rows.forEach((r) =>
            r ? { ...r, ...this.#tableGetter(tableName)[r[foreignKey]] } : r,
        );
        return this;
    }

    fetch_all() {
        return select(this.#fieldNames, createTable(this.#rows));
    }

    fetch_one() {
        return this.fetch_all()[0];
    }

    where(predicate) {
        return new SelectFromWhere(this.#fieldNames, this.#rows, predicate);
    }
}

class SelectFromWhere {
    #fieldNames;
    #rows;
    #predicate;

    constructor(fieldNames, rows, predicate) {
        this.#fieldNames = fieldNames;
        this.#rows = rows;
        this.#predicate = predicate;
    }

    fetch_all() {
        return select(
            this.#fieldNames,
            createTable(this.#rows).filter(this.#predicate),
        );
    }

    fetch_one() {
        return this.fetch_all()[0];
    }
}

class InsertInto {
    #rawTable;
    #sync;

    constructor(rawTable, sync) {
        this.#rawTable = rawTable;
        this.#sync = sync;
    }

    values(...rows) {
        this.#rawTable.push(...rows);
        this.#sync();
        return {
            affectedRows: rows.length,
            insertId: rows.length === 1 ? this.#rawTable.length - 1 : null,
        };
    }
}

class DeleteFrom {
    #rawTable;
    #sync;

    constructor(rawTable, sync) {
        this.#rawTable = rawTable;
        this.#sync = sync;
    }

    where(predicate) {
        let affectedRows = 0;
        createTable(this.#rawTable).forEach((r) => {
            if (predicate(r)) {
                this.#rawTable[r.id] = null;
                ++affectedRows;
            }
        });
        this.#sync();
        return { affectedRows };
    }
}

class Update {
    #rawTable;
    #sync;

    constructor(rawTable, sync) {
        this.#rawTable = rawTable;
        this.#sync = sync;
    }

    set(obj) {
        return new UpdateSet(this.#rawTable, this.#sync, obj);
    }
}

class UpdateSet {
    #rawTable;
    #sync;
    #obj;

    constructor(rawTable, sync, obj) {
        this.#rawTable = rawTable;
        this.#sync = sync;
        this.#obj = obj;
    }

    where(predicate) {
        let affectedRows = 0;
        createTable(this.#rawTable).forEach((r) => {
            if (predicate(r)) {
                Object.assign(this.#rawTable[r.id], this.#obj);
                ++affectedRows;
            }
        });
        this.#sync();
        return { affectedRows };
    }
}

export default jsonDB;
