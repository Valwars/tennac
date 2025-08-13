
import { Link } from 'react-router-dom';
import useLogin from "@/hooks/forms/useLogin.ts";
import {Loader2} from "lucide-react";

const LoginForm = () => {

    const { register, handleSubmit, errors, onSubmit, isPending, error, isError } = useLogin();

    return (
        <div className="p-4 md:p-14 flex flex-col gap-4 items-center justify-center h-full">
            <h2>Se connecter</h2>
            <form onSubmit={handleSubmit(onSubmit)} className="w-full md:w-[400px] mt-2">
                <div className="flex flex-col gap-1">
                    <label htmlFor="email">Identifiant ENAC</label>
                    <input
                        type="email"
                        {...register('email')}
                        id="email"
                        placeholder="nom.prenom@enac.fr"
                        className={`border p-2 ${errors.email ? 'border-red-500' : 'border-gray-300'} rounded-sm`}
                    />
                    {errors.email && <p className="text-red-500 text-sm">{errors.email.message}</p>}
                </div>
                <div className="flex flex-col gap-1 mt-4">
                    <label htmlFor="password">Mot de passe</label>
                    <input
                        type="password"
                        {...register('password')}
                        id="password"
                        placeholder="Mot de passe"
                        className={`border p-2 ${errors.password ? 'border-red-500' : 'border-gray-300'}  rounded-sm`}
                    />
                    {errors.password && <p className="text-red-500 text-sm">{errors.password.message}</p>}
                </div>
                <Link to={"/forget"} className="w-fit mt-7 block !underline text-sm ml-auto">Mot de passse oublié ?</Link>

                {isError && <p className="text-red-500 mt-2 text-sm">{(error as Error).message}</p>}
                <button type="submit" className="mt-6 p-2 bg-tag px-7 text-white hover:bg-tag rounded-lg font-semibold mx-auto block" disabled={isPending}>
                    {isPending ? <Loader2 className={"animate-spin"} color={"white"}/> : 'Connexion'}
                </button>
                <Link to={"/signup"} className="text-blue-500 text-center mt-7 block !underline text-sm">Pas encore de compte ? Inscrivez-vous</Link>

            </form>
        </div>
    );
};

export default LoginForm;