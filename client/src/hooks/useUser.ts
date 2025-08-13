import { useState, useEffect } from "react";
import { IUser } from "../../../functions/src/models/User.ts";
import authService from "@/services/auth";

export const useUser = () => {
    const [user, setUser] = useState<IUser | null>(null);
    const { data, isLoading } = authService.useFetchUser();
    useEffect(() => {
        if (!isLoading && data) {
            setUser(data);
        }
    }, [isLoading, data]);

    const logout = () => {
        localStorage.removeItem("token");
        setUser(null);
       window.location.href = "/signin"; // Redirection vers la page de connexion
    };

    return {
        user,
        setUser,
        logout,
        isLoading
    };
};