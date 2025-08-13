import { useState } from 'react';
import { StepIndicator, StepContent, renderSportFields } from "@/components/Forms/SignUpFormUtilities.tsx";
import useSignUp from "@/hooks/forms/useSignUp.ts";
import {Link, useNavigate} from "react-router-dom";

const SignUpForm = () => {
    const [step, setStep] = useState(1);
    const steps = ['Informations', 'Sports', 'Profil', 'Validated'];
    const navigate = useNavigate();

    const { register, handleSubmit, errors, onSubmit, trigger, getFieldsForStep, setValue, sports, watch } = useSignUp();
    const [completedSteps, setCompletedSteps] = useState<number[]>([]);

    const handleStepClick = async (newStep: number) => {
        // Empêche de naviguer vers "Validated" tant que les autres ne sont pas validées
        if (newStep === steps.length) return;

        // Permet de revenir uniquement aux étapes déjà validées
        if (newStep < step || completedSteps.includes(newStep)) {
            setStep(newStep);
        }
    };

    const handleNextStep = async () => {
        const isValid = await trigger(getFieldsForStep(step) as any);
        if (isValid) {
            setCompletedSteps([...completedSteps, step]);
            setStep(step + 1);
        }
    };

    const handlePreviousStep = () => {
        if (step > 1 && step < steps.length) {
            setStep(step - 1);
        }
    };

    const handleLastStep = async () => {
        setValue("formEnd", true, { shouldValidate: true, shouldDirty: true });

        // Filtrer les sports non sélectionnés avant de soumettre
        const formValues = watch();
        if (formValues.sports) {
            Object.keys(formValues.sports).forEach(sportName => {
                if (formValues && formValues?.sports?.[sportName] && !formValues.sports[sportName].interested) {
                    setValue(`sports.${sportName}`, null as any);
                }
            });
        }

        const isValid = await trigger();
        if (isValid) {
            await handleSubmit(onSubmit)();
            setStep(step + 1);
        }
    };

    const renderStep = () => {
        const inputClasses = "mt-1 block h-8 w-full rounded-md border border-gray-300 px-2 focus:border-blue-500 focus:ring-blue-500 transition-all duration-200 text-sm";
        const labelClasses = "block text-sm font-medium text-gray-700 mb-1";
        const errorClasses = "text-red-500 text-xs mt-1";

        const stepsContent = {
            1: (
                <div className="space-y-3 h-full">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        <div>
                            <label className={labelClasses}>Prénom</label>
                            <input {...register('firstName')} className={inputClasses} type="text" />
                            {errors.firstName && <p className={errorClasses}>{errors.firstName.message}</p>}
                        </div>
                        <div>
                            <label className={labelClasses}>Nom</label>
                            <input {...register('lastName')} className={inputClasses} type="text" />
                            {errors.lastName && <p className={errorClasses}>{errors.lastName.message}</p>}
                        </div>
                    </div>
                    <div>
                        <label className={labelClasses}>Email</label>
                        <input {...register('email')} className={inputClasses} type="email" />
                        {errors.email && <p className={errorClasses}>{errors.email.message}</p>}
                    </div>
                    <div>
                        <label className={labelClasses}>Mot de passe</label>
                        <input {...register('password')} className={inputClasses} type="password" />
                        {errors.password && <p className={errorClasses}>{errors.password.message}</p>}
                    </div>
                    <div>
                        <label className={labelClasses}>Confirmer le mot de passe</label>
                        <input {...register('confirmPassword')} className={inputClasses} type="password" />
                        {errors.confirmPassword && <p className={errorClasses}>{errors.confirmPassword.message}</p>}
                    </div>
                </div>
            ),
            2: (
                <div className="space-y-3">
                    {sports ? (
                        sports.map((sport) => (
                            <div key={sport._id} className="p-4 w-auto shadow-sm bg-gray-50 rounded-md">
                                {renderSportFields(sport, register, errors, setValue, watch)}
                            </div>
                        ))
                    ) : (
                        <div className="text-center p-4">
                            <p className="text-gray-500">Chargement des sports...</p>
                        </div>
                    )}
                </div>
            ),
            3: (
                <div className="space-y-3">
                    <div>
                        <label className={labelClasses}>Genre (optionnel)</label>
                        <select {...register('gender')} className={inputClasses}>
                            <option value="">Préfère ne pas préciser</option>
                            <option value="homme">Homme</option>
                            <option value="femme">Femme</option>
                            <option value="autre">Autre</option>
                        </select>
                    </div>
                    <div>
                        <label className="block text-sm font-medium mb-1">Photo de profil (optionnel)</label>
                        <input
                            {...register('profilePicture')}
                            type="file"
                            accept="image/*"
                            className="mt-1 block w-full text-sm border border-gray-300 px-2 rounded-md"
                        />
                    </div>
                    <div>
                        <label className={labelClasses}>Décris-toi en quelques mots (optionnel)</label>
                        <textarea {...register('description')} className="mt-1 block w-full text-sm border border-gray-300 px-2 rounded-md" />
                    </div>
                </div>
            ),
            4: (
                <div className="space-y-3 text-center">
                    <div className="text-green-500 text-7xl mb-3 animate-fade-in">
                        ✔️
                    </div>
                    <h2 className="text-xl font-semibold text-gray-900">
                        Félicitations !
                    </h2>
                    <p className="text-gray-700">
                        Votre inscription est presque terminée.
                    </p>
                    <p className="text-sm text-gray-600 mt-2">
                        Nous vous enverrons un email sous peu afin de valider votre inscription.
                        N'oubliez pas de confirmer votre adresse email pour finaliser l'inscription.
                    </p>
                </div>
            )
        };

        return (
            <div className="h-full w-[95]">
                {Object.entries(stepsContent).map(([key, content]) => (
                    <StepContent key={key} isActive={step === Number(key)}>
                        {content}
                    </StepContent>
                ))}
            </div>
        );
    };

    return (
        <div className="p-4 md:p-14 flex flex-col gap-4 items-center justify-center h-full">
            <h2>Créer un compte</h2>
            <StepIndicator currentStep={step} steps={steps} onStepClick={handleStepClick} />

            <form className="w-full md:w-[400px] mt-2" onSubmit={handleSubmit(onSubmit)}>
                {renderStep()}

                <div className="flex justify-between pt-2 relative z-10">
                    {step > 1 && step < steps.length && (
                        <button
                            type="button"  // Précise type "button" pour éviter une soumission involontaire
                            onClick={handlePreviousStep}
                            className="px-3 py-1.5 text-sm bg-gray-200 text-gray-700 rounded-md hover:bg-gray-300 transition-all duration-200"
                        >
                            Précédent
                        </button>
                    )}
                    {step < steps.length - 1 && (
                        <button
                            type="button"
                            onClick={handleNextStep}
                            className="px-3 py-1.5 text-sm bg-blue-600 text-white rounded-md hover:bg-blue-700 ml-auto transition-all duration-200"
                        >
                            Suivant
                        </button>
                    )}
                    {step === steps.length - 1 && (
                        <button
                            type="button" // On gère la soumission via onClick et handleLastStep
                            onClick={handleLastStep}
                            className="px-3 py-1.5 text-sm bg-green-600 text-white rounded-md hover:bg-green-700 ml-auto"
                        >
                            Valider
                        </button>
                    )}
                    {step === steps.length && (
                        <button
                            type="button"
                            onClick={() => navigate("/signIn")}
                            className="px-3 py-1.5 text-sm bg-green-600 text-white rounded-md hover:bg-green-700 ml-auto"
                        >
                            Se connecter
                        </button>
                    )}
                </div>
            </form>
            <Link to={"/signIn"} className="text-blue-500 text-center mt-8 block !underline text-sm">Déjà un compte ? Connectez-vous</Link>

        </div>
    );
};

export default SignUpForm;