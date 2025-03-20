import dotenv from "dotenv";

dotenv.config();

const serverConfig = {
    host: process.env.SERVER_HOST,
    port: process.env.SERVER_PORT,
};

export default serverConfig;
