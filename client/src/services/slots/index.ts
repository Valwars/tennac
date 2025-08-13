import {
    fetchGroupedSlots,
    fetchSlot,
    SlotResponse,
    createSlot,
    leaveSlot,
    joinSlot,
    cancelSlot
} from "@/services/slots/apiCalls";
import {useMutation, useQuery, useQueryClient} from "@tanstack/react-query";
import {toast} from "react-toastify";
import {useNavigate} from "react-router-dom";

const slotsService = {
   useFetchGroupedSlots: (date: string, type: string) => {
      return useQuery({
         queryKey: ["groupedSlots", date, type],
         queryFn: () => fetchGroupedSlots(date, type),
         refetchOnWindowFocus: false,
      });
   },

    useFetchSlot: (land :string, date :string) => {
        return useQuery<SlotResponse>({
            queryKey: ["slot", land,date],
            queryFn: () => fetchSlot(land,date),
            refetchOnWindowFocus: false,
        });
    },
    useCreateSlot:(land: string, date: string) => {
        const queryClient = useQueryClient();
        const navigate = useNavigate();
        return useMutation({
            mutationFn: createSlot,
            onSuccess: async () => {
                toast.success("Créneau créé avec succès");
                await queryClient.invalidateQueries({ queryKey: ["slot", land, date] });
                navigate("/current")
            },
            onError: (error: Error) => {
                toast.error(error.message);
            }
        });
    },

    useLeaveSlot: () => {
       const queryClient = useQueryClient();
       const navigate = useNavigate();
       return useMutation(
              {
                mutationFn: leaveSlot ,
                onSuccess: async() => {
                    await queryClient.invalidateQueries({ queryKey: ["user-current-resa"] });
                    navigate("/")
                    toast.success("Vous avez quitté le créneau avec succès");
                },
                onError: (error: Error) => {
                     toast.error(error.message);
                },
              }
       )
    },

    useJoinSlot : () => {
        const queryClient = useQueryClient();
        return useMutation({
            mutationFn: joinSlot,
            onSuccess: async () => {
                await queryClient.invalidateQueries({ queryKey: ["user-current-resa"] });
                toast.success("Demande d'adhésion envoyée avec succès, vous serez prévenu par mail");
            },
            onError: (error: Error) => {
                toast.error(error.message);
            }
        });
    },

    useCancelSlot: (land :string, date : string) => {
        const queryClient = useQueryClient();
        return useMutation({
            mutationFn: cancelSlot,
            onSuccess: async () => {
                await queryClient.invalidateQueries({ queryKey: ["user-current-resa"] });
                await queryClient.invalidateQueries({ queryKey: ["slot", land,date] });
                window.location.reload();
                toast.success("Créneau annulé avec succès");
            },
            onError: (error: Error) => {
                toast.error(error.message);
            }
        });
    }
}
export default slotsService;