import { IUser } from "../../../../functions/src/models/User.ts";
import {  CircleMinus, CirclePlus, Mars, Venus} from "lucide-react";
import { Link } from "react-router-dom";


const prodURL = import.meta.env.PROD;
const devURL = import.meta.env.VITE_API_URL;

const  baseURL = (prodURL? '/api' : devURL) + "/complete";


const UserSimpleCard = ({
                            user,
                            selectable,
                            isSelected,
                            onClick,
                            sport = "67bec55932693814badab6e9",
                            isLink = false
                        }: {
    user: IUser;
    selectable?: boolean;
    isSelected?: boolean;
    onClick?: () => void;
    sport?: string;
    isLink?: boolean;
}) => {
    // Déterminer la couleur du genre
    const genderColor = user.gender === "homme" ? "text-blue-500" : user.gender === "femme" ? "text-pink-500" : "text-gray-500";

    // Déterminer le type de match et sa couleur
    const matchType = user.sports?.[sport]?.matchTypes || "Inconnu";



    const content = (
        <>
            {user.profilePicture ? (
                <img src={baseURL + "/" + user.profilePicture} alt="" className={"bg-gray-200 w-[45px] h-[45px] rounded-full object-center object-cover shadow"} />

            ) : (
                <div className={"bg-gray-200 w-[45px] h-[45px] rounded-full"}></div>
            )}

            <div className={"flex items-start flex-col text-left"}>
                <h4 className={"font-medium text-lg mt-1 flex flex-row gap-2 items-center"}>   {user.firstName} {user.lastName}  {user.gender === "homme" && <Mars size={16} className={genderColor} />}
                    {user.gender === "femme" && <Venus size={16} className={genderColor} />}</h4>

                {(user.sports?.[sport] || user.gender) && (
                    <div className={"flex flex-col text-gray-600 text-left"}>

                        {sport && (
                            <>
                                {(user.sports?.[sport]?.ranks || user.sports?.[sport]?.levels) && (
                                    <p> {user.sports[sport].levels + "/"+ user.sports[sport].ranks } </p>
                                )}
                            </>
                        )}

                        {sport && (user.sports?.[sport]?.interested === "true")  && (
                            <p className={"flex flex-row gap-1"}>
                                 En recherche d'un match
                                <p className={`font-bold`} >{matchType}</p>
                            </p>
                        ) }
                    </div>
                )}
            </div>

            {selectable && (
                <div className={"ml-7 my-auto"}>
                    {isSelected ? <CircleMinus size={20} color={"red"} /> : <CirclePlus size={20} />}
                </div>
            )}
        </>
    );

    if (isLink) {
        return (
            <Link
                to={`/user/${user._id}`}
                className={"flex gap-2 pr-6  flex-row border border-gray-200 rounded-lg p-2 hover:shadow transition-all cursor-pointer h-fit"}>
                {content}
            </Link>
        );
    }

    return (
        <button
            onClick={() => selectable && onClick?.()}
            className={"flex gap-2 pr-6  flex-row border border-gray-200 rounded-lg p-2 hover:shadow transition-all cursor-pointer h-fit"}>
            {content}
        </button>
    );
};

export default UserSimpleCard;