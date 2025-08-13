import IconButton from "@/components/IconButton/IconButton.tsx";
import { CircleAlert, Heart, Mail, Phone, UsersRound } from "lucide-react";

const UserProfileSmall = () => {
    return (
        <div className="p-2">

            <section className="mt-3">
                <div className="flex flex-row  gap-5 ml-auto w-fit font-semibold">
                    <IconButton onClick={() => {}} className="text-xs">
                        <Heart className="text-red-500 w-4 h-4" />
                        Favoris
                    </IconButton>
                    <IconButton onClick={() => {}} className="text-xs">
                        <UsersRound className="w-4 h-4" />
                        Groupe
                    </IconButton>
                </div>

                <div className="flex gap-3 items-center">
                    {/* Avatar plus petit */}
                    <div className="rounded-full bg-gray-200 w-[60px] h-[60px] shrink-0" />
                    <div className="flex flex-col gap-1 w-full">
                        <h1 className="!text-2xl font-bold">JoueurX</h1>
                        {/* Infos en plus petit */}
                        <div className="flex flex-row gap-3 text-sm font-semibold">
                            <p>5/10</p>
                            <p>Tryhard</p>
                            <p>Recherche partenaire</p>
                        </div>
                        <p className="text-xs">
                            J'adore le tennis, ça me rend fou malade
                        </p>
                    </div>
                </div>

            </section>

            {/* Contact */}
            <section className="mt-6">
                <div className="flex justify-between items-start">
                    <div>
                        <h3 className="font-semibold text-sm">Me contacter</h3>
                        <div className="flex flex-wrap gap-4 gap-y-2 items-center mt-1 text-xs">
                            <div className="flex flex-row gap-1 cursor-pointer items-center">
                                <Mail className="w-4 h-4" /> valentin.merault@gmail.com
                            </div>
                            <div className="flex flex-row gap-1 cursor-pointer items-center">
                                <Phone className="w-4 h-4" /> +33 07 83 83 01 80
                            </div>
                        </div>
                    </div>
                    <IconButton onClick={() => {}} className="text-xs  font-semibold">
                        <CircleAlert color="red" className="w-4 h-4" />
                        Signaler
                    </IconButton>
                </div>
            </section>

            {/* Créneaux intéressés */}
            <section className="mt-8">
                <h3 className="font-semibold text-sm">
                    Est intéressé par ces créneaux
                </h3>
            </section>
        </div>
    );
};

export default UserProfileSmall;