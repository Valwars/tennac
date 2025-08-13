import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import { useNavigate } from 'react-router-dom';
import * as Yup from 'yup';
import authService from "@/services/auth";
import {useUserContext} from "@/provider/UserProvider.tsx";


interface LoginFormData {
    email: string;
    password: string;
}

const validationSchema = Yup.object().shape({
    email: Yup.string().email('Adresse email invalide').required('Email obligatoire'),
    password: Yup.string().min(6, 'Le mot de passe doit contenir au moins 6 caractères').required('Mot de passe obligatoire'),
});

const useLogin = () => {
    const navigate = useNavigate();
    const {
        register,
        handleSubmit,
        formState: { errors },
    } = useForm<LoginFormData>({
        resolver: yupResolver(validationSchema),
    });

    const { mutate, isPending, error, isError } = authService.useSignInMutation();
    const {setUser} = useUserContext();

    const onSubmit = (data: LoginFormData) => {
        mutate(data, {
            onSuccess: (response) => {
                console.log('Connexion réussie:', response);
                setUser(response.user);
                localStorage.setItem('token', response.token);
                navigate('/');


            },
            onError: (err) => {
                console.error('Erreur de connexion:', err);
            },
        });
    };

    return {
        register,
        handleSubmit,
        errors,
        onSubmit,
        isPending,
        error,
        isError,
    };
};

export default useLogin;