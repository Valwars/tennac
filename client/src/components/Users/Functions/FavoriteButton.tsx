import { useState } from "react";
import IconButton from "@/components/IconButton/IconButton.tsx";
import { Heart, Loader2, AlertCircle } from "lucide-react";
import favoritesService from "@/services/favorites";
import {useQueryClient} from "@tanstack/react-query";

const FavoriteButton = ({ userId, isAlreadyFav }: { userId: string; isAlreadyFav: boolean }) => {
    // État local pour suivre si l'utilisateur est en favoris
    const [isInFavorite, setIsInFavorite] = useState(isAlreadyFav);
    const mutation = favoritesService.useAddInFavoriteMutation();
    const queryClient = useQueryClient();

    const handleFavorite = async () => {
        if (!userId || mutation.isPending) return;
        try {
            await mutation.mutateAsync(userId);
            // Bascule de l'état après un succès de mutation
            setIsInFavorite(prev => !prev);
            await  queryClient.refetchQueries({ queryKey : ["user-details", userId], type: 'active'});
        } catch (err) {
            // Gestion d'erreur complémentaire si nécessaire
        }
    };

    // Définition du libellé et de l'icône en fonction de l'état de la mutation et de l'état local
    let label = "";
    let icon = null;

    if (mutation.isPending) {
        label = "Chargement...";
        icon = <Loader2 className="animate-spin" />;
    } else if (mutation.isError) {
        label = isInFavorite ? "Retirer des favoris" : "Ajouter en favoris";
        icon = <AlertCircle color="red" />;
    } else {
        label = isInFavorite ? "Retirer des favoris" : "Ajouter en favoris";
        icon = <Heart className="text-red-500" fill={isInFavorite ? "#fb2c36" : "white"} />;
    }

    return (
        <IconButton onClick={handleFavorite}>
            {icon} <div className={"hidden lg:block"}>{label}</div>
        </IconButton>
    );
};

export default FavoriteButton;