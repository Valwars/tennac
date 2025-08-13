import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as Yup from 'yup';
import authService from "@/services/auth";
import sportsService from "@/services/sports";
import { useEffect, useState } from "react";

// Mise à jour de l'interface pour que profilePicture soit un FileList
interface SignUpFormData {
    firstName: string;
    lastName: string;
    email: string;
    password: string;
    confirmPassword: string;
    sports?: {
        [sport: string]: Record<string, string | boolean> | null;
    };
    gender?: string | null;
    profilePicture?: FileList;
    description?: string | null;
    formEnd: boolean;
}

// Schéma de validation de base
const baseValidationSchema = Yup.object().shape({
    firstName: Yup.string().required('Le prénom est requis'),
    lastName: Yup.string().required('Le nom est requis'),
    password: Yup.string()
        .min(8, 'Le mot de passe doit contenir au moins 8 caractères')
        .required('Le mot de passe est requis'),
    confirmPassword: Yup.string()
        .oneOf([Yup.ref('password')], 'Les mots de passe doivent correspondre')
        .required('La confirmation du mot de passe est requise'),
    gender: Yup.string().nullable().notRequired(),
    // On utilise mixed pour gérer un FileList
    profilePicture: Yup.mixed().nullable().notRequired(),
    description: Yup.string().nullable().notRequired(),
    formEnd: Yup.boolean().required('Le formulaire doit être terminé')
});

// Schéma de validation pour les sports (inchangé)
const createValidationSchema = (sportsData: any[], registeredEmails: string[]): Yup.ObjectSchema<any> => {
    const sportsValidation: Record<string, any> = {};

    if (sportsData && sportsData.length > 0) {
        sportsData.forEach((sport) => {
            const sportName = sport.name;
            const sportFieldsValidation: Record<string, any> = {};

            sportFieldsValidation['interested'] = Yup.boolean().notRequired();

            Object.keys(sport).forEach((fieldName) => {
                if (fieldName !== '_id' && fieldName !== 'name') {
                    sportFieldsValidation[fieldName] = Yup.string().when('interested', {
                        is: true,
                        then: () => Yup.string().required(`Ce champ est requis pour ${sportName}`),
                        otherwise: () => Yup.string().notRequired()
                    });
                }
            });

            sportsValidation[sportName] = Yup.object().shape(sportFieldsValidation).nullable();
        });
    }

    return Yup.object().shape({
        ...baseValidationSchema.fields,
        email: Yup.string()
            .email("Email invalide")
            .required("L'email est requis")
            .test("is-unique", "Cet email est déjà utilisé", (value) => {
                return value ? !registeredEmails.includes(value) : true;
            })
            .test("is-school-email", "L'email doit être un email ENAC ou ISAE-SUPAERO", (value) => {
                return value
                    ? /@enac\.fr$|@alumni\.enac\.fr$|@isae-supaero\.fr$|@isae-alumni\.net$|@student\.isae-supaero\.fr$/.test(value)
                    : false;
            }),
        sports: Yup.object().shape(sportsValidation).notRequired()
    });
};

const useSignUp = () => {
    const { sportsQuery, mailsQuery } = sportsService.useFetchSportsAndMails();
    const [validationSchema, setValidationSchema] = useState<Yup.ObjectSchema<any> | null>(null);

    const { mutate, isPending, error: authError, isError } = authService.useSignUpMutation();

    // La fonction onSubmit utilise une copie superficielle pour préserver le FileList intact
    const onSubmit = (formData: SignUpFormData) => {
        const data = { ...formData };

        // Filtrer les sports non sélectionnés
        if (data.sports) {
            const filteredSports: Record<string, Record<string, string>> = {};
            Object.entries(data.sports).forEach(([sportName, sportData]) => {
                if (sportData && sportData.interested) {
                    const { _id, ...restSportData } = sportData;
                    filteredSports[sportName] = { _id, ...restSportData } as Record<string, string>;
                }
            });
            data.sports = Object.keys(filteredSports).length > 0 ? filteredSports : undefined;
        }

        // Construction de l'objet FormData
        const formDataToSend = new FormData();
        formDataToSend.append("firstName", data.firstName);
        formDataToSend.append("lastName", data.lastName);
        formDataToSend.append("email", data.email);
        formDataToSend.append("password", data.password);
        formDataToSend.append("confirmPassword", data.confirmPassword);
        formDataToSend.append("formEnd", data.formEnd.toString());

        if (data.gender) {
            formDataToSend.append("gender", data.gender);
        }
        if (data.description) {
            formDataToSend.append("description", data.description);
        }
        if (data.sports) {
            formDataToSend.append("sports", JSON.stringify(data.sports));
        }

        // Ajout du fichier si présent (profilePicture est un FileList)
        if (data.profilePicture && data.profilePicture.length > 0) {
            console.log("file :", data.profilePicture[0]);
            formDataToSend.append("file", data.profilePicture[0]);
        }

        mutate(formDataToSend);
    };

    const { register, handleSubmit, formState: { errors }, trigger, setValue, watch } = useForm<SignUpFormData>({
        resolver: yupResolver(validationSchema ?? baseValidationSchema),
        mode: 'onChange'
    });

    const getFieldsForStep = (stepNumber: number): ReadonlyArray<string> => {
        switch (stepNumber) {
            case 1:
                return ['firstName', 'lastName', 'email', 'password', 'confirmPassword'];
            case 2:
                return ['sports'];
            case 3:
                return ['gender', 'profilePicture'];
            case 4:
                return ['formEnd'];
            default:
                return [];
        }
    };

    const mergedError = sportsQuery.isError || mailsQuery.isError || authError;
    const mergedPending = isPending || sportsQuery.isLoading || mailsQuery.isLoading;
    useEffect(() => {
        console.log("data :", sportsQuery.data);
        if (sportsQuery.data && mailsQuery.data) {
            const schema = createValidationSchema(sportsQuery.data, mailsQuery.data);
            setValidationSchema(schema);
        }
    }, [sportsQuery.data, mailsQuery.data]);

    return {
        register,
        handleSubmit,
        errors,
        onSubmit,
        isPending: mergedPending,
        error: mergedError,
        isError,
        trigger,
        getFieldsForStep,
        setValue,
        watch,
        sports: sportsQuery.data
    };
};

export default useSignUp;