import {ReactNode} from "react";

interface StepIndicatorProps {
    currentStep: number;
    steps: string[];
    onStepClick: (step: number) => void;
}

export const StepIndicator = ({ currentStep, steps, onStepClick }: StepIndicatorProps) => {
    return (
        <ol className="flex items-center w-full mb-4">
            {steps.map((_, index: number) => (
                <li key={index} className={`flex items-center ${index !== steps.length - 1 ? 'w-full' : ''}`}>
                    <button
                        onClick={() => onStepClick(index + 1)}
                        className={`flex items-center justify-center w-8 h-8 md:w-10 md:h-10 rounded-full shrink-0
              ${index < currentStep ? 'bg-tag' : 'bg-gray-200'}
              transform transition-all duration-200 hover:scale-110 cursor-pointer
              ${index <= currentStep ? 'hover:bg-tag' : 'cursor-not-allowed'}`}
                        disabled={index > currentStep}
                    >
            <span className={`text-xs md:text-sm font-medium 
              ${index < currentStep ? 'text-white' : 'text-orange-400'}
              transition-colors duration-200`}>
              {index + 1}
            </span>
                    </button>
                    {index !== steps.length - 1 && (
                        <div className={`w-full h-1 transition-all duration-500 ease-in-out
              ${index < currentStep - 1 ? 'bg-tag' : 'bg-gray-200'}`} />
                    )}
                </li>
            ))}
        </ol>
    );
};

interface StepContentProps {
    children: ReactNode;
    isActive: boolean;
}

export const StepContent = ({ children, isActive }: StepContentProps) => (
    <div className={`transition-all duration-300 transform
    ${isActive ? 'opacity-100 translate-x-0' : 'opacity-0 translate-x-full absolute'}`}>
        {children}
    </div>
);
export const renderSportFields = (sport: any, register: any, errors: any, setValue: any, watch: any) => {
    const sportName = sport._id;
    const sportChecked = watch(`sports.${sportName}.interested`) === true;

    const inputClasses = "mt-1 block w-auto rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 transition-all duration-200 text-sm";
    const labelClasses = "block text-sm font-medium text-gray-700 mb-1";
    const errorClasses = "text-red-500 text-xs mt-1";

    // Case à cocher pour sélectionner le sport
    const checkboxField = (
        <div className="mb-3 flex items-center">
            <input
                type="checkbox"
                id={`sports.${sportName}.interested`}
                {...register(`sports.${sportName}.interested`)}
                className="h-4 w-4 text-blue-600 rounded focus:ring-blue-500 mr-2"
                onChange={(e) => {
                    // Si décoché, on réinitialise toutes les valeurs du sport

                                setValue(`sports.${sportName}.interested`, e.target.checked );


                }}
            />
            <label htmlFor={`sports.${sportName}.interested`} className="text-sm font-medium text-gray-700">
                Je suis intéressé(e) par le {sport.name}
            </label>
        </div>
    );

    // Si le sport n'est pas sélectionné, on retourne uniquement la case à cocher
    if (!sportChecked) {
        return [checkboxField];
    }

    // Sinon, on affiche la case à cocher suivie des champs du sport
    const sportFields: JSX.Element[] = [checkboxField];

    // Itérer sur chaque champ (ranks, levels, matchTypes, etc.)
    Object.keys(sport).forEach((fieldName) => {
        // Ignorer les champs non pertinents comme '_id' et 'name'
        if (fieldName !== '_id' && fieldName !== 'name' ) {
            const fieldData = sport[fieldName];

            if (Array.isArray(fieldData)) {
                sportFields.push(
                    <div key={`${sportName}-${fieldName}`} className=" w-auto mb-3 ml-6">
                        <label className={labelClasses}>{fieldName}</label>
                        <select
                            {...register(`sports.${sportName}.${fieldName}`, {
                                required: sportChecked ? 'Ce champ est requis' : false
                            })}
                            className={inputClasses}
                        >
                            <option value="">Sélectionnez une option</option>
                            {fieldData.map((option: string, index: number) => (
                                <option key={index} value={option}>
                                    {option}
                                </option>
                            ))}
                        </select>
                        {errors.sports?.[sportName]?.[fieldName] &&
                            <p className={errorClasses}>{errors.sports[sportName][fieldName].message}</p>}
                    </div>
                );
            }
        }
    });

    return sportFields;
};