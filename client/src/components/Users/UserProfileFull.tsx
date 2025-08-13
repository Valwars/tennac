import { Circle, Loader2, Mail, Phone } from "lucide-react";
import { IUser } from "../../../../functions/src/models/User.ts";
import FavoriteButton from "@/components/Users/Functions/FavoriteButton.tsx";
import GroupBtn from "@/components/Users/Functions/Groups/GroupBtn.tsx";
import { useUserContext } from "@/provider/UserProvider.tsx";
import SlotHeader from "@/components/Slot/Header.tsx";
import { formatDate, formatHour } from "@/utils/dateFormat.ts";
import UserSimpleCard from "@/components/Users/UserSimpleCard.tsx";
import IconButton from "@/components/IconButton/IconButton.tsx";
import slotsService from "@/services/slots";
import { toast } from "react-toastify";
import sportsService from "@/services/sports";
import ReportUser from "@/components/Users/Functions/ReportUser.tsx";
import adminServices from "@/services/admin";
import {useQueryClient} from "@tanstack/react-query";
import authService from "@/services/auth";
const prodURL = import.meta.env.PROD;
const devURL = import.meta.env.VITE_API_URL;

const  baseURL = (prodURL? '/api' : devURL) + "/complete";


const UserProfileFull = ({ user }: { user: IUser }) => {
    const { user: loggedUser } = useUserContext();
    const isUserLoggedPage = loggedUser?._id === user?._id;
    const { data: sports, isLoading } = sportsService.useFetchSports();
    const blackList = adminServices.useBlackListUser();
    const queryClient = useQueryClient();
    const handleBlackList = async() => {
        if(!loggedUser?.isAdmin) return;
        const isBlacklisted = user.blacklisted;
        const confirmMessage = isBlacklisted
            ? "Êtes-vous sûr de vouloir débloquer cet utilisateur ? Il pourra à nouveau effectuer des réservations."
            : "Êtes-vous sûr de vouloir blacklister cet utilisateur ? Il ne pourra plus effectuer de réservation.";

        if (window.confirm(confirmMessage)) {
            await blackList.mutateAsync(user._id as string);
           await  queryClient.invalidateQueries({ queryKey: ["user-details", user._id] });
        }

    };
    if (!user) return null;

    const joinSlot = slotsService.useJoinSlot();
    const handleAskToJoin = () => {
        if (user.pendingSlot && !joinSlot.isPending) {
            const key = `askToJoin_${user.pendingSlot._id}`;
            const lastRequest = localStorage.getItem(key);
            const now = new Date().getTime();
            const fourHoursInMs = 4 * 60 * 60 * 1000;

            if (lastRequest && now - parseInt(lastRequest, 10) < fourHoursInMs) {
                toast.info("Vous devez attendre avant de faire une nouvelle demande.");
                return;
            }

            localStorage.setItem(key, now.toString());
            joinSlot.mutate(user.pendingSlot._id as string);
        }
    };


    const askForVerification = authService.useAskForVerification();
    const handleAskForVerification = async () => {
        if (askForVerification.isPending) return;
        await askForVerification.mutateAsync();
    };
    return (
        <>
            <div className={"p-4"}>
                <section className={"flex w-full justify-between items-start"}>
                    <div className={"flex gap-6 flex-col sm:flex-row"}>
                        {user.profilePicture ? (
                            <img
                            src={baseURL + "/" + user.profilePicture}
                            className={"rounded-full bg-gray-200 w-[130px] h-[130px]  object-center object-cover shadow"}/>
                        ) :(
                                <div className={"rounded-full bg-gray-200 w-[130px] h-[130px]"} />
                        )}

                        <div className={"flex flex-col gap-2"}>
                            <div className={"flex flex-col gap-2 text-lg font-semibold "}>
                                <h1 className={"font-bold !text-4xl"}>
                                    {user.firstName + " " + user.lastName}
                                </h1>
                            </div>
                            <p>{user.description}</p>
                            <section className={"mt-4"}>
                                <h3 className={"font-semibold text-xl"}>Informations sportives</h3>

                                {isLoading ? (
                                    <p className="text-gray-500">Chargement des sports...</p>
                                ) : user.sports && Object.keys(user.sports).length > 0 ? (
                                    <div className="flex gap-3 mt-1 space-y-4">
                                        {Object.entries(user.sports).map(([sportId, sportData]: [string, any]) => {
                                            const sportName =
                                                sports?.find((sport: any) => sport._id === sportId)?.name ||
                                                "Sport inconnu";

                                            return (
                                                <div key={sportId} className="h-fit border p-4 rounded-md shadow-sm">
                                                    <h4 className="text-lg font-semibold">🏅 {sportName}</h4>
                                                    <ul className="mt-1 text-sm text-gray-700 flex flex-col gap-1">
                                                        {sportData.ranks && (
                                                            <li>
                                                                <strong>Classement :</strong> {sportData.ranks}
                                                            </li>
                                                        )}
                                                        {sportData.levels && (
                                                            <li>
                                                                <strong>Niveau :</strong> {sportData.levels}
                                                            </li>
                                                        )}
                                                        {sportData.interested === "true" &&
                                                            sportData.matchTypes && (
                                                                <li className={"flex flex-row gap-1 items-center "}>
                                                                    <Circle color={"orange"} fill={"orange"} size={16} />
                                                                    Cherche des joueurs pour un match{" "}
                                                                    <strong>{sportData.matchTypes}</strong>
                                                                </li>
                                                            )}
                                                    </ul>
                                                </div>
                                            );
                                        })}
                                    </div>
                                ) : (
                                    <p className="text-gray-500">Aucune information sportive disponible.</p>
                                )}
                            </section>
                        </div>
                    </div>

                    {!isUserLoggedPage && (
                        <div className={"flex flex-row gap-4 lg:gap-12 items-center"}>
                            {loggedUser && loggedUser.isAdmin && (
                                <button
                                    disabled={blackList.isPending}
                                    onClick={handleBlackList}
                                    className={`px-4 py-2 rounded-md mt-2 ${
                                        user.blacklisted ? "bg-green-500" : "bg-red-500"
                                    } text-white`}
                                >
                                    {blackList.isPending ? "Chargement..." : user.blacklisted ? "Déblacklister" : "Blacklister"}
                                </button>
                            )}
                            <FavoriteButton userId={user._id as string} isAlreadyFav={user.isUserInFavorite ?? false} />
                            <GroupBtn user={user} />
                        </div>
                    )}
                </section>

                <section className={"mt-12"}>
                    <div className={"flex justify-between items-start"}>
                        <div>
                            {loggedUser && !loggedUser.isAccountVerified && (
                                <div className={"flex flex-row gap-2 items-center mb-4"}>
                                    <p>Votre compte n'est pas vérifié.</p>
                                    <button className={"text-blue-500 underline"}
                                    disabled={askForVerification.isPending}
                                            onClick={handleAskForVerification}
                                    >
                                        {askForVerification.isPending ? "Chargement...": "Redemander un mail de vérification"}
                                    </button>
                                </div>
                            )}
                            <h3 className={"font-semibold text-xl"}>Me contacter</h3>
                            <div className={"flex gap-6 items-center mt-2 text-sm"}>
                                <div className={"flex flex-row gap-2 cursor-pointer items-center"}>
                                    <Mail/> {user.email}
                                </div>

                                {user.phone && <div className={"flex flex-row gap-2 cursor-pointer items-center"}>
                                    <Phone/> {user.phone}
                                </div>}
                            </div>
                        </div>
                        {!isUserLoggedPage && <ReportUser user_id={user._id as string} isAlreadyReported={user.isUserReported ?? false}/>}
                    </div>

                </section>

                {user.pendingSlot && user.pendingSlot.land && (
                    <section className={"mt-12"}>
                        <h3 className={"font-semibold text-xl flex flex-row gap-2 mb-2"}>
                            <Circle color={"orange"} fill={"orange"} />
                            Réservation en cours, {user.pendingSlot.openToPublic ? "ouverte au public." : "fermée au public."}
                        </h3>

                        <div className={"p-3 rounded border border-gray-200"}>
                            <SlotHeader
                                land_id={user.pendingSlot._id as string}
                                landName={user.pendingSlot.land.name}
                                hour={user.pendingSlot.land.slotDuration}
                                tags={user.pendingSlot.land.tags}
                            />

                            <h3 className="font-bold text-2xl mt-6">
                                Réservation le{" "}
                                <span className="text-primary">{formatDate(user.pendingSlot.day.toString())}</span> à{" "}
                                <span className="text-primary">{formatHour(user.pendingSlot.startHour)}</span> avec,
                            </h3>

                            <div className={"flex flex-wrap gap-2 mt-2"}>
                                <UserSimpleCard user={user.pendingSlot.playerInitiator} isLink={true} key={user.pendingSlot.playerInitiator._id as string} />
                                {user.pendingSlot.playerSelection.map((player) => (
                                    <UserSimpleCard user={player} isLink={true} key={player._id as string} />
                                ))}
                            </div>

                            {!user.isUserInAPendingSlot &&
                                user.pendingSlot.openToPublic &&
                                user.pendingSlot.playerInitiator._id !== user._id &&
                                !user.pendingSlot.playerSelection.map((player) => player._id).includes(user._id) && (
                                    <IconButton
                                        onClick={() => handleAskToJoin()}
                                        className="mx-auto font-semibold border border-tag rounded-md px-4 py-3 mt-4 bg-tag text-white"
                                    >
                                        {joinSlot.isPending ? <Loader2 className="animate-spin" /> : "Demander à rejoindre"}
                                    </IconButton>
                                )}
                        </div>
                    </section>
                )}

                {/* Historique des anciennes réservations */}
                {user.history && user.history.length > 0 && (
                    <section className={"mt-12"}>
                        <h3 className={"font-semibold text-xl"}>Historique des réservations</h3>
                        <div className="flex flex-col gap-4 mt-1">
                            {user.history.map((slot) => (
                                <div key={slot._id as string} className="p-3 rounded border border-gray-200 shadow-sm">
                                    <SlotHeader
                                        land_id={slot.land._id as string}
                                        landName={slot.land.name} hour={slot.land.slotDuration} tags={slot.land.tags} />
                                    <h3 className="font-bold text-2xl mt-6">
                                        Réservation le{" "}
                                        <span className="text-primary">{formatDate(slot.day.toString())}</span> à{" "}
                                        <span className="text-primary">{formatHour(slot.startHour)}</span> avec,
                                    </h3>

                                    <div className={"flex flex-wrap gap-2 mt-2"}>
                                        <UserSimpleCard user={slot.playerInitiator} isLink={true} key={slot.playerInitiator._id as string} />
                                        {slot.playerSelection.map((player) => (
                                            <UserSimpleCard user={player} isLink={true} key={player._id as string} />
                                        ))}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </section>
                )}
            </div>
        </>
    );
};

export default UserProfileFull;