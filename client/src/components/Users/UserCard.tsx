import React from "react";
import { Link } from "react-router-dom";
import { IUser } from "../../../../functions/src/models/User.ts";

interface UserCardProps {
    user: IUser;
    variant?: "link" | "button";
    selected?: boolean;
    onClick?: (player: any) => void;
}

const prodURL = import.meta.env.PROD;
const devURL = import.meta.env.VITE_API_URL;

const  baseURL = (prodURL? '/api' : devURL) + "/complete";

const UserCard: React.FC<UserCardProps> = ({ user, variant = "link", selected = false, onClick }) => {
    const content = (
        <div className="flex gap-3 items-start">
            {user.profilePicture ? (
                <img
                    src={baseURL + "/"  + user.profilePicture}
                    alt={`${user.firstName} ${user.lastName}`}
                    className="rounded w-[60px] h-[60px] object-cover"
                />
            ) : (
                <div className="rounded bg-gray-200 w-[50px] h-[50px]" />
            )}
            <div className="flex flex-col">
                {/* Nom et prénom alignés en haut avec le genre en italique et petit entre parenthèses */}
                <h4 className="font-bold text leading-none">
                    {user.firstName} {user.lastName}{" "}
                    <span className="italic text-xs ml-1">
                        ({user.gender || "Genre non spécifié"})
                    </span>
                </h4>
                {/* Recherche de partenaire */}
                <p className="italic text-xs">
                    {user.isLookingForPartner ? "Recherche un partenaire" : "Ne recherche pas"}
                </p>

            </div>
        </div>
    );

    if (variant === "link") {
        return (
            <Link
                to={`/user/${user._id}`}
                className={`flex items-start ${selected ? "border-2 border-primary rounded" : ""}`}
            >
                {content}
            </Link>
        );
    } else {
        return (
            <button
                onClick={() => onClick?.(user)}
                type="button"
                className={`flex items-start text-left p-2 rounded ${selected ? "border-2 border-primary" : ""}`}
            >
                {content}
            </button>
        );
    }
};

export default UserCard;
