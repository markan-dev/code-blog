export function filterObject(obj, keys, fillwithNulls) {
    const allFields = fillwithNulls ? keys.map((e) => [e, null]) : [];
    return Object.fromEntries(
        allFields.concat(
            Object.entries(obj).filter(([k, _]) => keys.includes(k)),
        ),
    );
}

export function matchObject(obj, filter) {
    return Object.entries(filter).every(
        ([fieldName, value]) => obj[fieldName] === value,
    );
}
