import React, { useState } from "react";
import IndexTagFilter from "@/components/Filters/TagFilter";
import Slider from "@mui/material/Slider";
import useMediaQuery from "@mui/material/useMediaQuery";
import { Filter } from "lucide-react";

interface FiltersPanelProps {
    courtsOptions: string[];
    selectedTerrainIndices: number[];
    onTerrainChange: (indices: number[]) => void;
    typeOptions: string[];
    selectedTypeIndices: number[];
    onTypeChange: (indices: number[]) => void;
    durationOptions: string[];
    selectedDurationIndices: number[];
    onDurationChange: (indices: number[]) => void;
    hourRange: number[];
    onHourRangeChange: (range: number[]) => void;
    effectiveHours: { min: number; max: number };
    // --- Nouveaux props pour le filtre météo ---
    weatherConditions: string[];
    selectedWeatherConditions: string[];
    onWeatherChange: (conditions: string[]) => void;
    weatherIcons: { [key: string]: React.ReactNode };
}

const FiltersPanel: React.FC<FiltersPanelProps> = ({
                                                       courtsOptions,
                                                       selectedTerrainIndices,
                                                       onTerrainChange,
                                                       typeOptions,
                                                       selectedTypeIndices,
                                                       onTypeChange,
                                                       durationOptions,
                                                       selectedDurationIndices,
                                                       onDurationChange,
                                                       hourRange,
                                                       onHourRangeChange,
                                                       effectiveHours,
                                                       weatherConditions,
                                                       selectedWeatherConditions,
                                                       onWeatherChange,
                                                       weatherIcons,
                                                   }) => {
    const isMdUp = useMediaQuery("(max-width:1024px)");
    const [showFilters, setShowFilters] = useState(false);

    return (
        <div className="flex flex-col gap-3 lg:gap-6 lg:p-4 border-b lg:border-b-0 lg:border-r border-gray-300">
            {isMdUp && (
                <button
                    className="p-2 bg-gray-100 rounded mb-2 flex items-center justify-center gap-2"
                    onClick={() => setShowFilters((prev) => !prev)}
                >
                    <Filter size={16} /> {showFilters ? "Cacher les filtres" : "Afficher les filtres"}
                </button>
            )}
            {(!isMdUp || showFilters) && (
                <>
                    <IndexTagFilter
                        label="Terrains"
                        options={courtsOptions}
                        selectedIndices={selectedTerrainIndices}
                        onChange={onTerrainChange}
                    />
                    <IndexTagFilter
                        label="Types de terrains"
                        options={typeOptions}
                        selectedIndices={selectedTypeIndices}
                        onChange={onTypeChange}
                    />

                    <div >
                        <h3 className="font-semibold text-lg">Météo</h3>
                        <div className="flex flex-wrap gap-2">
                            {weatherConditions.map((condition) => (
                                <button
                                    key={condition}
                                    onClick={() => {
                                        onWeatherChange(
                                            selectedWeatherConditions.includes(condition)
                                                ? selectedWeatherConditions.filter((c) => c !== condition)
                                                : [...selectedWeatherConditions, condition]
                                        );
                                    }}
                                    className={`px-3 py-2 border rounded flex items-center gap-2 ${
                                        selectedWeatherConditions.includes(condition)
                                            ? "bg-tag text-white"
                                            : ""
                                    }`}
                                >
                                    {weatherIcons[condition]}
                                </button>
                            ))}
                        </div>
                    </div>

                    <IndexTagFilter
                        label="Durée du créneau"
                        options={durationOptions}
                        selectedIndices={selectedDurationIndices}
                        onChange={onDurationChange}
                    />


                    <div className="mt-4">
                        <h3 className="font-semibold text-lg">Plage horaire</h3>
                        <Slider
                            value={hourRange}
                            onChange={(_, newValue) => onHourRangeChange(newValue as number[])}
                            valueLabelDisplay="auto"
                            min={effectiveHours.min}
                            max={effectiveHours.max}
                            valueLabelFormat={(value) => `${value}h`}
                        />
                        <div className="flex justify-between">
                            <span>{`${hourRange[0]}h`}</span>
                            <span>{`${hourRange[1]}h`}</span>
                        </div>
                    </div>

                </>
            )}
        </div>
    );
};

export default FiltersPanel;