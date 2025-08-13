import {FormEvent, useState} from "react";
import { Loader2 } from "lucide-react";
import { Link } from "react-router-dom";
import authService from "@/services/auth";

const ForgetRequest = () => {
    const [email, setEmail] = useState('');
    const { mutate, isPending, error } = authService.useRequestPasswordReset();

    const handleSubmit = (e : FormEvent) => {
        e.preventDefault();
        mutate({email});
    };

    return (
        <div className="p-4 md:p-14 flex flex-col gap-4 items-center justify-center h-full">
            <h2>Réinitialisation du mot de passe</h2>
            <form onSubmit={handleSubmit} className="w-full md:w-[400px] mt-2">
                <div className="flex flex-col gap-1">
                    <label htmlFor="email">Adresse e-mail</label>
                    <input
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        id="email"
                        placeholder="nom.prenom@exemple.com"
                        className="border p-2 border-gray-300 rounded-sm"
                    />
                </div>
                {error && <p className="text-red-500 text-sm mt-2">{error.message}</p>}
                <button type="submit" className="mt-6 p-2 bg-tag px-7 text-white hover:bg-tag rounded-lg font-semibold mx-auto block" disabled={isPending}>
                    {isPending ? <Loader2 className="animate-spin" color="white" /> : 'Envoyer'}
                </button>
                <Link to="/signin" className="text-blue-500 text-center mt-7 block !underline text-sm">Retour à la connexion</Link>
            </form>
        </div>
    );
};

export default ForgetRequest;