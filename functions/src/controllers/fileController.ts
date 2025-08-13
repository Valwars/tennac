import mongoose from "mongoose";
import Grid from "gridfs-stream";
import { Request, Response } from "express";
import dotenv from "dotenv";
dotenv.config();

let gfs: Grid.Grid;
let gridfsBucket: mongoose.mongo.GridFSBucket;

const conn = mongoose.createConnection(process.env.MONGO_URI as string);

conn.once("open", () => {
    if (!conn.db) {
        throw new Error("Database connection is not open");
    }
    gridfsBucket = new mongoose.mongo.GridFSBucket(conn.db, {
        bucketName: "uploads",
    });
    gfs = Grid(conn.db, mongoose.mongo);
    gfs.collection("uploads");
});

/**
 * Retrieves a complete file from the database.
 * @param req Express request
 * @param res Express response
 */
export const completeFile = async (req: Request, res: Response): Promise<void> => {
    try {
        const file = await gfs.files.findOne({ filename: req.params.filename });
        if (!file) {
            res.status(404).json({ message: "File not found" });
            return;
        }
        // Convert file._id to a mongoose.Types.ObjectId to match the expected type.
        const fileId = new mongoose.Types.ObjectId(file._id);
        const readStream = gridfsBucket.openDownloadStream(fileId);

        // Set cache headers (cache for 30 days)
        const maxAge = 60 * 60 * 24 * 30;
        res.set("Cache-Control", `public, max-age=${maxAge}`);
        res.set("Expires", new Date(Date.now() + maxAge * 1000).toUTCString());

        readStream.pipe(res);
    } catch (error) {
        res.status(500).json({ message: "Error retrieving file", error: (error as Error).message });
    }
};