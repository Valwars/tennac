import IconButton from "@/components/IconButton/IconButton.tsx";
import { CircleAlert, Loader2, Check } from "lucide-react";
import userService from "@/services/users";

const ReportLand = ({ land_id }: { land_id: string }) => {
    const mutation = userService.useReportLandMutation();

    const isReported = mutation.isSuccess;

    const handleReport = async () => {
        if (!land_id || mutation.isPending || mutation.isSuccess || isReported) return;

        // Demander une confirmation avant le signalement
        if (!window.confirm("Voulez-vous signaler ce terrain ?")) return;

        // Demander les détails du signalement
        const details = window.prompt("Veuillez entrer les détails du signalement (facultatif) :") || "";

        try {
            await mutation.mutateAsync({ land_id, details });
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
        label = isReported ? "Vous avez signalé ce terrain" : "Signaler";
        icon = isReported ? <Check color="green" /> : <CircleAlert color="red" />;
    }

    return (
        <IconButton onClick={handleReport} className="scale-80">
            {icon} {label}
        </IconButton>
    );
};

export default ReportLand;