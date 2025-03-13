export { onSubmit, createAlert, displayErrorAlert };

const errorMessagePrefixes = {
    404: "404 Not found",
    400: "400 Bad Request",
    500: "500 Internal Server Error",
};
const defaultMessage = "An unexpected error occurred.";

function createAlert(message, colorVariant, container) {
    const node = document.createElement("div");
    node.classList.add(
        "alert",
        "d-flex",
        "align-items-center",
        `alert-${colorVariant}`,
    );
    node.setAttribute("data-fade", "out");
    node.textContent = message;
    node.addEventListener("animationend", node.remove);
    container.insertAdjacentElement("afterend", node);
}

function onSubmit(form, callback) {
    form.addEventListener("submit", (e) => {
        e.preventDefault();
        form.classList.add("was-validated");
        if (!form.checkValidity()) return;
        fetch(form.action, {
            method: form.method,
            body: new FormData(form),
        })
            .then(callback)
            .catch(console.error);
    });
}

function displayErrorAlert(res, alertContainer) {
    const messagePrefix = errorMessagePrefixes[res.status];
    if (messagePrefix) {
        return res.json().then(({ message }) => {
            createAlert(
                `${messagePrefix}: ${message}`,
                "danger",
                alertContainer,
            );
        });
    }
    return createAlert(defaultMessage, "danger", alertContainer);
}
