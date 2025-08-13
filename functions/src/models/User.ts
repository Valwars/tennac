import mongoose, { Schema, Document, Model } from 'mongoose';
import { ISlotPopulatedWithLand} from "./Slot.js";

// Définition de l'interface TypeScript pour l'utilisateur
export interface IUser extends Document {
   // username: string;
    firstName: string;
    lastName: string;
    email: string;
    gender?: string;
    isAccountVerified: boolean;
    phone?: string;
    password: string;
    sports: Record<string, Record<string, string>>;
    isLookingForPartner: boolean;
    description: string;
    profilePicture?: string;
    isInterestedSlots: string[];
    isAdmin: boolean;
    isUserInFavorite ?: boolean;
    isUserReported ?: boolean;
    isUserInGroup ?: boolean;
    isUserInAPendingSlot ? :boolean;
    pendingSlot? : ISlotPopulatedWithLand;
    history? : ISlotPopulatedWithLand[];
    blacklisted ?: boolean;
}

// Définition du schéma Mongoose
const UserSchema: Schema<IUser> = new Schema({
    firstName: { type: String, required: true },
    lastName: { type: String, required: true },
    email: { type: String, required: true, unique:true }, // ext player ?
    gender: { type: String, required: false },
    isAccountVerified: { type: Boolean, default: false },
    phone: { type: String, required: false },
    password: { type: String, required: true },
    sports: {
        type: Map,
        of: {
            type: Map,
            of: String,
        },
        default: {},
    },
    isLookingForPartner: { type: Boolean, default: false },
    description: { type: String, default: '' },
    profilePicture: { type: String, default: '' },
    isInterestedSlots: { type: [String], default: [] },
    isAdmin: { type: Boolean, default: false },
    blacklisted : { type: Boolean, default: false },
}, { timestamps: true });



// Création et export du modèle Mongoose
const UserModel: Model<IUser> = mongoose.model<IUser>('User', UserSchema);
export default UserModel;
