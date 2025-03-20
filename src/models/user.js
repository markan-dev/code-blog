import { connect } from "../../app.js";

export function findOne(queryFilter) {
    return connect.select("*").from("users").where(queryFilter).fetch_one();
}

export async function create(values) {
    return await connect.insertInto("users").values(values);
}
