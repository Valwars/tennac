import  { useState, useRef, useEffect } from 'react';
import { useCalendarContext } from './CalendarProvider';
import { ChevronsUp, ChevronsDown, Search } from 'lucide-react';
import {Court} from "@/hooks/useCalendar.ts";

/**
 * Filters on slot based on lands, type and playerInitiator / playerSelection
 */
export const SlotFilters = () => {
    const {
        lands,
        availableTypes,
        filters,
        updateFilter,
        resetFilters
    } = useCalendarContext();

    const [isOpen, setIsOpen] = useState(true);
    const contentRef = useRef<HTMLDivElement>(null);
    const [contentHeight, setContentHeight] = useState<number | undefined>(undefined);

    // Measure content height
    useEffect(() => {
        if (contentRef.current) {
            setContentHeight(contentRef.current.scrollHeight);
        }
    }, [lands, availableTypes, isOpen]);

    // Initialize filters when slot types are loaded
    useEffect(() => {
        if (availableTypes && availableTypes.length > 0 &&
            (!filters.selectedTypes || filters.selectedTypes.length === 0)) {
            updateFilter('selectedTypes', [...availableTypes]);
        }
    }, [availableTypes, filters.selectedTypes, updateFilter]);

    const handleLandToggle = (land: Court) => {
        const newSelectedLands = filters.selectedLands.includes(land)
            ? filters.selectedLands.filter(name => name !== land)
            : [...filters.selectedLands, land];

        updateFilter('selectedLands', newSelectedLands);
    };

    const handleTypeToggle = (type: string) => {
        const newSelectedTypes = filters.selectedTypes.includes(type)
            ? filters.selectedTypes.filter(t => t !== type)
            : [...filters.selectedTypes, type];
        updateFilter('selectedTypes', newSelectedTypes);
    };

    const toggleAllLands = () => {
        if (lands && filters.selectedLands.length === lands.length) {
            updateFilter('selectedLands', []);
        } else if (lands) {
            updateFilter('selectedLands', lands);
        }
    };



    const toggleVisibility = (type: 'showOpen') => {
        updateFilter(type, !filters[type]);
    };

    return (
        <div className="bg-white rounded-lg shadow-md mb-4 overflow-hidden">
            {/* Accordion Header */}
            <div
                className="p-4 font-semibold flex justify-between items-center cursor-pointer bg-gray-50 hover:bg-gray-100 transition-colors"
                onClick={() => setIsOpen(!isOpen)}
            >
                <h3 className="text-lg">Filtres</h3>
                <div className="text-gray-600">
                    {isOpen ? <ChevronsUp size={20} /> : <ChevronsDown size={20} />}
                </div>
            </div>

            {/* Accordion Content with animation */}
            <div
                className="overflow-hidden transition-all duration-300 ease-in-out"
                style={{ maxHeight: isOpen ? (contentHeight ? `${contentHeight}px` : '2000px') : '0px' }}
            >
                <div ref={contentRef} className="p-4 space-y-4">
                    {/* Search for players */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                            Rechercher des joueurs
                        </label>
                        <div className="relative">
                            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                <Search size={16} className="text-gray-400" />
                            </div>
                            <input
                                type="text"
                                className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                                placeholder="Prénom ou nom de joueur"
                                value={filters.playerSearchText}
                                onChange={(e) => updateFilter('playerSearchText', e.target.value)}
                            />
                        </div>
                    </div>



                    {/* Types filter */}
                    {availableTypes.length > 0 && (
                        <div>
                            <div className="flex justify-between items-center mb-2">
                                <label className="block text-sm font-medium text-gray-700">
                                    Types de réservation
                                </label>

                            </div>
                            <div className="space-y-2 max-h-40 overflow-y-auto rounded-md border border-gray-200 p-2">
                                {availableTypes.map((type) => (
                                    <div key={type} className="flex items-center">
                                        <input
                                            type="checkbox"
                                            id={`type-${type}`}
                                            className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                                            checked={filters.selectedTypes.includes(type)}
                                            onChange={() => handleTypeToggle(type)}
                                        />
                                        <label htmlFor={`type-${type}`} className="ml-2 text-sm text-gray-700">
                                            {type}
                                        </label>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Lands/Courts filter */}
                    <div>
                        <div className="flex justify-between items-center mb-2">
                            <label className="block text-sm font-medium text-gray-700">
                                Terrains
                            </label>
                            <button
                                className="text-xs text-blue-600 hover:text-blue-800"
                                onClick={toggleAllLands}
                            >
                                {lands && filters.selectedLands.length === lands.length ? "Tout décocher" : "Tout cocher"}
                            </button>
                        </div>
                        <div className="space-y-2 max-h-40 overflow-y-auto rounded-md border border-gray-200 p-2">
                            {lands && lands.map((land) => (
                                <div key={land._id} className="flex items-center">
                                    <input
                                        type="checkbox"
                                        id={`land-${land._id}`}
                                        className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                                        checked={filters.selectedLands.includes(land)}
                                        onChange={() => handleLandToggle(land)}
                                    />
                                    <label htmlFor={`land-${land._id}`} className="ml-2 text-sm text-gray-700">
                                        {land.name}
                                    </label>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Public/Private filter */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Visibilité</label>
                        <div className="flex space-x-4">
                            <div className="flex items-center">
                                <input
                                    type="checkbox"
                                    id="public"
                                    className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                                    checked={filters.showOpen}
                                    onChange={() => toggleVisibility('showOpen')}
                                />
                                <label htmlFor="public" className="ml-2 text-sm text-gray-700">Créneaux ouverts</label>
                            </div>
                        </div>
                    </div>

                    {/* Clear Filters button */}
                    <button
                        className="w-full py-2 px-4 bg-gray-200 hover:bg-gray-300 text-gray-800 rounded-md transition-colors"
                        onClick={resetFilters}
                    >
                        Réinitialiser les filtres
                    </button>
                </div>
            </div>
        </div>
    );
};