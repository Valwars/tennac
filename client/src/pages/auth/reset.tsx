
import Wrapper from "@/components/Wrapper.tsx";
import ResetPassword from "@/components/Forms/ResetPassword.tsx";

const ResetPage = () => {
    return(
        <div className={"w-full md:w-fit mx-auto h-fit md:h-full pb-8 mt-3"}>
            <Wrapper>
                <ResetPassword/>
            </Wrapper>
        </div>

    )
};

export default ResetPage;