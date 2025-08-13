import React, { useState, useEffect } from 'react';
import { useCalendarContext } from './CalendarProvider';
import { format, getDay } from 'date-fns';
import { useFormik } from 'formik';
import * as Yup from 'yup';
import AsyncSelect from 'react-select/async';
import Slider from '@mui/material/Slider';
import { Court } from '@/hooks/useCalendar';
import { GroupBase, OptionsOrGroups } from 'react-select';

interface SelectOption {
    label: string;
    value: string;
}


export const ReservationFilters: React.FC = () => {
    const {
        lands,
        availableTypes,
        reservationParameters,
        setReservationParameters,
        selectedSlots,
        clearSelectedSlots
    } = useCalendarContext();

    const [isRecursive, setIsRecursive] = useState(false);
    const [isWeeklyAllowed, setIsWeeklyAllowed] = useState(false);
    const [newException, setNewException] = useState<string>(format(new Date(), 'yyyy-MM-dd'));

    const toggleOpenSlots = () => {
        const newOpenToPublic = !formik.values.openToPublic;
        formik.setFieldValue('openToPublic', newOpenToPublic);
    };
    const handleAddException = () => {
        const newExceptionDate = new Date(newException);
        if (!isNaN(newExceptionDate.getTime())) {
            // Concaténer les exceptions plutôt que de les remplacer
            const currentExceptions = formik.values.exceptions || [];
            const updatedExceptions = [...currentExceptions, newExceptionDate];

            // Mettre à jour dans le formulaire
            formik.setFieldValue('exceptions', updatedExceptions);
            setNewException('');
        }
    };

    const handleRemoveException = (date: Date) => {
        const currentExceptions = formik.values.exceptions || [];
        const updatedExceptions = currentExceptions.filter(
            ex => ex.getTime() !== date.getTime()
        );
        formik.setFieldValue('exceptions', updatedExceptions);
    };

    useEffect(() => {
        if (selectedSlots.length > 0) {
            const allWeekdays = selectedSlots.every(slot => {
                const day = getDay(new Date(slot.start));
                return day >= 1 && day <= 7;
            });
            setIsWeeklyAllowed(allWeekdays);
            if (!allWeekdays) {
                formik.setFieldValue('weekly', false);
            }
        }
    }, [selectedSlots]);

    useEffect(() => {
        // Update form values when reservationParameters change
        if (reservationParameters) {
            formik.setValues({
                type: reservationParameters.type || '',
                selectedLands: reservationParameters.lands || [],
                endDateRecursion: reservationParameters.recursiveSchedule?.end || new Date(),
                weekly: reservationParameters.recursiveSchedule?.weekly || false,
                openToPublic: reservationParameters.openToPublic || false,
                exceptions: reservationParameters.exceptions || []
            });

            setIsRecursive(!!reservationParameters.recursiveSchedule);
        }
    }, [reservationParameters]);

    // Chargement des types dynamiquement
    const loadTypeOptions = (
        inputValue: string,
        callback: (options: OptionsOrGroups<SelectOption, GroupBase<SelectOption>>) => void
    ): void => {
        const filtered = availableTypes.filter((type: string) =>
            type.toLowerCase().includes(inputValue.toLowerCase())
        );
        callback(filtered.map((type: string) => ({ label: type, value: type })));
    };

    const validationSchema = Yup.object().shape({
        type: Yup.string().required('Le type de réservation est obligatoire'),
        selectedLands: Yup.array().min(1, 'Au moins un terrain doit être sélectionné'),
        weekly: Yup.boolean(),
        openToPublic: Yup.boolean(),
        exceptions: Yup.array().of(Yup.date())
    });

    const formik = useFormik({
        initialValues: {
            type: reservationParameters?.type || '',
            selectedLands: reservationParameters?.lands || [],
            endDateRecursion: reservationParameters?.recursiveSchedule?.end || new Date(),
            weekly: reservationParameters?.recursiveSchedule?.weekly || false,
            openToPublic: reservationParameters?.openToPublic || false,
            exceptions: reservationParameters?.exceptions || []
        },
        validationSchema,
        onSubmit: values => {
            // Concaténer les exceptions existantes avec celles du formulaire
            const allExceptions = isRecursive
                ? [...(reservationParameters?.exceptions || []), ...values.exceptions]
                : [];

            // Éliminer les doublons en comparant les timestamps
            const uniqueExceptions = allExceptions.reduce((acc: Date[], current: Date) => {
                const exists = acc.some(date => date.getTime() === current.getTime());
                if (!exists) {
                    acc.push(current);
                }
                return acc;
            }, []);
            setReservationParameters({
                type: values.type,
                recursiveSchedule: isRecursive ? {
                    end: values.endDateRecursion,
                    weekly: values.weekly
                } : undefined,
                exceptions: uniqueExceptions,
                openToPublic:values.openToPublic,
                lands: values.selectedLands
            });
        }
    });

    return (
        <div className="bg-white p-4 rounded-lg shadow-md mb-4">
            <h3 className="text-lg font-semibold mb-3">Paramètres de réservation</h3>

            {/* Type de réservation avec autocomplétion */}
            <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-1">Type de réservation</label>
                <AsyncSelect
                    cacheOptions
                    defaultOptions={availableTypes.map((type: string) => ({ label: type, value: type }))}
                    loadOptions={loadTypeOptions}
                    isClearable
                    onChange={(option) => {
                        formik.setFieldValue('type', option ? option.value : '');
                    }}
                    onInputChange={(inputValue, { action }) => {
                        if (action === "input-change") {
                            formik.setFieldValue('type', inputValue);
                        }
                    }}
                    value={formik.values.type ? { label: formik.values.type, value: formik.values.type } : null}
                />

                {formik.errors.type && <p className="text-red-500 text-sm">{formik.errors.type}</p>}
            </div>
            <div className="mb-4 flex items-center">
                <input
                    type="checkbox"
                    id="recursive"
                    checked={formik.values.openToPublic}
                    onChange={toggleOpenSlots}
                />
                <label htmlFor="recursive" className="ml-2 text-sm text-gray-700">
                    Créneau ouvert
                </label>
            </div>

            {/* Sélection des terrains */}
            <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">Terrains</label>
                <div className="grid grid-cols-2 gap-2 max-h-40 overflow-y-auto">
                    {lands.map((court: Court) => (
                        <div key={court._id} className="flex items-center">
                            <input
                                type="checkbox"
                                id={`court-${court._id}`}
                                checked={formik.values.selectedLands.some(land => land._id === court._id)}
                                onChange={() => {
                                    const updatedLands = formik.values.selectedLands.some(land => land._id === court._id)
                                        ? formik.values.selectedLands.filter(land => land._id !== court._id)
                                        : [...formik.values.selectedLands, court];
                                    formik.setFieldValue('selectedLands', updatedLands);
                                }}
                            />
                            <label htmlFor={`court-${court._id}`} className="ml-2 text-sm text-gray-700 truncate">
                                {court.name}
                            </label>
                        </div>
                    ))}
                </div>
            </div>

            {/* Activer la récursivité */}
            <div className="mb-4 flex items-center">
                <input
                    type="checkbox"
                    id="recursive"
                    checked={isRecursive}
                    onChange={() => setIsRecursive(!isRecursive)}
                />
                <label htmlFor="recursive" className="ml-2 text-sm text-gray-700">
                    Activer la récursivité
                </label>
            </div>

            {/* Paramètres de récursion */}
            {isRecursive && (
                <div className="transition-opacity duration-300 ease-in-out opacity-100">
                    <div className="mb-4">
                        <label className="block text-sm font-medium text-gray-700 mb-2">Fin de la récursion</label>
                        <input
                            type="date"
                            className="w-full p-2 border border-gray-300 rounded-md"
                            value={format(formik.values.endDateRecursion, 'yyyy-MM-dd')}
                            onChange={(e) => formik.setFieldValue('endDateRecursion', new Date(e.target.value))}
                        />
                        <Slider
                            min={1}
                            max={180}
                            value={Math.round((formik.values.endDateRecursion.getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24))}
                            onChange={(_, value) => {
                                const newDate = new Date();
                                newDate.setDate(newDate.getDate() + (value as number));
                                formik.setFieldValue('endDateRecursion', newDate);
                            }}
                            valueLabelDisplay="auto"
                        />
                    </div>
                    {isWeeklyAllowed && (
                        <div className="mb-4 flex items-center">
                            <input
                                type="checkbox"
                                id="weeklyRecursion"
                                checked={formik.values.weekly}
                                onChange={() => formik.setFieldValue('weekly', !formik.values.weekly)}
                            />
                            <label htmlFor="weeklyRecursion" className="ml-2 text-sm text-gray-700">
                                Répéter chaque semaine
                            </label>
                        </div>
                    )}
                    {/* Exceptions */}
                    <div className="mb-4">
                        <label className="block text-sm font-medium text-gray-700 mb-2">Exceptions</label>
                        <div className="flex mb-2">
                            <input
                                type="date"
                                className="flex-1 p-2 border border-gray-300 rounded-l-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                                value={newException}
                                onChange={(e) => setNewException(e.target.value)}
                            />
                            <button
                                className="bg-blue-500 hover:bg-blue-600 text-white p-2 rounded-r-md transition-colors"
                                onClick={handleAddException}
                                type="button"
                            >
                                Add
                            </button>
                        </div>

                        {/* Exception list */}
                        {formik.values.exceptions.length > 0 && (
                            <div className="max-h-32 overflow-y-auto p-2 border border-gray-200 rounded-md">
                                <ul>
                                    {formik.values.exceptions.map((date, index) => (
                                        <li key={index} className="flex justify-between items-center py-1">
                                            <span>{format(date, 'MMM dd, yyyy')}</span>
                                            <button
                                                className="text-red-500 hover:text-red-700"
                                                onClick={() => handleRemoveException(date)}
                                                type="button"
                                            >
                                                ✕
                                            </button>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        )}
                    </div>
                </div>
            )}
            {/* Boutons d'action */}
            <div className="flex space-x-2">
                <button
                    className="flex-1 py-2 px-4 bg-blue-500 text-white rounded-md"
                    onClick={() => formik.handleSubmit()}
                    type="button"
                >
                    Appliquer
                </button>
                <button
                    className="py-2 px-4 bg-gray-200 text-gray-800 rounded-md"
                    onClick={() => {
                        formik.resetForm();
                        clearSelectedSlots();
                        setReservationParameters(undefined);
                    }}
                    type="button"
                >
                    Réinitialiser
                </button>
            </div>
        </div>
    );
};