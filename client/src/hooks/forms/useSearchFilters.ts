import { useSearchParams } from "react-router-dom";
import { useEffect, useState } from "react";
import sportsService from "@/services/sports";

// Définition des types pour les options dynamiques
type SportOption = { key: string; value: string };
type LevelOption = { key: string; value: string };
type MatchTypeOption = { key: string; value: string };
type RankOption = { key: string; value: string };

// Définition du type d'un sport
interface Sport {
    _id: { $oid: string } | string;
    name: string;
    ranks: string[];
    levels: string[];
    matchTypes: string[];
}

const useFilters = () => {
    const { data: sportsData, isLoading: sportsLoading } = sportsService.useFetchSports();
    const [searchParams, setSearchParams] = useSearchParams();

    // Récupération des valeurs des filtres depuis l’URL
    const getFilterValue = (key: string, defaultValue: string) => searchParams.get(key) || defaultValue;

    const [filters, setFilters] = useState({
        sport: getFilterValue("sport", ""),
        matchType: getFilterValue("matchType", ""),
        niveau: getFilterValue("niveau", ""),
        rank: getFilterValue("rank", ""),
        sexe: getFilterValue("sexe", ""),
        isLookingForPartner: getFilterValue("isLookingForPartner", "false") === "true",
        search: getFilterValue("search", ""),
    });

    // Récupérer les options dynamiquement depuis sportsData
    const sportOptions: SportOption[] = sportsData?.map((sport: Sport) => ({
        key: sport.name,
        value: typeof sport._id === "string" ? sport._id : sport._id.$oid, // Support MongoDB ObjectID
    })) || [];

    // Trouver le sport sélectionné pour extraire les niveaux, matchTypes et ranks
    const selectedSport = sportsData?.find((sport: Sport) => {
        const sportId = typeof sport._id === "string" ? sport._id : sport._id.$oid;
        return sportId === filters.sport;
    });

    const niveauOptions: LevelOption[] = selectedSport?.levels.map((level: string) => ({
        key: level,
        value: level,
    })) || [];

    const matchTypeOptions: MatchTypeOption[] = selectedSport?.matchTypes.map((type: string) => ({
        key: type,
        value: type,
    })) || [];

    const rankOptions: RankOption[] = selectedSport?.ranks.map((rank: string) => ({
        key: rank,
        value: rank,
    })) || [];

    // Mettre à jour l’URL et l'état des filtres
    const updateFilters = (newFilters: Partial<typeof filters>) => {
        const updatedFilters = { ...filters, ...newFilters };
        setFilters(updatedFilters);

        const params = new URLSearchParams();
        Object.entries(updatedFilters).forEach(([key, value]) => {
            if (value) params.set(key, value.toString());
        });

        setSearchParams(params);
    };

    // Sélection automatique du premier sport si aucun n'est sélectionné
    useEffect(() => {
        if (sportsData && sportsData.length > 0 && !filters.sport) {
            updateFilters({ sport: typeof sportsData[0]._id === "string" ? sportsData[0]._id : sportsData[0]._id.$oid });
        }
    }, [sportsData]);

    return {
        filters,
        updateFilters,
        sportsLoading,
        sportOptions,
        niveauOptions,
        matchTypeOptions,
        rankOptions,
    };
};

export default useFilters;