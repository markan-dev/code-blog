import dotenv from "dotenv";

dotenv.config();

const uploadsConfig = {
    allowedMimeTypes: process.env.ALLOWED_MIME_TYPES.split(","),
    fileSizeLimit: parseInt(process.env.FILE_SIZE_LIMIT, 10),
    postImageLimit: parseInt(process.env.POST_IMAGE_LIMIT, 10),
};

export default uploadsConfig;
