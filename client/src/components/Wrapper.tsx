import { ReactNode } from "react";

interface WrapperProps {
    children: ReactNode;
    noPaddingTop?: boolean;
}

const Wrapper = ({ children,noPaddingTop }: WrapperProps) => {
    return (
        <div className={`w-full h-full overflow-scroll max-h-full lg:overflow-hidden  bg-white shadow rounded-md p-4  px-2 md:px-4  ${noPaddingTop ? "pt-0" : "pt-4"}`}>
            {children}
        </div>
    );
}

export default Wrapper;