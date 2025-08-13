import {useMutation, useQuery, useQueryClient} from "@tanstack/react-query";
import {
    createSport,
    updateSport,
    deleteLand,
    deleteSportAndLands,
    fetchLands,
    patchLand,
    getAllSlots, getAllLands, createSlots, updateSlot, deleteSlot, fetchReports, deleteReport, blacklistUser
} from "@/services/admin/apiCalls.ts";
import {LandFormValues} from "@/components/Admin/Lands/LandHandle.tsx";
import {toast} from "react-toastify";
import {SportFormValues} from "@/components/Admin/Sport/SportForm.tsx";
import { Court} from "@/hooks/useCalendar.ts";


const adminServices = {
    useFetchLandsForSport : (sport: string) => {
        return useQuery({
            queryKey: ["lands", sport.toLowerCase()],
            queryFn: () => fetchLands(sport),
            refetchOnWindowFocus: false,
        })
    },
    useCreateSport: () => {
        const queryClient = useQueryClient();
        return useMutation({
            mutationFn: (sport: string) => createSport(sport),
            onSuccess: async () => {
                await queryClient.invalidateQueries({
                    queryKey: ["sports"],
                });
            },
        })
    },
    useUpdateSport : () => {
        const queryClient = useQueryClient();
        return useMutation({
            // Note: We pass an object { id, sport } as the single argument.
            mutationFn: ({ id, sport }: { id: string; sport: SportFormValues }) => updateSport(id, sport),
            onSuccess: async () => {
                await queryClient.invalidateQueries({ queryKey: ["sports"] });
            },
        });
    },
    usePatchLand: (sport:string) => {
        const queryClient = useQueryClient();
        return useMutation({
            // Accept a tuple [landData, id] and call patchLand accordingly.
            mutationFn: ([landData, id]: [LandFormValues, string]) => patchLand(landData, id),
            onSuccess : async() => {
                await queryClient.invalidateQueries({
                    queryKey: ["lands", sport],
                });
            }
        });
    },
    useDeleteLand : () => {
        const queryClient = useQueryClient();
        return useMutation({
            mutationFn: (id: string) => deleteLand(id),
            onSuccess : async() => {
                await queryClient.invalidateQueries({
                    queryKey: ["lands"],
                });
            }
        });
    },
    useDeleteSportAndLands : () => {
        const queryClient = useQueryClient();
        return useMutation({
            mutationFn: (id: string) => deleteSportAndLands(id),
            onSuccess : async() => {
                await queryClient.invalidateQueries({
                    queryKey: ["sports"],
                });
            },
            onError : (_) => {
                toast.error("Une erreur est survenue lors de la suppression du sport.");
            }
        });
    },
    useGetCalendarSlots: (lands: Court[]) => {
        return useQuery({
            queryKey: ["calendarSlots", lands],
            queryFn: () => getAllSlots(lands),
            refetchOnWindowFocus: false,
        });
    },
    useAddCalendarSlots: () => {
        const queryClient = useQueryClient();
        return useMutation({
            mutationFn: (slots: Object[]) => createSlots(slots),
            onSuccess: () => {
                queryClient.invalidateQueries({ queryKey: ["calendarSlots"] });
            }
        });
    },
     useUpdateCalendarSlot : () => {
        const queryClient = useQueryClient();
        return useMutation({
            mutationFn: ({ id, slots }: { id: string, slots: object }) => updateSlot(id, slots),
            onSuccess: () => {
                queryClient.invalidateQueries({ queryKey: ["slots"] });
            }
        });
    },
    useDeleteSlot: () => {
        const queryClient = useQueryClient();
        return useMutation({
            mutationFn: (id: string) => deleteSlot(id),
            onSuccess: () => {
                queryClient.invalidateQueries({ queryKey: ["slots"] });

            }
        })
    },
    useGetLands:() => {
        return useQuery({
            queryKey: ["lands"],
            queryFn: () => getAllLands(),
            refetchOnWindowFocus: false,
        })
    },
    useFetchReports : () => {
        return useQuery({
            queryKey: ["admin-reports"],
            queryFn: () => fetchReports(),
            refetchOnWindowFocus: false,
        })
    },
    useRemoveReport : () => {
        const queryClient = useQueryClient();
        return useMutation({
            mutationFn: (id: string) => deleteReport(id),
            onSuccess: async () => {
                await queryClient.invalidateQueries({
                    queryKey: ["admin-reports"],
                });
                toast.success("Le signalement a été supprimé avec succès.");
            },
            onError : () => {
                toast.error("Une erreur est survenue lors de la suppression du signalement.");
            }
        })
    },
    useBlackListUser : () => {
        return useMutation({
            mutationFn: (id: string) => blacklistUser(id),
            onSuccess: async () => {
                toast.success("L'utilisateur a été blacklisté avec succès.");
            },
            onError : () => {
                toast.error("Une erreur est survenue lors de la mise en liste noire de l'utilisateur.");
            }
        })
    }
}

export default adminServices;