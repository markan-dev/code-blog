import { join } from "path";
import db from "../config/db.js";
import jsonDB from "./json/db.js";

const connect = new jsonDB(join(import.meta.dirname, "../", db.path));

export default connect;
