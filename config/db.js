import dotenv from "dotenv";

dotenv.config();

const dbConfig = {
    path: process.env.DB_PATH,
};

export default dbConfig;
