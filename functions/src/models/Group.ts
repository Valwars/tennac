import mongoose, { Schema, Document, Model } from "mongoose";

// Interface TypeScript pour Group
export interface IGroup extends Document {
    users: mongoose.Types.ObjectId[];
    creator: mongoose.Types.ObjectId;
    createdAt: Date;
    updatedAt: Date;
    name: string;
    patch(data: Partial<IGroup>): Promise<IGroup>;
    delete(): Promise<void>;
}

// Définition du schéma Mongoose
const GroupSchema: Schema<IGroup> = new Schema(
    {
        name: { type: String, required: true },
        users: [{ type: Schema.Types.ObjectId, ref: "User", required: true }],
        creator: { type: Schema.Types.ObjectId, ref: "User", required: true },
    },
    { timestamps: true } // Active createdAt et updatedAt automatiquement
);

// **Méthodes du modèle**
GroupSchema.methods.patch = async function (data: Partial<IGroup>) {
    Object.assign(this, data);
    await this.save();
    return this;
};

GroupSchema.methods.delete = async function () {
    await this.deleteOne();
};

// **Modèle Mongoose**
export const Group: Model<IGroup> = mongoose.model<IGroup>("Group", GroupSchema);

