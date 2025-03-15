const path = require("path");
const config = require("../config.cjs");
const jsonDB = require("./json/db.cjs");

const connect = new jsonDB(path.join(__dirname, "../", config.db.path));

module.exports = {
    connect,
};
