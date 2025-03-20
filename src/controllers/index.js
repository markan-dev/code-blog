export async function homeGet(_req, res) {
    res.render("home", {
        disableDefaultTitle: true,
        centerContent: true,
    });
}
