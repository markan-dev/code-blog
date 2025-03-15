const { HttpError } = require("./error.cjs");

function validateId(id) {
    const isValid = !isNaN(id);
    return {
        isValid,
        err: isValid ? null : new HttpError(400, "Invalid ID format."),
    };
}

function getEmptyFieldNames(fields) {
    return Object.entries(fields)
        .filter(([_, v]) => !v)
        .map(([n, _]) => n);
}

function validateFields(fields) {
    const emptyFields = getEmptyFieldNames(fields);
    const isValid = emptyFields.length === 0;
    return {
        isValid,
        err: isValid
            ? null
            : new HttpError(400, `Fields missing: ${emptyFields.join(", ")}.`),
    };
}

module.exports = {
    validateId,
    validateFields,
};
