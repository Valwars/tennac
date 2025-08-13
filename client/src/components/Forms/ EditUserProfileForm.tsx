import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { IUser } from "../../../../functions/src/models/User.ts";
import sportsService from "@/services/sports";
import authService from "@/services/auth";

const EditUserProfileForm = ({ user, onClose }: { user: IUser; onClose: () => void }) => {
    const { register, handleSubmit, setValue, watch, formState: { errors } } = useForm({
        defaultValues: {
            firstName: user.firstName,
            lastName: user.lastName,
            phone: user.phone || "",
            sports: user.sports || {},
            profilePicture : ""
        }
    });

    const { data: sports, isLoading } = sportsService.useFetchSports();
    const { mutate, isPending: isUpdating, error } = authService.useUpdateUserProfile();

    // Pré-cocher les sports de l'utilisateur
    useEffect(() => {
        if (sports) {
            sports.forEach((sport: any) => {
                if (user.sports?.[sport._id]) {
                    setValue(`sports.${sport._id}.selected`, "true");
                    setValue(`sports.${sport._id}.interested`, user.sports[sport._id].interested || "false");
                    setValue(`sports.${sport._id}.ranks`, user.sports[sport._id].ranks || "");
                    setValue(`sports.${sport._id}.levels`, user.sports[sport._id].levels || "");
                    setValue(`sports.${sport._id}.matchTypes`, user.sports[sport._id].matchTypes || "");
                }
            });
        }
    }, [sports, user.sports, setValue]);

    const onSubmit = (data: any) => {
        // Création d'un objet FormData pour gérer l'image et le reste des données
        const formData = new FormData();
        // Ajout de l'ID utilisateur attendu côté serveur
        formData.append("userId", user._id as string);
        formData.append("firstName", data.firstName);
        formData.append("lastName", data.lastName);
        formData.append("phone", data.phone);
        // Convertir l'objet sports en chaîne JSON
        formData.append("sports", JSON.stringify(data.sports));

        // Ajout de l'image de profil si un fichier a été sélectionné
        if(data.profilePicture && data.profilePicture[0]) {
            formData.append("file", data.profilePicture[0]);
        }
        mutate(formData);
        onClose();
    };

    return (
        <form onSubmit={handleSubmit(onSubmit)} className="p-6 max-w-lg mt-4">
            <h2 className="text-xl font-semibold mb-4">Modifier mon profil</h2>

            {error && <p className="text-red-500 text-sm">{error.message}</p>}

            <button
                type="submit"
                disabled={isUpdating}
                className="bg-blue-500 text-white px-4 py-2 rounded-md w-full mb-6 mt-1"
            >
                {isUpdating ? "Mise à jour..." : "Enregistrer"}
            </button>

            {/* Informations utilisateur */}
            <div className="mb-4">
                <label className="block text-sm font-medium mb-1">Prénom</label>
                <input
                    type="text"
                    {...register("firstName", { required: "Ce champ est requis" })}
                    className="w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                {errors.firstName && <p className="text-red-500 text-sm">{errors.firstName.message}</p>}
            </div>

            <div className="mb-4">
                <label className="block text-sm font-medium mb-1">Nom</label>
                <input
                    type="text"
                    {...register("lastName", { required: "Ce champ est requis" })}
                    className="w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                {errors.lastName && <p className="text-red-500 text-sm">{errors.lastName.message}</p>}
            </div>

            <div className="mb-4">
                <label className="block text-sm font-medium mb-1">Numéro de téléphone</label>
                <input
                    type="text"
                    {...register("phone", { pattern: { value: /^[0-9]{10}$/, message: "Numéro invalide" } })}
                    className="w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                {errors.phone && <p className="text-red-500 text-sm">{errors.phone.message}</p>}
            </div>

            {/* Champ pour l'image de profil */}
            <div className="mb-4">
                <label className="block text-sm font-medium mb-1">Image de profil</label>
                <input
                    type="file"
                    {...register("profilePicture")}
                    accept="image/*"
                    className="w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
            </div>

            {/* Section Sports */}
            <h3 className="font-semibold text-xl mt-6">Modifier mes sports</h3>

            {isLoading ? (
                <p className="text-gray-500">Chargement des sports...</p>
            ) : (
                <div className="w-full mt-2 space-y-4 flex gap-4">
                    {sports?.map((sport: any) => {
                        const isSportSelected = watch(`sports.${sport._id}.selected`) === "true";
                        const isInterested = watch(`sports.${sport._id}.interested`) === "true";

                        return (
                            <div key={sport._id} className="relative w-[300px] h-fit shrink-0 border p-4 rounded-md  shadow-sm">
                                {isInterested && (
                                    <span className="absolute top-2 right-2 bg-green-500 text-white text-xs px-2 py-1 rounded">
                                        Intéressé pour un match
                                    </span>
                                )}
                                <label className="flex items-center gap-2">
                                    <input
                                        type="checkbox"
                                        className="h-4 w-4 text-blue-600 rounded focus:ring-blue-500"
                                        checked={isSportSelected}
                                        onChange={(e) => {
                                            const isChecked = e.target.checked;
                                            setValue(`sports.${sport._id}.selected`, isChecked ? "true" : "false", { shouldDirty: true, shouldValidate: true });
                                            if (!isChecked) {
                                                setValue(`sports.${sport._id}.interested`, "false");
                                                setValue(`sports.${sport._id}.ranks`, "");
                                                setValue(`sports.${sport._id}.levels`, "");
                                                setValue(`sports.${sport._id}.matchTypes`, "");
                                            }
                                        }}
                                    />
                                    <span className="font-semibold">{sport.name}</span>
                                </label>
                                {isSportSelected && (
                                    <div className="mt-3 space-y-2">
                                        <label className="flex items-center gap-2 cursor-pointer">
                                            <input
                                                type="checkbox"
                                                className="h-4 w-4 text-green-500 rounded focus:ring-green-500"
                                                checked={isInterested}
                                                onChange={(e) => {
                                                    setValue(`sports.${sport._id}.interested`, e.target.checked ? "true" : "false");
                                                }}
                                            />
                                            <span className="text-sm text-green-600">Je cherche des adversaires</span>
                                        </label>
                                        <label className="block text-sm font-medium">Classement</label>
                                        <select {...register(`sports.${sport._id}.ranks`)} className="w-full px-3 py-2 border rounded-md focus:outline-none">
                                            <option value="">Sélectionnez</option>
                                            {sport.ranks.map((rank: string) => (
                                                <option key={rank} value={rank}>{rank}</option>
                                            ))}
                                        </select>
                                        <label className="block text-sm font-medium">Niveau</label>
                                        <select {...register(`sports.${sport._id}.levels`)} className="w-full px-3 py-2 border rounded-md focus:outline-none">
                                            <option value="">Sélectionnez</option>
                                            {sport.levels.map((level: string) => (
                                                <option key={level} value={level}>{level}</option>
                                            ))}
                                        </select>
                                        <label className="block text-sm font-medium">Type de match</label>
                                        <select {...register(`sports.${sport._id}.matchTypes`)} className="w-full px-3 py-2 border rounded-md focus:outline-none">
                                            <option value="">Sélectionnez</option>
                                            {sport.matchTypes.map((type: string) => (
                                                <option key={type} value={type}>{type}</option>
                                            ))}
                                        </select>
                                    </div>
                                )}
                            </div>
                        );
                    })}
                </div>
            )}
        </form>
    );
};

export default EditUserProfileForm;