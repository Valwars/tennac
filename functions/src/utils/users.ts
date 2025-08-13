import mongoose, {FilterQuery} from "mongoose";
import User, {  IUser } from "../models/User.js";

/**
 * Crée un nouvel utilisateur.
 * @param userData Données de l'utilisateur à créer.
 * @returns L'utilisateur créé.
 */
export const createUser = async (userData: Partial<IUser>): Promise<IUser> => {

    try {
        const user = new User(userData);
        await user.save();
        return user;
    } catch (error) {
        console.log("error creating user", error);
        throw new Error(`Error creating user: ${(error as Error)}`);
    }
};

/**
 * Récupère un utilisateur par son ID.
 * @param userId ID de l'utilisateur.
 * @returns L'utilisateur trouvé ou `null` si non trouvé.
 */
export const getUserById = async (userId: string): Promise<IUser | null> => {
    try {
        return await User.findById(userId).select("-password").lean();
        // TODO : ALSO RETURN THE CURRENT RESERVATION.
    } catch (error) {
        throw new Error(`Error retrieving user: ${(error as Error).message}`);
    }
};


/**
 * Récupère tous les utilisateurs avec un filtre optionnel.
 * @param filter Filtre MongoDB (ex: { username: "John", isAdmin: true }).
 * @returns Liste des utilisateurs trouvés.
 */
export const getUsers = async (filter: FilterQuery<IUser> = {}): Promise<IUser[]> => {
    try {
        return await User.find(filter).select("-password"); // Exclut le mot de passe pour la sécurité
    } catch (error) {
        throw new Error(`Error retrieving users: ${(error as Error).message}`);
    }
};
/**
 * Met à jour un utilisateur partiellement.
 * @param userId ID de l'utilisateur à mettre à jour.
 * @param updateData Données à modifier.
 * @returns L'utilisateur mis à jour.
 */
export const patchUser = async (userId: string, updateData: Partial<IUser>): Promise<IUser | null> => {
    try {
        const updatedUser = await User.findByIdAndUpdate(userId, updateData, { new: true, runValidators: true });
        if (!updatedUser) throw new Error("User not found");
        return updatedUser;
    } catch (error) {
        throw new Error(`Error updating user: ${(error as Error).message}`);
    }
};

export const getRegisteredMails = async (): Promise<string[]> => {
    try {
        const users: IUser[] = await User.find({}, "email");
        const emails = users.map(user => user.email);

        return emails
    } catch (error) {
        throw new Error(`Error updating user: ${(error as Error).message}`);
    }
};