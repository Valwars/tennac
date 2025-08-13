import {createContext, useContext, ReactNode} from "react";
import {IUser} from "../../../functions/src/models/User.ts";
import {useUser} from "@/hooks/useUser.ts";

interface UserContextProps {
    user: IUser | null;
    setUser: (user: IUser | null) => void;
    logout: () => void;
    isLoading: boolean;
}

const UserContext = createContext<UserContextProps | undefined>(undefined);

export const UserProvider = ({ children }: { children: ReactNode }) => {
    const { user, setUser, logout, isLoading } = useUser();
    return (
        <UserContext.Provider value={{ user, setUser, logout ,isLoading}}>
            {children}
        </UserContext.Provider>
    );
};

export const useUserContext = () => {
    const context = useContext(UserContext);
    if (context === undefined) {
        throw new Error("useUser doit être utilisé dans un UserProvider");
    }
    return context;
};