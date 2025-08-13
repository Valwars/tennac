import mongoose, { Schema, Document, Model } from "mongoose";
import {IUser} from "./User.js";

// Interface TypeScript pour Favorites
export interface IFavorites extends Document {
    user: mongoose.Types.ObjectId;
    userFav: mongoose.Types.ObjectId;
    removeFavorite(): Promise<void>;
}
export interface IFavoritesPopulated extends Document {
    user: mongoose.Types.ObjectId;
    userFav: IUser;
}
// Définition du schéma Mongoose
const FavoritesSchema: Schema<IFavorites> = new Schema(
    {
        user: { type: Schema.Types.ObjectId, ref: "User", required: true },
        userFav: { type: Schema.Types.ObjectId, ref: "User", required: true },
    },
    { timestamps: true } // Ajoute `createdAt` et `updatedAt`
);



FavoritesSchema.methods.removeFavorite = async function () {
    await this.deleteOne();
};

// **Modèle Mongoose**
export const Favorites: Model<IFavorites> = mongoose.model<IFavorites>("Favorites", FavoritesSchema);

