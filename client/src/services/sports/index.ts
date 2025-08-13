
import { useQueries, useQuery} from "@tanstack/react-query";
import { fetchRegisteredMails, fetchSports} from "@/services/sports/apiCalls.ts";

const sportsService = {
    useFetchSports: () => {
        return useQuery({
            queryKey: ["sports"],
            queryFn: () => fetchSports(),
            refetchOnWindowFocus: false,
        });
    },
    useFetchMailsRegistered: () => {
        return useQuery({
            queryKey: ["registeredMails"],
            queryFn: () => fetchRegisteredMails(),
            refetchOnWindowFocus: false,
        });
    },
    useFetchSportsAndMails: () => {
        const [sportsQuery, mailsQuery] = useQueries({
            queries: [
                {
                    queryKey: ["sports"],
                    queryFn: fetchSports,
                    refetchOnWindowFocus: false,
                },
                {
                    queryKey: ["registeredMails"],
                    queryFn: fetchRegisteredMails,
                    refetchOnWindowFocus: false,
                }
            ],
        });

        return { sportsQuery, mailsQuery };
    }

}
export default sportsService;