const path = require("path");
const config = require("../config.json");
const { jsonDB } = require("./json_db.cjs");

const connect = new jsonDB(path.join(__dirname, "../", config.db.path));

module.exports = {
    connect,
};
