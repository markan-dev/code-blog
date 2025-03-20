export const apiConfig = {
    get: {
        userDetails: "/user",
        createPost: "/post/create",
        editPost: "/post/edit/",
        explore: "/post/explore",
        home: "/",
        logIn: "/user/log_in",
        register: "/user/register",
        postDetails: "/post/details/",
        postList: "/posts",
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
