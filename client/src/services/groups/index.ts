import {useMutation, useQuery, useQueryClient} from "@tanstack/react-query";
import {
    getGroups,
    createGroup,
    updateUserGroups,
    getGroupDetails,
    deleteGroup,
    patchGroup
} from "@/services/groups/apiCalls.ts";
import {toast} from "react-toastify";
import {useNavigate} from "react-router-dom";

const groupsService = {
    useFetchGroups: () => {
        return useQuery({
            queryKey: ["groups"],
            queryFn: getGroups,
            refetchOnWindowFocus :false,
        });
    },
    useCreateGroup: () => {
        const queryClient = useQueryClient();

        return useMutation(
            {
                mutationFn : createGroup,
                onSuccess : () => {
                    queryClient.refetchQueries({queryKey:["groups"]});
                    toast.success("Groupe créé avec succès");
                },
                onError : (_) => {
                    toast.error("Une erreur est survenue lors de la création du groupe.");
                }
            }
        )
    },
    useUpdateUserGroups: () => {
        const queryClient = useQueryClient();

        return useMutation(
            {
                mutationFn : updateUserGroups,
                onSuccess : () => {
                    queryClient.refetchQueries({queryKey:["groups"]});
                },
                onError : (_) => {
                    toast.error("Une erreur est survenue lors de la création du groupe.");
                }
            }
        )
    },
    useFetchGroupDetails: (groupId: string) => {
        return useQuery({
            queryKey: ["groupDetails", groupId],
            queryFn: () => getGroupDetails(groupId),
            refetchOnWindowFocus: false,
        });
    },

    useDeleteGroup : () => {
        const queryClient = useQueryClient();
        const navigate = useNavigate();
        return useMutation({
            mutationFn : deleteGroup,
            onSuccess : () => {
                queryClient.refetchQueries({queryKey:["groups"]});
                navigate("/groups");
                toast.success("Groupe supprimé avec succès");
            },
            onError : (_) => {
                toast.error("Une erreur est survenue lors de la suppression du groupe.");
            }
        })
    },
    usePatchGroup: () => {
        const queryClient = useQueryClient();
        return useMutation({
            mutationFn : patchGroup,
            onSuccess : () => {
                queryClient.refetchQueries({queryKey:["groups"]});
                toast.success("Groupe modifié avec succès");
            },
            onError : (_) => {
                toast.error("Une erreur est survenue lors de la modification du groupe.");
            }
        })
    }
};


export default groupsService;
