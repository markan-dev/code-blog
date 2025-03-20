export function filterObject(obj, keys) {
    return Object.fromEntries(
        keys
            .map((e) => [e, null])
            .concat(Object.entries(obj).filter(([k, _]) => keys.includes(k))),
    );
}

export function matchObject(obj, filter) {
    return Object.entries(filter).every(
        ([fieldName, value]) => obj[fieldName] === value,
    );
}
