import { createAlert, displayErrorAlert } from "./utils.js";

const logOutPath = "/user/log_out";

Array.from(document.getElementsByTagName("a"))
    .filter((a) => new URL(a.href).pathname === logOutPath)
    .forEach((a) =>
        a.addEventListener("click", (e) => {
            e.preventDefault();
            fetch(logOutPath, { method: "get" })
                .then((res) => {
                    if (res.status === 200) {
                        createAlert("Logged out", "success");
                        window.location.reload();
                    } else {
                        displayErrorAlert(res);
                    }
                })
                .catch(console.error);
        }),
    );
