import { connect } from "../../app.js";
import { filterObject, matchObject } from "../object.js";

const fields = ["title", "iconPath", "content", "authorId"];

function findQuery(filter) {
    return connect
        .select("*")
        .from("posts")
        .leftJoin("users", "authorId")
        .where((r) => matchObject(r, filter));
}

export function find(filter) {
    return findQuery(filter).fetch_all();
}

export function findOne(filter) {
    return findQuery(filter).fetch_one();
}

export function getAll() {
    return connect
        .select("*")
        .from("posts")
        .leftJoin("users", "authorId")
        .fetch_all();
}

export async function updateById(id, values) {
    return await connect
        .update("posts")
        .set(filterObject(values, fields))
        .where((r) => r.id === id);
}

export async function create(values) {
    return await connect
        .insertInto("posts")
        .values(filterObject(values, fields));
}

export async function deleteById(id) {
    return await connect.deleteFrom("posts").where((r) => r.id === id);
}
