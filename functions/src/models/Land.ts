import mongoose, { Schema, Document, Model } from "mongoose";

export interface NewILand {
    name: string;
    tags: string[];
    location: string;
    status: string;
    type: string;
    isAvailable: boolean;
    description: string;
    positionOnMap: {
        lat: number;
        long: number;
    };
    hoursStart: number;
    hoursEnd: number;
    slotDuration : number;
    sport : string;
}
// Interface TypeScript pour Land
export interface ILand extends Document {
    name: string;
    tags: string[];
    location: string;
    status: string;
    type: string;
    isAvailable: boolean;
    description: string;
    positionOnMap: {
        lat: number;
        long: number;
    };
    hoursStart: number;
    hoursEnd: number;
    slotDuration : number;
    sport : mongoose.Types.ObjectId | string;
    update(data: Partial<ILand>): Promise<ILand>;
    delete(): Promise<void>;
}

// Définition du schéma Mongoose
const LandSchema: Schema<ILand> = new Schema(
    {
        name: { type: String, required: true },
        tags: [{ type: String }],
        location: { type: String, required: true },
        status: { type: String, required: true },
        type: { type: String, required: true },
        sport: { type:  Schema.Types.ObjectId, ref: "Sport", required: true },
        isAvailable: { type: Boolean, default: true },
        description: { type: String },
        positionOnMap: {
            lat: { type: Number },
            long: { type: Number},
        },
        hoursStart: { type: Number, required: true },
        hoursEnd: { type: Number, required: true },
        slotDuration: { type: Number, required: true },
    },
    { timestamps: true }
);

// **Méthodes du modèle**
LandSchema.methods.update = async function (data: Partial<ILand>) {
    Object.assign(this, data);
    await this.save();
    return this;
};

LandSchema.methods.delete = async function () {
    await this.deleteOne();
};

// **Modèle Mongoose**
export const Land: Model<ILand> = mongoose.model<ILand>("Land", LandSchema);

