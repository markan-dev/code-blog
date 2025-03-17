export const apiConfig = {
    get: {
        account: "/account",
        createPost: "/post/create",
        editPost: "/post/edit/",
        explorePosts: "/explore",
        home: "/",
        logIn: "/log_in",
        register: "/register",
        viewPost: "/post/view/",
        yourPosts: "/your_posts",
    },
    post: {
        logOut: "/log_out",
        createPost: "/post",
        logIn: "/log_in",
        register: "/register",
    },
    put: {
        editPost: "/post/",
    },
    delete: {
        deletePost: "/post/",
    },
};

export default apiConfig;
