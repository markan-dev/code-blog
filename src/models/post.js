import { connect } from "../../app.js";

function findQuery(queryFilter) {
    return connect
        .select("*")
        .from("posts")
        .leftJoin("users", "authorId")
        .where(queryFilter);
}

export function find(queryFilter) {
    return findQuery(queryFilter).fetch_all();
}

export function findOne(queryFilter) {
    return findQuery(queryFilter).fetch_one();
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
        .set(values)
        .where((r) => r.id === id);
}

export async function create(values) {
    return await connect.insertInto("posts").values(values);
}

export async function deleteById(id) {
    return await connect.deleteFrom("posts").where((r) => r.id === id);
}
