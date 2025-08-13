import { useForm } from "react-hook-form";
import authService from "@/services/auth";

const ChangePasswordForm = ({ onClose }: { onClose: () => void }) => {
    const { register, handleSubmit, watch, formState: { errors } } = useForm();
    const changePwd = authService.useChangePassword();

    const onSubmit = (data: any) => {
        try{
            changePwd.mutate({
                oldPassword: data.oldPassword,
                newPassword: data.newPassword,
                confirmNewPassword: data.confirmPassword
            });
            onClose()
        }catch (error) {
            console.error("Error changing password:", error);
        }
    };

    return (
        <form
            onSubmit={handleSubmit(onSubmit)}
            className="p-6 max-w-md mx-auto mt-4"
        >
            <h2 className="text-xl font-semibold mb-4">Changer de mot de passe</h2>

            {changePwd.error && <p className="text-red-500 text-sm">{changePwd.error.message}</p>}

            <div className="mb-4">
                <label className="block text-sm font-medium mb-1">Ancien mot de passe</label>
                <input
                    type="password"
                    {...register("oldPassword", { required: "Ce champ est requis" })}
                    className="w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                {errors.oldPassword && <p className="text-red-500 text-sm">{errors.oldPassword.message  as string}</p>}
            </div>

            <div className="mb-4">
                <label className="block text-sm font-medium mb-1">Nouveau mot de passe</label>
                <input
                    type="password"
                    {...register("newPassword", { required: "Ce champ est requis", minLength: { value: 6, message: "Au moins 6 caractères" } })}
                    className="w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                {errors.newPassword && <p className="text-red-500 text-sm">{errors.newPassword.message  as string}</p>}
            </div>

            <div className="mb-4">
                <label className="block text-sm font-medium mb-1">Confirmez le nouveau mot de passe</label>
                <input
                    type="password"
                    {...register("confirmPassword", {
                        required: "Ce champ est requis",
                        validate: (value) => value === watch("newPassword") || "Les mots de passe ne correspondent pas"
                    })}
                    className="w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                {errors.confirmPassword && <p className="text-red-500 text-sm">{errors.confirmPassword.message as string}</p>}
            </div>

            <button
                type="submit"
                disabled={changePwd.isPending }
                className="bg-blue-500 text-white px-4 py-2 rounded-md w-full"
            >
                {changePwd.isPending ? "Mise à jour..." : "Changer le mot de passe"}
            </button>
        </form>
    );
};

export default ChangePasswordForm;