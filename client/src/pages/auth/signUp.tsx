import SignUpForm from "@/components/Forms/SignUpForm.tsx";
import Wrapper from "@/components/Wrapper.tsx";

const SignUp = () => {
    return(
        <div className={"w-full md:w-fit mx-auto h-fit md:h-full pb-8 mt-3"}>
            <Wrapper>
                <SignUpForm />
            </Wrapper>
        </div>

    )
};

export default SignUp;