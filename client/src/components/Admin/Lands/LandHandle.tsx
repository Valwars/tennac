import React, { useState } from "react";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import { Loader2, MinusCircle, Trash } from "lucide-react";
import { ILand, NewILand } from "../../../../../functions/src/models/Land.ts";
import * as yup from "yup";
import adminServices from "@/services/admin";
import {ISport} from "../../../../../functions/src/models/Sports.ts";

export interface LandFormValues {
    status: string;
    name: string;
    description: string;
    location: string;
    tags: string[];
    hoursStart: number;
    hoursEnd: number;
    slotDuration: number;
    type: string;
    sport : string;
}

const schema = yup.object({
    status: yup.string().required("Status is required"),
    name: yup.string().required("Name is required"),
    description: yup.string().default(""),
    location: yup.string().required("Adresse is required"),
    tags: yup.array().of(yup.string().required("Each tag must be a string")).default([]),
    hoursStart: yup
        .number()
        .typeError("L'heure de début doit être un nombre")
        .min(0, "L'heure de début doit être au moins 0")
        .max(24, "L'heure de début ne peut pas dépasser 24")
        .required("L'heure de début est requise"),
    hoursEnd: yup
        .number()
        .typeError("L'heure de fin doit être un nombre")
        .min(0, "L'heure de fin doit être au moins 0")
        .max(24, "L'heure de fin ne peut pas dépasser 24")
        .required("L'heure de fin est requise"),
    slotDuration: yup
        .number()
        .oneOf([1, 1.5, 2, 2.5, 3, 3.5, 4], "La durée de créneau doit être l'une des valeurs proposées")
        .required("La durée de créneau est requise"),
    type: yup.string().required("Type is required"),
    sport: yup.string().required("Sport is required"),
});

interface LandHandleProps {
    land: ILand | NewILand;
    sport: ISport;
    onDelete?: () => void; // Callback to remove the document from the list if it's new
}

const LandHandle: React.FC<LandHandleProps> = ({ land, sport, onDelete }) => {
    // Determine if the land is new (doesn't have an _id)
    const isNew = !("_id" in land);

    const {
        register: formRegister,
        handleSubmit: formHandleSubmit,
        watch: formWatch,
        setValue: formSetValue,
        formState: { errors: formErrors, isDirty: formIsDirty },
    } = useForm<LandFormValues>({
        defaultValues: {
            status: land.status || "open",
            name: land.name,
            description: land.description,
            location: land.location,
            tags: land.tags || [],
            hoursStart: land.hoursStart,
            hoursEnd: land.hoursEnd,
            slotDuration: land.slotDuration,
            type: sport.name.toLowerCase(),
            sport : sport._id as string,
        },
        resolver: yupResolver(schema),
    });

    const [newTag, setNewTag] = useState("");
    const [submissionError, setSubmissionError] = useState<string | null>(null);

    // Watch the current tags array from the form
    const currentTags = formWatch("tags");

    const handleAddNewTag = () => {
        const trimmed = newTag.trim();
        if (trimmed && !currentTags.includes(trimmed)) {
            formSetValue("tags", [...currentTags, trimmed], { shouldDirty: true });
            setNewTag("");
        }
    };

    const handleRemoveTag = (tagToRemove: string) => {
        formSetValue(
            "tags",
            currentTags.filter((tag: string) => tag !== tagToRemove),
            { shouldDirty: true }
        );
    };

    // Initialize the patchLand and deleteLand mutations
    const patchLandMutation = adminServices.usePatchLand(sport._id as string);
    const handleDeleteLand = adminServices.useDeleteLand();

    const onSubmit = async (data: LandFormValues) => {
        try {
            // Use the land _id if available; otherwise, use "new" (which the service can interpret accordingly)
            const landId: string = isNew ? "new" : (land as ILand)._id as string;
            await patchLandMutation.mutateAsync([data, landId]);
            setSubmissionError("");
        } catch (_) {
            setSubmissionError("Une erreur est survenue lors de la soumission du formulaire.");
        }
    };

    return (
        <form onSubmit={formHandleSubmit(onSubmit)} className="p-5 border border-gray-200 rounded-lg w-full flex flex-col gap-6">
            {/* Status and delete row */}
            <div className="flex justify-between items-center">
                <div className="flex items-center">
                    <label>Status :</label>
                    <select {...formRegister("status")} className="ml-2 h-[40px]">
                        <option value="open">Ouvert</option>
                        <option value="closed">Fermé</option>
                    </select>
                    {formErrors.status && <span className="text-red-500 ml-2">{formErrors.status.message}</span>}
                </div>
                <div className="flex gap-6 items-center">
                    <button
                        type="button"
                        onClick={() => {
                            if (isNew) {
                                // For new land, simply call onDelete to remove it from the list.
                                onDelete && onDelete();
                            } else {
                                // For existing land, ask for confirmation
                                const confirmed = window.confirm(
                                    "Êtes-vous sûr de vouloir supprimer ce terrain ? Toutes les réservations seront également supprimées."
                                );
                                if (confirmed) {
                                    handleDeleteLand.mutate((land as ILand)._id as string);
                                }
                            }
                        }}
                        disabled={handleDeleteLand.isPending}
                    >
                        {handleDeleteLand.isPending ? (
                            <Loader2 className="animate-spin text-red-500" size={30} />
                        ) : (
                            <Trash className="text-red-500" />
                        )}
                    </button>
                    <button
                        type="submit"
                        className="bg-tag text-white px-4 py-2 rounded"
                        disabled={patchLandMutation.isPending || (!isNew && !formIsDirty) || handleDeleteLand.isPending}
                    >
                        {patchLandMutation.isPending ? (
                            <Loader2 className="animate-spin" size={30} />
                        ) : isNew ? (
                            "Créer"
                        ) : (
                            "Sauvegarder"
                        )}
                    </button>
                </div>
            </div>
            {/* Display submission error if exists */}
            {submissionError && (
                <div className="text-red-500 mt-2">
                    {submissionError}
                </div>
            )}
            {handleDeleteLand.error && (
                <div className="text-red-500 mt-2">
                    {(handleDeleteLand.error as Error).message}
                </div>
            )}


            {/* Name */}
            <div>
                <label>Nom du terrain :</label>
                <input
                    {...formRegister("name")}
                    placeholder="Nom du terrain"
                    className="ml-2 font-semibold text-2xl rounded p-2 border border-gray-200"
                />
                {formErrors.name && <span className="text-red-500 ml-2">{formErrors.name.message}</span>}
            </div>

            {/* Description */}
            <div>
                <label>Description :</label>
                <input
                    {...formRegister("description")}
                    placeholder="Description du terrain"
                    className="ml-2 rounded p-2 border border-gray-200"
                />
                {formErrors.description && <span className="text-red-500 ml-2">{formErrors.description.message}</span>}
            </div>

            {/* Adresse */}
            <div>
                <label>Adresse :</label>
                <input
                    {...formRegister("location")}
                    placeholder="Adresse du terrain"
                    className="ml-2 rounded p-2 border border-gray-200"
                />
                {formErrors.location && <span className="text-red-500 ml-2">{formErrors.location.message}</span>}
            </div>

            {/* Tags */}
            <div>
                <label>Types :</label>
                <div className="flex items-center">
                    <input
                        type="text"
                        value={newTag}
                        onChange={(e) => setNewTag(e.target.value)}
                        placeholder="Ajouter un type"
                        className="border border-gray-300 rounded p-2 mr-2"
                    />
                    <button type="button" onClick={handleAddNewTag} className="bg-blue-500 text-white px-4 py-2 rounded">
                        Ajouter
                    </button>
                </div>
                <div className="flex flex-wrap gap-2 mt-2">
                    {currentTags.map((tag: string) => (
                        <span
                            key={tag}
                            className="flex flex-row gap-2 bg-tag text-white rounded-md p-2 px-4 mr-2 cursor-pointer"
                            onClick={() => handleRemoveTag(tag)}
                        >
              {tag} <MinusCircle />
            </span>
                    ))}
                </div>
            </div>

            {/* Hours and Slot Duration */}
            <div className="flex gap-12">
                <div className="flex flex-col gap-1">
                    <label>Heure de début</label>
                    <input
                        {...formRegister("hoursStart", { valueAsNumber: true })}
                        type="number"
                        min={0}
                        max={24}
                        className="w-[70px] border rounded p-2"
                    />
                    {formErrors.hoursStart && <span className="text-red-500">{formErrors.hoursStart.message}</span>}
                </div>
                <div className="flex flex-col gap-1">
                    <label>Heure de fin</label>
                    <input
                        {...formRegister("hoursEnd", { valueAsNumber: true })}
                        type="number"
                        min={0}
                        max={24}
                        className="w-[70px] border rounded p-2"
                    />
                    {formErrors.hoursEnd && <span className="text-red-500">{formErrors.hoursEnd.message}</span>}
                </div>
                <div className="flex flex-col gap-1">
                    <label>Durée de créneau</label>
                    <select {...formRegister("slotDuration", { valueAsNumber: true })} className="w-[70px] h-[40px] border rounded p-2">
                        <option value={1}>1h</option>
                        <option value={1.5}>1h30</option>
                        <option value={2}>2h</option>
                        <option value={2.5}>2h30</option>
                        <option value={3}>3h</option>
                        <option value={3.5}>3h30</option>
                        <option value={4}>4h</option>
                    </select>
                    {formErrors.slotDuration && <span className="text-red-500">{formErrors.slotDuration.message}</span>}
                </div>
            </div>
        </form>
    );
};

export default LandHandle;