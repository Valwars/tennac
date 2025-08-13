import mongoose, { Schema, Document, Model } from "mongoose";
import {IUser} from "./User.js";

// Interface TypeScript pour UserReport
export interface IUserReport extends Document {
    fromUser: mongoose.Types.ObjectId;
    toUser: mongoose.Types.ObjectId;
    details: string;

    delete(): Promise<void>;
}

export interface IUserReportPopulated {
    _id: string;
    fromUser: IUser;
    details: string;
    toUser: IUser;
}

// Définition du schéma Mongoose
const UserReportSchema: Schema<IUserReport> = new Schema(
    {
        fromUser: { type: Schema.Types.ObjectId, ref: "User", required: true },
        toUser: { type: Schema.Types.ObjectId, ref: "User", required: true },
        details: { type: String },
    },
    { timestamps: true } // Ajoute `createdAt` et `updatedAt`
);

// **Méthodes du modèle**
UserReportSchema.methods.delete = async function () {
    await this.deleteOne();
};

// **Modèle Mongoose**
export const UserReport: Model<IUserReport> = mongoose.model<IUserReport>("UserReport", UserReportSchema);

