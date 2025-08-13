import React, { useState } from "react";
import Selector from "@/components/Filters/Selector.tsx";
import Wrapper from "@/components/Wrapper.tsx";
import userService from "@/services/users";
import { Loader2, SearchIcon, Filter } from "lucide-react";
import useFilters from "@/hooks/forms/useSearchFilters.ts";
import { IUser } from "../../../../functions/src/models/User.ts";
import UserSimpleCard from "@/components/Users/UserSimpleCard.tsx";
import useMediaQuery from "@mui/material/useMediaQuery";

const Parteners: React.FC = () => {
    const { filters, updateFilters, sportOptions, niveauOptions, matchTypeOptions, rankOptions, sportsLoading } = useFilters();
    const [showFilters, setShowFilters] = useState(false);
    const isMdDown = useMediaQuery("(max-width:1024px)"); // Vérifie si l'écran est < md

    // Seuls les filtres actifs sont envoyés à la requête
    const activeFilters = {
        ...(filters.search && { search: filters.search }),
        ...(filters.sport && { sport: filters.sport }),
        ...(filters.matchType && filters.matchType !== "all" && { matchType: filters.matchType }),
        ...(filters.niveau && filters.niveau !== "all" && { levels: filters.niveau }),
        ...(filters.rank && filters.rank !== "all" && { rank: filters.rank }),
        ...(filters.sexe && { gender: filters.sexe }),
        ...(filters.isLookingForPartner && { isLookingForPartner: true }),
    };

    const { data, isLoading, fetchNextPage, hasNextPage, isFetchingNextPage } = userService.useFetchPotentialPartners(activeFilters);

    return (
        <div>
            {/* Recherche + Filtres en ligne (md+) */}
            <div className="flex flex-wrap  justify-between items-center gap-4 mb-2">
                {/* Barre de recherche */}
                <div className="relative w-full md:w-[300px]">
                    <SearchIcon className="absolute left-2 top-1/2 -translate-y-1/2" size={18} />
                    <input
                        type="text"
                        placeholder="Rechercher un partenaire..."
                        value={filters.search}
                        onChange={(e) => updateFilters({ search: e.target.value })}
                        className="bg-white pl-8 p-2 border border-gray-300 rounded-md text-sm w-full"
                    />
                </div>

                {/* Bouton "Filtres" pour mobile */}
                {isMdDown && (
                    <button
                        className="w-full p-3 bg-gray-100 rounded-md flex items-center justify-center gap-2 text-sm font-medium"
                        onClick={() => setShowFilters((prev) => !prev)}
                    >
                        <Filter size={18} />
                        {showFilters ? "Cacher les filtres" : "Afficher les filtres"}
                    </button>
                )}

                {/* Filtres en ligne (md+) ou masqués sous md */}
                <div
                    className={`transition-all duration-300 flex-wrap gap-4 ${
                        isMdDown && !showFilters ? "hidden" : "flex"
                    } `}
                >
                    <Selector
                        options={sportsLoading ? [{ key: "", value: "Chargement..." }] : sportOptions}
                        selected={filters.sport}
                        setSelected={(value) => updateFilters({ sport: value })}
                    />
                    <Selector
                        options={[{ key: "Tous les types", value: "all" }, ...matchTypeOptions]}
                        selected={filters.matchType}
                        setSelected={(value) => updateFilters({ matchType: value })}
                    />
                    <Selector
                        options={[{ key: "Tous les niveaux", value: "all" }, ...niveauOptions]}
                        selected={filters.niveau}
                        setSelected={(value) => updateFilters({ niveau: value })}
                    />
                    <Selector
                        options={[{ key: "Tous les ranks", value: "all" }, ...rankOptions]}
                        selected={filters.rank}
                        setSelected={(value) => updateFilters({ rank: value })}
                    />
                    <Selector
                        options={[
                            { key: "Sexe", value: "" },
                            { key: "Homme", value: "male" },
                            { key: "Femme", value: "female" },
                        ]}
                        selected={filters.sexe}
                        setSelected={(value) => updateFilters({ sexe: value })}
                    />
                </div>
            </div>

            {/* Liste des partenaires */}
            <Wrapper>
                <div className="p-1 py-4 md:p-4">
                    {data && data.pages[0].length === 0 && !isLoading && (
                        <p className="text-gray-500">Aucun utilisateur trouvé avec ces critères de recherche.</p>
                    )}
                    {data?.pages.map((page, pageIndex) => (
                        <div key={pageIndex} className="w-full flex flex-wrap gap-4">
                            {page.map((user: IUser) => (
                                <UserSimpleCard key={user._id as string} isLink={true} user={user} />
                            ))}
                        </div>
                    ))}
                </div>
                {isLoading && <Loader2 className="animate-spin block mx-auto" size={30} />}
                <div className="flex justify-center p-4 mx-auto">
                    {hasNextPage && (
                        <button onClick={() => fetchNextPage()} className="text-primary mx-auto block mt-4">
                            {isFetchingNextPage ? <Loader2 className="animate-spin" size={30} /> : "Charger plus"}
                        </button>
                    )}
                </div>
            </Wrapper>
        </div>
    );
};

export default Parteners;