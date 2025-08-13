import React, { useContext, useState, useMemo, useEffect } from "react";
import { DateContext } from "@/provider/DateProvider";
import CourtsCalendar from "@/components/ClientCalendar/SubComponents/CourtsCalendar";
import slotsService from "@/services/slots";
import { formatSlotDuration } from "@/utils/dateFormat.ts";
import {Cloud, CloudDrizzle, CloudLightning, CloudRain, CloudSun, HelpCircle, Loader2, Sun} from "lucide-react";
import FiltersPanel from "@/components/Filters/FiltersPanel.tsx";
import { useSearchParams } from "react-router-dom";

const CourtsGrid: React.FC = () => {
    const { selectedDate } = useContext(DateContext);
    const [searchParams] = useSearchParams();
    const landType = searchParams.get("sport") || "";

    const { data, isLoading, error } = slotsService.useFetchGroupedSlots(selectedDate, landType);

    // --- Options globales pour les terrains ---
    const courtsOptions = useMemo(() => {
        if (!data) return [];
        return [
            `Tous les terrains (${data.length})`,
            ...data.map((group: any) => group.land.name),
        ];
    }, [data]);

    // --- Options pour le type de terrain (tags) ---
    const typeOptions = useMemo(() => {
        if (!data) return [];
        const typesSet = new Set<string>();
        data.forEach((group: any) => {
            if (group.land.tags && Array.isArray(group.land.tags)) {
                group.land.tags.forEach((tag: string) => typesSet.add(tag));
            }
        });
        return ["Tous les types", ...Array.from(typesSet)];
    }, [data]);

    // État multi-sélection pour les terrains (indices) ; par défaut, sélection globale (index 0)
    const [selectedTerrainIndices, setSelectedTerrainIndices] = useState<number[]>([]);
    // État multi-sélection pour le type de terrain ; par défaut, sélection globale (index 0)
    const [selectedTypeIndices, setSelectedTypeIndices] = useState<number[]>([]);
    // État multi-sélection pour la durée ; par défaut, sélection globale (index 0)
    const [selectedDurationIndices, setSelectedDurationIndices] = useState<number[]>([]);
    // État multi-sélection pour le filtre météo (identifiants)
    const [selectedWeatherConditions, setSelectedWeatherConditions] = useState<string[]>([]);

    // Initialisation par défaut dès que data est chargé
    useEffect(() => {
        if (data && data.length > 0) {
            setSelectedTerrainIndices([0]);
            setSelectedTypeIndices([0]);
            setSelectedDurationIndices([0]);
            // On peut initialiser le filtre météo à vide (aucune condition sélectionnée)
            setSelectedWeatherConditions([]);
        }
    }, [data]);

    // --- Options pour la durée du créneau ---
    const computedDurations = useMemo(() => {
        if (!data || data.length === 0) return [];
        const durationsSet = new Set<number>();
        data.forEach((group: any) => {
            if (group.land.slotDuration != null) {
                durationsSet.add(Number(group.land.slotDuration));
            }
        });
        return Array.from(durationsSet).sort((a, b) => a - b);
    }, [data]);

    // --- Récupération dynamique des conditions météo disponibles dans les slots ---
    const weatherConditions = useMemo(() => {
        if (!data) return [];
        const uniqueConditions = new Set<string>();
        data.forEach((group: any) => {
            if (group.slots && Array.isArray(group.slots)) {
                group.slots.forEach((slot: any) => {
                    if (slot.weatherCondition) {
                        uniqueConditions.add(slot.weatherCondition);
                    }
                });
            }
        });
        return Array.from(uniqueConditions);
    }, [data]);


    const durationOptions = useMemo(() => {
        if (selectedTerrainIndices.length === 0 || selectedTerrainIndices.includes(0)) {
            if (computedDurations.length === 1) {
                return [formatSlotDuration(computedDurations[0])];
            }
            return ["Toutes les durées", ...computedDurations.map(d => formatSlotDuration(d))];
        } else {
            // Pour des terrains spécifiques, on affiche toutes les durées disponibles globalement.
            if (computedDurations.length === 1) {
                return [formatSlotDuration(computedDurations[0])];
            }
            return ["Toutes les durées", ...computedDurations.map(d => formatSlotDuration(d))];
        }
    }, [selectedTerrainIndices, computedDurations]);

    // --- Filtrage par terrains ---
    const filteredByTerrain = useMemo(() => {
        if (!data) return [];
        if (selectedTerrainIndices.includes(0)) return data;
        return data.filter((group: any) => {
            const index = courtsOptions.indexOf(group.land.name);
            return selectedTerrainIndices.includes(index);
        });
    }, [data, selectedTerrainIndices, courtsOptions]);

    // --- Filtrage par type de terrain ---
    const filteredByType = useMemo(() => {
        if (!filteredByTerrain) return [];
        if (selectedTypeIndices.length === 0 || selectedTypeIndices.includes(0)) return filteredByTerrain;
        const selectedTypes = selectedTypeIndices.filter(i => i !== 0).map(i => typeOptions[i]);
        return filteredByTerrain.filter((group: any) =>
            group.land.tags.some((tag: string) => selectedTypes.includes(tag))
        );
    }, [filteredByTerrain, selectedTypeIndices, typeOptions]);

    // --- Filtrage par durée ---
    const groupsWithFilteredSlots = useMemo(() => {
        if (!filteredByType) return [];
        if (selectedDurationIndices.length === 0 || selectedDurationIndices.includes(0)) {
            return filteredByType;
        }
        return filteredByType.filter((group: any) => {
            const durationTag = formatSlotDuration(group.land.slotDuration);
            const index = durationOptions.indexOf(durationTag);
            return selectedDurationIndices.includes(index);
        });
    }, [filteredByType, selectedDurationIndices, durationOptions]);

    // --- Filtrage par météo ---
    const groupsFilteredByWeather = useMemo(() => {
        if (!groupsWithFilteredSlots) return [];
        if (selectedWeatherConditions.length === 0) return groupsWithFilteredSlots;
        return groupsWithFilteredSlots
            .map((group: any) => {
                const filteredSlots = group.slots.filter((slot: any) =>
                    selectedWeatherConditions.includes(slot.weatherCondition)
                );
                return { ...group, slots: filteredSlots };
            })
            .filter((group: any) => group.slots.length > 0);
    }, [groupsWithFilteredSlots, selectedWeatherConditions]);

    // --- Calcul de la plage horaire globale ---
    const globalHours = useMemo(() => {
        if (!data || data.length === 0) return { min: 0, max: 24 };
        let min = Infinity;
        let max = -Infinity;
        data.forEach((group: any) => {
            const hs = group.land.hoursStart;
            const he = group.land.hoursEnd;
            if (hs < min) min = hs;
            if (he > max) max = he;
        });
        return { min: min === Infinity ? 0 : min, max: max === -Infinity ? 24 : max };
    }, [data]);

    // --- Calcul de la plage horaire effective selon les terrains sélectionnés ---
    const effectiveHours = useMemo(() => {
        if (!data || data.length === 0) return { min: 0, max: 24 };
        if (selectedTerrainIndices.length === 0 || selectedTerrainIndices.includes(0)) {
            return globalHours;
        }
        const filtered = data.filter((group: any) => {
            const index = courtsOptions.indexOf(group.land.name);
            return selectedTerrainIndices.includes(index);
        });
        let min = Infinity;
        let max = -Infinity;
        filtered.forEach((group: any) => {
            const hs = group.land.hoursStart;
            const he = group.land.hoursEnd;
            if (hs < min) min = hs;
            if (he > max) max = he;
        });
        return { min: min === Infinity ? 0 : min, max: max === -Infinity ? 24 : max };
    }, [data, selectedTerrainIndices, courtsOptions, globalHours]);

    // État pour la plage horaire (tableau à deux éléments)
    const [hourRange, setHourRange] = useState<number[]>([effectiveHours.min, effectiveHours.max]);
    useEffect(() => {
        setHourRange([effectiveHours.min, effectiveHours.max]);
    }, [effectiveHours]);

    // Fonction utilitaire pour extraire l'heure (en nombre) depuis slot.startHour
    const extractHour = (slot: any): number | null => {
        if (!slot.startHour) return null;
        if (typeof slot.startHour === "string") {
            const parts = slot.startHour.split(":");
            const parsed = parseInt(parts[0], 10);
            return isNaN(parsed) ? null : parsed;
        } else if (typeof slot.startHour === "number") {
            return slot.startHour;
        }
        return null;
    };

    // Filtrage par plage horaire sur les créneaux de chaque groupe
    const groupsFilteredByHour = useMemo(() => {
        if (!groupsFilteredByWeather) return [];
        return groupsFilteredByWeather
            .map((group: any) => {
                const filteredSlots = group.slots.filter((slot: any) => {
                    const hour = extractHour(slot);
                    if (hour === null) return false;
                    return hour >= hourRange[0] && hour <= hourRange[1];
                });
                return { ...group, slots: filteredSlots };
            })
            .filter((group: any) => group.slots.length > 0);
    }, [groupsFilteredByWeather, hourRange]);

    const finalGroups = groupsFilteredByHour;

    if (isLoading)
        return (
            <div className="flex justify-center h-[400px] items-center p-4">
                <Loader2 className="animate-spin" size={50} />
            </div>
        );
    if (error || !data) return <div>Erreur lors du chargement des créneaux.</div>;

    return (
        <div className="lg:grid grid-cols-4 gap-4 mt-4 lg:h-full">
            {/* Colonne de gauche : Filtres (1/4) */}
            <FiltersPanel
                courtsOptions={courtsOptions}
                selectedTerrainIndices={selectedTerrainIndices}
                onTerrainChange={setSelectedTerrainIndices}
                typeOptions={typeOptions}
                selectedTypeIndices={selectedTypeIndices}
                onTypeChange={setSelectedTypeIndices}
                durationOptions={durationOptions}
                selectedDurationIndices={selectedDurationIndices}
                onDurationChange={setSelectedDurationIndices}
                hourRange={hourRange}
                onHourRangeChange={setHourRange}
                effectiveHours={effectiveHours}
                weatherConditions={weatherConditions}
                selectedWeatherConditions={selectedWeatherConditions}
                onWeatherChange={setSelectedWeatherConditions}
                // On passe également les icônes météo pour le filtre
                weatherIcons={{
                    clear: <Sun size={18} className="text-yellow-500" />,
                    partly_cloudy: <CloudSun size={18} className="text-yellow-500" />,
                    cloudy: <Cloud size={18} className="text-gray-400" />,
                    light_rain: <CloudRain size={18} className="text-blue-400" />,
                    heavy_rain: <CloudDrizzle size={18} className="text-blue-600" />,
                    storm: <CloudLightning size={18} className="text-purple-600" />,
                    unknown: <HelpCircle size={18} className="text-gray-300" />
                }}
            />
            {/* Colonne de droite : Calendrier (3/4) */}
            <div className="col-span-3 overflow-y-scroll p-2 sm:p-4 pb-12">
                {finalGroups.map((group: any) => (
                    <div key={group.land._id} className="mb-4 ">
                        <CourtsCalendar groupData={group} date={selectedDate} />
                    </div>
                ))}
            </div>
        </div>
    );
};

export default CourtsGrid;