import dotenv from "dotenv";

dotenv.config();

const sessionConfig = {
    secret: process.env.SESSION_SECRET,
    storePath: process.env.SESSION_STORE_PATH,
};

export default sessionConfig;
