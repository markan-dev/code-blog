import { createStore } from "./create-store.js";

class jsonDB {
    #store;
    #sync;

    constructor(filePath) {
        const { store, sync } = createStore(filePath);
        this.#store = store;
        this.#sync = sync;
    }

    #getTable(tableName) {
        return (this.#store[tableName] ??= []);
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
        .map(([id, f]) => ({ ...f, id: parseInt(id) }));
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
        return new SelectFrom(
            this.#tableGetter,
            this.#fieldNames,
            this.#tableGetter(tableName),
        );
    }
}

class SelectFrom {
    #tableGetter;
    #fieldNames;
    #rows;

    constructor(tableGetter, fieldNames, rows) {
        this.#tableGetter = tableGetter;
        this.#fieldNames = fieldNames;
        this.#rows = rows;
    }

    leftJoin(tableName, foreignKey) {
        return new SelectFrom(
            this.#tableGetter,
            this.#fieldNames,
            this.#rows.map((r) =>
                r
                    ? { ...r, ...this.#tableGetter(tableName)[r[foreignKey]] }
                    : null,
            ),
        );
    }

    *fetch_all() {
        const result = select(this.#fieldNames, createTable(this.#rows));
        for (const row of result) {
            yield row;
        }
    }

    fetch_one() {
        return this.fetch_all().next().value;
    }

    where(queryFilter) {
        const predicate = (r) =>
            Object.entries(queryFilter).every(
                ([fieldName, value]) => r[fieldName] === value,
            );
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

    *fetch_all() {
        const result = select(
            this.#fieldNames,
            createTable(this.#rows).filter(this.#predicate),
        );
        for (const row of result) {
            yield row;
        }
    }

    fetch_one() {
        return this.fetch_all().next().value;
    }
}

class InsertInto {
    #rawTable;
    #sync;

    constructor(rawTable, sync) {
        this.#rawTable = rawTable;
        this.#sync = sync;
    }

    async values(...rows) {
        this.#rawTable.push(...rows);
        await this.#sync();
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

    async where(predicate) {
        let affectedRows = 0;
        createTable(this.#rawTable).forEach((r) => {
            if (predicate(r)) {
                this.#rawTable[r.id] = null;
                ++affectedRows;
            }
        });
        await this.#sync();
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

    async where(predicate) {
        let affectedRows = 0;
        createTable(this.#rawTable).forEach((r) => {
            if (predicate(r)) {
                Object.assign(this.#rawTable[r.id], this.#obj);
                ++affectedRows;
            }
        });
        await this.#sync();
        return { affectedRows };
    }
}

export default jsonDB;
