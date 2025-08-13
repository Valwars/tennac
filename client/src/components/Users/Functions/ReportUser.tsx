import IconButton from "@/components/IconButton/IconButton.tsx";
import { CircleAlert, Loader2, Check } from "lucide-react";
import userService from "@/services/users";
import { useQueryClient } from "@tanstack/react-query";

const ReportUser = ({ user_id, isAlreadyReported }: { user_id: string; isAlreadyReported: boolean }) => {
    const mutation = userService.useReportUserMutation();
    const queryClient = useQueryClient();
    const isReported = mutation.isSuccess || isAlreadyReported;

    const handleReport = async () => {
        if (!user_id || mutation.isPending || mutation.isSuccess || isReported) return;

        if (!window.confirm("Voulez-vous signaler cet utilisateur ?")) return;

        // Demande des détails du signalement
        const details = window.prompt("Veuillez entrer les détails du signalement (facultatif) :") || "";

        try {
            await mutation.mutateAsync({ user_id, details });
            await queryClient.refetchQueries({ queryKey: ["user-details", user_id], type: "active" });
        } catch (err) {
            console.error("Erreur lors du signalement :", err);
        }
    };

    // Définition du libellé et de l'icône en fonction de l'état de la mutation
    let label = "";
    let icon = null;

    if (mutation.isPending) {
        label = "Chargement…";
        icon = <Loader2 className="animate-spin" />;
    } else if (mutation.isError) {
        label = "Signaler";
        icon = <CircleAlert color="red" />;
    } else {
        label = isReported ? "Vous avez signalé cet utilisateur" : "Signaler";
        icon = isReported ? <Check color="green" /> : <CircleAlert color="red" />;
    }

    return (
        <IconButton onClick={handleReport}>
            {icon} {label}
        </IconButton>
    );
};

export default ReportUser;