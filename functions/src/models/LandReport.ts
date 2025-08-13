import mongoose, { Schema, Document, Model } from "mongoose";
import {ILand} from "./Land.js";

// Interface TypeScript pour LandReport
export interface ILandReport extends Document {
    fromUser: mongoose.Types.ObjectId;
    toLand: mongoose.Types.ObjectId;
    details: string;

    delete(): Promise<void>;
}
export interface ILandReportPopulated  {
    fromUser: mongoose.Types.ObjectId;
    details: string;
    toLand : ILand;
    _id: string;
}
// Définition du schéma Mongoose
const LandReportSchema: Schema<ILandReport> = new Schema(
    {
        fromUser: { type: Schema.Types.ObjectId, ref: "User", required: true },
        toLand: { type: Schema.Types.ObjectId, ref: "Land", required: true },
        details: { type: String, required: true },
    },
    { timestamps: true } // Ajoute `createdAt` et `updatedAt`
);


// **Méthodes du modèle**
LandReportSchema.methods.delete = async function () {
    await this.deleteOne();
};

// **Modèle Mongoose**
export const LandReport: Model<ILandReport> = mongoose.model<ILandReport>("LandReport", LandReportSchema);

