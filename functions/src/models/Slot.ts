import mongoose, { Schema, Document, Model } from "mongoose";
import { IUser } from "./User.js";
import { ILand } from "./Land.js";

// Interface TypeScript pour Slot
export interface ISlot extends Document {
    day: Date;
    startHour: number;
    endHour?: number;
    start?: Date;
    end?: Date;
    playerInitiator: mongoose.Types.ObjectId;
    playerSelection: mongoose.Types.ObjectId[];
    openToPublic: boolean;
    type: string;
    land?:mongoose.Types.ObjectId;
    lands?: [mongoose.Types.ObjectId];
    weatherCondition ?: string;
}


export interface ISlotPopulated extends Document {
    day: Date;
    startHour: number;
    endHour?: number;
    start?: Date;
    end?: Date;
    openToPublic: boolean;
    type: string;
    land: ILand;
    lands:ILand[];
    playerInitiator: IUser;
    playerSelection: IUser[];
    weatherCondition ?: string;
}


export interface ISlotPopulatedWithLand extends Document{
    day: Date;
    startHour : number;
    openToPublic: boolean;
    type: string;
    land:ILand
    playerInitiator: IUser;
    playerSelection: IUser[];
}


// Définition du schéma Mongoose
const SlotSchema: Schema<ISlot> = new Schema(
    {
        day: { type: Date, required: true },
        startHour: { type: Number, required: true },
        endHour: { type: Number },
        start: { type: Date },
        end: { type: Date },
        playerInitiator: { type: Schema.Types.ObjectId, ref: "User", required: true },
        playerSelection: [{ type: Schema.Types.ObjectId, ref: "User" }],
        openToPublic: { type: Boolean, default: true },
        type: { type: String, required: true },
        land:{ type: Schema.Types.ObjectId, ref: "Land"  },
        lands: [{ type: Schema.Types.ObjectId, ref: "Land" }],
    },
    { timestamps: true }
);

// **Modèle Mongoose**
export const Slot: Model<ISlot> = mongoose.model<ISlot>("Slot", SlotSchema);

