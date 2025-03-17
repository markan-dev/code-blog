import dotenv from "dotenv";

dotenv.config();

const sslConfig = {
    certPath: process.env.SSL_CERT_PATH,
    keyPath: process.env.SSL_KEY_PATH,
};

export default sslConfig;
