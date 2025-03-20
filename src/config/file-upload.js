import dotenv from "dotenv";

dotenv.config();

const fileUpload = {
    mimeTypeRegex: new RegExp(process.env.MIME_TYPE_REGEX),
    fileSizeLimit: parseInt(process.env.FILE_SIZE_LIMIT, 10),
    postImageLimit: parseInt(process.env.POST_IMAGE_LIMIT, 10),
};

export default fileUpload;
