import Wrapper from "@/components/Wrapper.tsx";
import LoginForm from "@/components/Forms/LoginForm.tsx";

const SignIn = () => {
    return(
            <div className={"w-full md:w-fit mx-auto h-fit md:h-full pb-8 mt-3"}>
                <Wrapper>
                    <LoginForm/>
                </Wrapper>
            </div>

    )
};

export default SignIn;