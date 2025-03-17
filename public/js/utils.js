export { onSubmit, createAlert, displayErrorAlert, toggleClass };

const alertContainer = document.getElementById("alert-container");

function createAlert(innerHTML, colorVariant, persistent) {
    const node = document.createElement("div");
    node.classList.add("alert", "text-center", `alert-${colorVariant}`);
    node.innerHTML = innerHTML;
    if (!persistent) {
        node.setAttribute("data-fade", "out");
        node.addEventListener("animationend", node.remove);
    }
    alertContainer.insertAdjacentElement("afterbegin", node);
}

function onSubmit(form, callback) {
    form.addEventListener("submit", (e) => {
        e.preventDefault();
        form.classList.add("was-validated");
        if (!form.checkValidity()) {
            return;
        }
        fetch(form.action, {
            method: form.method,
            body: new FormData(form),
        })
            .then(callback)
            .catch(console.error);
    });
}

function displayErrorAlert(res) {
    res.json()
        .then(({ message }) => {
            createAlert(`Error ${res.status}: "${message}"`, "danger");
        })
        .catch(() => createAlert(`Error ${res.status}`, "danger"));
}

function toggleClass(elements, className, shouldAdd) {
    elements.forEach((element) => {
        if (shouldAdd) {
            element.classList.add(className);
        } else {
            element.classList.remove(className);
        }
    });
}
