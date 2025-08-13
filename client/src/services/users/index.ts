import {useInfiniteQuery, useMutation, useQuery} from "@tanstack/react-query";
import {
    fetchUserResa,
    getPotentialPartnersInfinite,
    getUserDetails,
    getUserReports, reportLand,
    reportUser
} from "@/services/users/apiCalls.ts";
const userService = {


    useFetchPotentialPartners: (filters: Record<string, any> = {}) => {
        return useInfiniteQuery({
            queryKey: ["potential-partners", filters],
            initialPageParam: 1,
            queryFn: ({pageParam = 1}) => getPotentialPartnersInfinite({pageParam, filters}),
            getNextPageParam: (lastPage, pages) => {
                return lastPage.length === 20 ? pages.length + 1 : undefined;
            },
            getPreviousPageParam: (_, pages) => {
                return pages.length > 1 ? pages.length - 1 : undefined;
            }
        });
    },
    useFetchUserDetails: (id: string) => {
        return useQuery({
            queryKey: ["user-details", id],
            queryFn: () => getUserDetails(id),
            refetchOnWindowFocus :false,
            enabled: !!id
        });
    }, useReportUserMutation : () => {
        return useMutation({
            mutationFn: reportUser,
        });
    },
    useReportLandMutation : () => {
        return useMutation({
            mutationFn: reportLand,
        });
    },
    useUserReports : () => {
        return useQuery({
            queryKey: ["user-reports"],
            queryFn: getUserReports,
            refetchOnWindowFocus: false
        });
    },
    useFetchUserCurrentResa : () => {
        return useQuery({
            queryKey: ["user-current-resa"],
            queryFn :fetchUserResa,
            refetchOnWindowFocus: false,
            retry: false
        });
    }
};


export default userService;
