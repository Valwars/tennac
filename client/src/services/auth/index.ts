import {useMutation, useQuery, useQueryClient} from "@tanstack/react-query";
import {
	login,
	signUp,
	getLoggedUser,
	resetPassword,
	requestPasswordReset,
	changePassword, updateUserProfile, verifyEmail, askForEmailVerification
} from "@/services/auth/apiCalls.ts";
import {toast} from "react-toastify";
import {useNavigate} from "react-router-dom";

const authService = {
	useSignInMutation: ()  => {
		return useMutation({
			mutationFn: login
		});
	},
	useFetchUser: () => {
		return useQuery({
			queryKey: ["user"],
			queryFn: getLoggedUser,
			enabled: !!localStorage.getItem("token"),
			refetchOnWindowFocus :false
		});
	},
	useSignUpMutation() {
		return useMutation({
			mutationFn: signUp,
			onSuccess : () => {
				toast.success("Inscription réussie, vous pouvez vous connecter.");
			},
			onError : (error) => {
				toast.error(error.message);
			}
		});
	},
	useRequestPasswordReset() {
		return useMutation({
			mutationFn: requestPasswordReset,
			onSuccess : () => {
				toast.success("Un email de réinitialisation a été envoyé à votre adresse.");
			},
			onError : (error) => {
				toast.error(error.message);
			}

		});
	},
	useResetPassword() {
		const navigate = useNavigate()
		return useMutation({
			mutationFn: resetPassword,
			onSuccess : () => {
				toast.success("Votre mot de passe a été réinitialisé avec succès, connectez vous.");
				navigate("/signin");
			},
			onError : (error) => {
				toast.error(error.message);
			}
		});
	},
	useChangePassword() {
		return useMutation({
			mutationFn: changePassword,
			onSuccess: () => {
				toast.success("Votre mot de passe a été changé avec succès.");
			},
			onError: (error) => {
				toast.error(error.message);
			}
		});
	},
	useUpdateUserProfile() {

		return useMutation({
			mutationFn: updateUserProfile,
			onSuccess: () => {
				toast.success("Profil mis à jour avec succès !");
				window.location.reload();
			},
			onError: (error) => {
				toast.error(error.message);
			}
		});
	},
	useVerifyEmail() {
		const queryClient = useQueryClient();
		return useMutation({
			mutationFn: verifyEmail,
			onSuccess: async() => {
				toast.success("Votre email a été vérifié avec succès.");
				await queryClient.invalidateQueries({queryKey: ["user"]});
			},
			onError: (error) => {
				toast.error(error.message);
			}
		});
	},
	useAskForVerification () {
		return useMutation({
			mutationFn : askForEmailVerification,
			onSuccess: () => {
				toast.success("Un email de vérification a été envoyé à votre adresse.");
			},
			onError: (error) => {
				toast.error(error.message);
			}
		});
	}
};


export default authService;
