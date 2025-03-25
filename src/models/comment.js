import { connect } from "../../app.js";
import { filterObject, matchObject } from "../object.js";

const fields = ["content", "postId", "authorId"];

export function find(filter) {
    return connect
        .select("*")
        .from("comments")
        .leftJoin("users", "authorId")
        .where((r) => matchObject(r, filter))
        .fetch_all();
}

export async function create(values) {
    return await connect
        .insertInto("comments")
        .values(filterObject(values, fields));
}

export async function deleteIf(filter) {
    return await connect
        .deleteFrom("comments")
        .where((r) => matchObject(r, filter));
}
