const fs = require("fs");

class jsonDB {
    #db;
    #sync;

    constructor(dbPath) {
        fs.readFile(dbPath, (err, data) => {
            if (err) console.error(err);
            this.#db = JSON.parse(data);
        });
        this.#sync = () => {
            fs.writeFile(dbPath, JSON.stringify(this.#db, null, 4), (err) => {
                if (err) console.error(err);
            });
        };
    }

    select(...fieldNames) {
        return new Select(this.#db, fieldNames);
    }

    insertInto(tableName) {
        return new InsertInto(this.#db[tableName], this.#sync);
    }

    deleteFrom(tableName) {
        return new DeleteFrom(this.#db[tableName], this.#sync);
    }

    update(tableName) {
        return new Update(this.#db[tableName], this.#sync);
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
    #rawDb;
    #fieldNames;

    constructor(rawDb, fieldNames) {
        this.#rawDb = rawDb;
        this.#fieldNames = fieldNames;
    }

    from(tableName) {
        return new SelectFrom(this.#rawDb, this.#fieldNames, tableName);
    }
}

class SelectFrom {
    #rawDb;
    #fieldNames;
    #rows;

    constructor(rawDb, fieldNames, tableName) {
        this.#rawDb = rawDb;
        this.#fieldNames = fieldNames;
        this.#rows = this.#rawDb[tableName];
    }

    leftJoin(tableName, foreignKey) {
        this.#rows.forEach((r) =>
            r ? { ...r, ...this.#rawDb[tableName][r[foreignKey]] } : null,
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

module.exports = {
    jsonDB,
};
