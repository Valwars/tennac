import Wrapper from "@/components/Wrapper.tsx";
import {Loader2} from "lucide-react";
import userService from "@/services/users";
import {useState} from "react";
import {IUserReportPopulated} from "../../../../functions/src/models/UserReport.ts";
import {ILandReportPopulated} from "../../../../functions/src/models/LandReport.ts";
import {Link} from "react-router-dom";


const ReportsPage = () => {

    const [selectedReport, setSelectedReport] = useState<number>(0);

    const {
        data,
        isLoading
    } = userService.useUserReports();



    return (
        <div className={"h-fit md:h-[calc(100svh-140px)]  lg:h-[calc(100svh-120px)] lg:min-h-[700px] pb-8 "}>

            <div className={"flex"}>
                 <h3 onClick={() => setSelectedReport(0)} className={`p-3  font-semibold rounded-t cursor-pointer ${selectedReport == 0 ? "bg-tag text-white" : ""}`}>Signalements Utilisateurs</h3>
                 <h3 onClick={() => setSelectedReport(1)} className={`p-3  font-semibold  rounded-t cursor-pointer ${selectedReport == 1 ? "bg-tag text-white" : ""}`}>Signalements Terrains</h3>
            </div>
            <div className={"h-full"}>
                <Wrapper>
                    <>
                        {isLoading && <Loader2 className={"animate-spin mx-auto mt-24"} size={40}/>}
                        <div className="flex flex-wrap gap-5">
                            {
                                (!isLoading && (selectedReport === 0 && data?.userReports?.length === 0)) &&
                                <div className="text-gray-400">Aucun Signalement</div>
                            }
                            {
                                (!isLoading && (selectedReport === 1 && data?.landReports?.length === 0)) &&
                                <div className="text-gray-400">Aucun Signalement</div>
                            }
                            {
                                data && selectedReport === 0 && data?.userReports?.map((report:IUserReportPopulated, index) => (
                                    <Link to={`/user/${report.toUser._id as string}`} key={index} className="border border-gray-200 rounded-lg p-4">
                                        <h3 className="text-lg font-semibold">{report.toUser.firstName + " "+report.toUser.lastName}</h3>
                                        <p>{report.details}</p>
                                    </Link>
                                ))
                            }
                            {
                                data && selectedReport === 1 && data?.landReports?.map((report: ILandReportPopulated) => (
                                    <div key={report.toLand.id as string} className="border border-gray-200 rounded-lg p-4">
                                        <h3 className="text-lg font-semibold">{report.toLand.name}</h3>
                                        <p>{report.details}</p>
                                    </div>
                                ))
                            }
                        </div>

                    </>
                </Wrapper>
            </div>


        </div>
    );
}

export default ReportsPage;