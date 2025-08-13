import { FormEvent, useState } from "react";
import { Loader2 } from "lucide-react";
import {Link, useParams} from "react-router-dom";
import authService from "@/services/auth";
import {toast} from "react-toastify";

const ResetPassword = () => {
    const {token} = useParams();

    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const { mutate, isPending, error } = authService.useResetPassword();

    const handleSubmit = (e: FormEvent) => {
        e.preventDefault();
        if (password !== confirmPassword) {
            toast.error("Les mots de passe ne correspondent pas.");
            return;
        }
        mutate({ token : token || "", newPassword: password });
    };

    return (
        <div className="p-4 md:p-14 flex flex-col gap-4 items-center justify-center h-full">
            <h2>Nouveau mot de passe</h2>
            <form onSubmit={handleSubmit} className="w-full md:w-[400px] mt-2">
                <div className="flex flex-col gap-1">
                    <label htmlFor="password">Nouveau mot de passe</label>
                    <input
                        type="password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        id="password"
                        placeholder="Entrez un nouveau mot de passe"
                        className="border p-2 border-gray-300 rounded-sm"
                    />
                </div>
                <div className="flex flex-col gap-1 mt-4">
                    <label htmlFor="confirm-password">Confirmez le mot de passe</label>
                    <input
                        type="password"
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        id="confirm-password"
                        placeholder="Confirmez le mot de passe"
                        className="border p-2 border-gray-300 rounded-sm"
                    />
                </div>
                {error && <p className="text-red-500 text-sm mt-2">{error.message}</p>}
                <button type="submit" className="mt-6 p-2 bg-tag px-7 text-white hover:bg-tag rounded-lg font-semibold mx-auto block" disabled={isPending}>
                    {isPending ? <Loader2 className="animate-spin" color="white" /> : 'Modifier'}
                </button>
                <Link to="/login" className="text-blue-500 text-center mt-7 block !underline text-sm">Retour à la connexion</Link>
            </form>
        </div>
    );
};

export default ResetPassword;