import multer, {StorageEngine} from "multer";
import { GridFsStorage } from "multer-gridfs-storage";
import crypto from "crypto";
import { Request } from "express";
import dotenv from "dotenv";
dotenv.config();

interface FileInfo {
    filename: string;
    bucketName: string;
}

const generateFileInfo = (
    req: Request,
    file: Express.Multer.File
): Promise<FileInfo> => {
    return new Promise<FileInfo>((resolve, reject) => {
        if (!file) {
            return reject(new Error("No file provided"));
        }
        crypto.randomBytes(16, (err, buf) => {
            if (err) {
                return reject(err);
            }
            const mimeTypeParts = file.mimetype.split("/");
            const extension = mimeTypeParts.length > 1 ? `.${mimeTypeParts[1]}` : "";
            const filename = `${buf.toString("hex")}${extension}`;
            const fileInfo: FileInfo = {
                filename,
                bucketName: "uploads",
            };
            resolve(fileInfo);
        });
    });
};

const mongoURI = process.env.MONGO_URI || "";
const storage = new GridFsStorage({
    url: mongoURI,
    // Cast generateFileInfo to any to bypass the type incompatibility
    file: generateFileInfo as any,
});

const upload = multer({
    storage : storage as unknown as StorageEngine,
    limits: { fileSize: 100 * 1024 * 1024 }, // Limit to 100 MB
});

export default upload;