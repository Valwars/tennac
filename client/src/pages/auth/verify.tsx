
import {useParams} from "react-router-dom";
import authService from "@/services/auth";
import {useEffect} from "react";

const VerifyPage = () => {
    const {token} = useParams();
    const verify = authService.useVerifyEmail();

    const handleVerify = () => {
        verify.mutate(token || "");
    }

    useEffect(() => {
        handleVerify();
    }, [token]);

    return(
        <div className={"w-full md:w-fit mx-auto h-fit md:h-full pb-8 mt-3"}>
            {
                verify.isPending ? (
                    <p className={"text-center"}>Vérification en cours...</p>
                ) : verify.isSuccess ? (
                    <p className={"text-center"}>Votre adresse e-mail a été vérifiée avec succès !</p>
                ) : (
                    <p className={"text-center text-red-500"}>Erreur lors de la vérification de l'adresse e-mail.</p>
                )
            }
        </div>

    )
};

export default VerifyPage;