import {AxiosError} from "axios";
import axiosClient, {ErrorMessage} from "@/services/client.ts";
import {ROUTES} from "@/utils/apiRoutes.ts";


export const login = async (data: { email: string; password: string }) => {
	try {
		const response = await axiosClient.post(ROUTES.USERS.LOGIN, data);
		return response.data;
	}catch (error) {

		const errorMessage = (((error as AxiosError).response?.data) as ErrorMessage).message;
		throw new Error(errorMessage || (error as AxiosError).message);
	}
}

export const signUp = async (data:FormData) => {
	try {
		const response = await axiosClient.post(ROUTES.USERS.REGISTER, data, {
			headers: {
				"Content-Type": "multipart/form-data"
			}
		});
		return response.data;
	}catch (error) {

		const errorMessage = (((error as AxiosError).response?.data) as ErrorMessage).message;
		throw new Error(errorMessage || (error as AxiosError).message);
	}
}

export const getLoggedUser = async () => {
	try{
		const response = await axiosClient.get(ROUTES.USERS.GET_AUTHENTICATED_USER);
		return response.data;
	}catch (error) {
		const errorMessage = (((error as AxiosError).response?.data) as ErrorMessage).message;
		throw new Error(errorMessage || (error as AxiosError).message);
	}
}

export const requestPasswordReset = async (data: { email: string }) => {
	try {
		const response = await axiosClient.post(ROUTES.USERS.REQUEST_PASSWORD_RESET, data);
		return response.data;
	} catch (error) {
		const errorMessage = (((error as AxiosError).response?.data) as ErrorMessage).message;
		throw new Error(errorMessage || (error as AxiosError).message);
	}
};

export const resetPassword = async (data: { token: string; newPassword: string }) => {
	try {
		const response = await axiosClient.post(ROUTES.USERS.RESET_PASSWORD, data);
		return response.data;
	} catch (error) {
		const errorMessage = (((error as AxiosError).response?.data) as ErrorMessage).message;
		throw new Error(errorMessage || (error as AxiosError).message);
	}
};

export const changePassword = async (data: {  oldPassword: string; newPassword: string; confirmNewPassword: string }) => {
	try {
		const response = await axiosClient.post(ROUTES.USERS.CHANGE_PASSWORD, data);
		return response.data;
	} catch (error) {
		const errorMessage = (((error as AxiosError).response?.data) as ErrorMessage).message;
		throw new Error(errorMessage || (error as AxiosError).message);
	}
};
export const updateUserProfile = async (data: FormData) => {
	try {
		const response = await axiosClient.patch(ROUTES.USERS.UPDATE_PROFILE, data, {
			headers: {
				"Content-Type": "multipart/form-data"
			}
		});
		return response.data;
	} catch (error) {
		const errorMessage = (((error as AxiosError).response?.data) as ErrorMessage).message;
		throw new Error(errorMessage || (error as AxiosError).message);
	}
}

export const verifyEmail = async (token: string) => {
	try {
		const response = await axiosClient.get(`${ROUTES.USERS.VERIFY_EMAIL(token)}`);
		return response.data;
	} catch (error) {
		const errorMessage = (((error as AxiosError).response?.data) as ErrorMessage).message;
		throw new Error(errorMessage || (error as AxiosError).message);
	}
}

export const askForEmailVerification = async () => {
	try {
		const response = await axiosClient.post(ROUTES.USERS.ASK_FOR_VERIF);
		return response.data;
	} catch (error) {
		const errorMessage = (((error as AxiosError).response?.data) as ErrorMessage).message;
		throw new Error(errorMessage || (error as AxiosError).message);
	}
}