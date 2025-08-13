import React, {useEffect, useState} from "react";
import { useForm, SubmitHandler } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";
import { Trash, Loader2 } from "lucide-react";
import adminServices from "@/services/admin";
import { ISport } from "../../../../../functions/src/models/Sports.ts";

// Définir la forme des valeurs du formulaire.
export interface SportFormValues {
    name: string;
    ranks?: string[] | undefined;
    levels?: string[] | undefined;
    matchTypes?: string[] | undefined;
}

// Schéma Yup pour la validation.
const schema = yup.object({
    name: yup.string().required("Le nom est requis"),
    ranks: yup
        .array()
        .of(yup.string().required("Chaque rang est requis")),
    levels: yup
        .array()
        .of(yup.string().required("Chaque niveau est requis")),
    matchTypes: yup
        .array()
        .of(yup.string().required("Chaque type de match est requis"))
});

interface SportFormProps {
    sport: ISport;
}

const SportForm: React.FC<SportFormProps> = ({ sport }) => {


    const deleteSportAndLands = adminServices.useDeleteSportAndLands();

    const handleDeleteSportAndLands = () => {
        const confirmed = window.confirm(
            "Êtes-vous sûr de vouloir supprimer ce sport ? Tous les terrains et réservations seront également supprimées."
        );
        if (confirmed) {
            deleteSportAndLands.mutate(sport._id as string);
        }
    }


    const {
        register,
        handleSubmit,
        watch,
        setValue,
        reset,
        formState: { errors },
    } = useForm<SportFormValues>({
        defaultValues: {
            name: sport.name,
            ranks: sport.ranks, // tableau simple de chaînes
            levels: sport.levels,
            matchTypes: sport.matchTypes,
        },
        resolver: yupResolver(schema),
    });

    // Mettre à jour le formulaire quand le sport change.
    useEffect(() => {
        reset({
            name: sport.name,
            ranks: sport.ranks,
            levels: sport.levels,
            matchTypes: sport.matchTypes,
        });
    }, [sport, reset]);

    // Observer les tableaux du formulaire.
    const ranks = watch("ranks") as string[];
    const levels = watch("levels") as string[];
    const matchTypes = watch("matchTypes") as string[];

    // État local pour les nouvelles entrées.
    const [newRank, setNewRank] = useState("");
    const [newLevel, setNewLevel] = useState("");
    const [newMatchType, setNewMatchType] = useState("");

    // Mutation pour mettre à jour le sport.
    const updateSportMutation = adminServices.useUpdateSport();

    const onSubmitHandler: SubmitHandler<SportFormValues> = (data) => {
        updateSportMutation.mutate({ id: sport._id as string, sport: data });
    };

    // Gestionnaires pour ajouter de nouveaux éléments.
    const addRank = () => {
        const trimmed = newRank.trim();
        if (trimmed && !ranks.includes(trimmed)) {
            setValue("ranks", [...ranks, trimmed]);
            setNewRank("");
        }
    };

    const addLevel = () => {
        const trimmed = newLevel.trim();
        if (trimmed && !levels.includes(trimmed)) {
            setValue("levels", [...levels, trimmed]);
            setNewLevel("");
        }
    };

    const addMatchType = () => {
        const trimmed = newMatchType.trim();
        if (trimmed && !matchTypes.includes(trimmed)) {
            setValue("matchTypes", [...matchTypes, trimmed]);
            setNewMatchType("");
        }
    };

    // Gestionnaires pour supprimer des éléments.
    const removeRank = (index: number) => {
        setValue("ranks", ranks.filter((_, i) => i !== index));
    };

    const removeLevel = (index: number) => {
        setValue("levels", levels.filter((_, i) => i !== index));
    };

    const removeMatchType = (index: number) => {
        setValue("matchTypes", matchTypes.filter((_, i) => i !== index));
    };

    return (
        <>
            <button className="text-red-500 block ml-auto" onClick={()=>handleDeleteSportAndLands()}>
                Supprimer le sport et ses terrains
            </button>

        <form onSubmit={handleSubmit(onSubmitHandler)} className="space-y-4 p-4 mb-6">
            <div>
                <label className="block font-bold">Nom du sport :</label>
                <input
                    {...register("name")}
                    className="border rounded p-2 w-full"
                    placeholder="Nom du sport"
                />
                {errors.name && <p className="text-red-500">{errors.name.message}</p>}
            </div>

            <div className="flex gap-12">
                {/* Rangs */}
                <div>
                    <label className="block font-bold">Rangs :</label>
                    {ranks.map((rank, index) => (
                        <div key={index} className="flex items-center gap-2 my-1">
                            <input
                                value={rank}
                                onChange={(e) => {
                                    const updatedRanks = [...ranks];
                                    updatedRanks[index] = e.target.value;
                                    setValue("ranks", updatedRanks);
                                }}
                                className="border p-2"
                                placeholder="Rang"
                            />
                            <button type="button" className="text-red-500" onClick={() => removeRank(index)}>
                                <Trash />
                            </button>
                        </div>
                    ))}
                    <div className="flex gap-2 mt-2">
                        <input
                            type="text"
                            value={newRank}
                            onChange={(e) => setNewRank(e.target.value)}
                            placeholder="Ajouter un rang officiel"
                            className="border rounded p-2"
                        />
                        <button
                            type="button"
                            className="bg-blue-500 text-white px-4 py-2 rounded"
                            onClick={addRank}
                        >
                            Ajouter
                        </button>
                    </div>
                </div>

                {/* Niveaux */}
                <div>
                    <label className="block font-bold">Niveaux :</label>
                    {levels.map((level, index) => (
                        <div key={index} className="flex items-center gap-2 my-1">
                            <input
                                value={level}
                                onChange={(e) => {
                                    const updatedLevels = [...levels];
                                    updatedLevels[index] = e.target.value;
                                    setValue("levels", updatedLevels);
                                }}
                                className="border p-2"
                                placeholder="Niveau"
                            />
                            <button type="button" className="text-red-500" onClick={() => removeLevel(index)}>
                                <Trash />
                            </button>
                        </div>
                    ))}
                    <div className="flex gap-2 mt-2">
                        <input
                            type="text"
                            value={newLevel}
                            onChange={(e) => setNewLevel(e.target.value)}
                            placeholder="Ajouter un niveau"
                            className="border rounded p-2"
                        />
                        <button
                            type="button"
                            className="bg-blue-500 text-white px-4 py-2 rounded"
                            onClick={addLevel}
                        >
                            Ajouter
                        </button>
                    </div>
                </div>

                {/* Types de matchs */}
                <div>
                    <label className="block font-bold">Types de matchs :</label>
                    {matchTypes.map((mt, index) => (
                        <div key={index} className="flex items-center gap-2 my-1">
                            <input
                                value={mt}
                                onChange={(e) => {
                                    const updatedMatchTypes = [...matchTypes];
                                    updatedMatchTypes[index] = e.target.value;
                                    setValue("matchTypes", updatedMatchTypes);
                                }}
                                className="border p-2"
                                placeholder="Type de match"
                            />
                            <button type="button" className="text-red-500" onClick={() => removeMatchType(index)}>
                                <Trash />
                            </button>
                        </div>
                    ))}
                    <div className="flex gap-2 mt-2">
                        <input
                            type="text"
                            value={newMatchType}
                            onChange={(e) => setNewMatchType(e.target.value)}
                            placeholder="Ajouter un type de match"
                            className="border rounded p-2"
                        />
                        <button
                            type="button"
                            className="bg-blue-500 text-white px-4 py-2 rounded"
                            onClick={addMatchType}
                        >
                            Ajouter
                        </button>
                    </div>
                </div>
            </div>

            <button type="submit" className="bg-tag mx-auto block text-white px-6 py-2 rounded  mt-3" disabled={updateSportMutation.isPending}>
                {updateSportMutation.isPending ? <Loader2 className="animate-spin" size={30} /> : "Sauvegarder"}
            </button>

            {(Object.keys(errors).length > 0 || updateSportMutation.isError) && (
                <div className="mt-2 text-center text-red-500">
                    {updateSportMutation.isError && (updateSportMutation.error as Error).message}
                    {Object.keys(errors).length > 0 && <p>Veuillez corriger les erreurs du formulaire.</p>}
                </div>
            )}
        </form>
        </>
    );
};

export default SportForm;