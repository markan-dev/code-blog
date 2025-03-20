import { connect } from "../../app.js";
import { filterObject, matchObject } from "../object.js";

const fields = ["username", "password", "permissionLevel"];

export function findOne(filter) {
    return connect
        .select("*")
        .from("users")
        .where((r) => matchObject(r, filter))
        .fetch_one();
}

export async function create(values) {
    return await connect
        .insertInto("users")
        .values(filterObject(values, fields));
}
