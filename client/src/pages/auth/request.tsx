import Wrapper from "@/components/Wrapper.tsx";
import ForgetRequest from "@/components/Forms/ForgetRequest.tsx";

const ForgetPassPage = () => {
    return(
        <div className={"w-full md:w-fit mx-auto h-fit md:h-full pb-8 mt-3"}>
            <Wrapper>
              <ForgetRequest/>
            </Wrapper>
        </div>

    )
};

export default ForgetPassPage;