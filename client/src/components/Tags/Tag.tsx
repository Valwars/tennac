import { ReactNode } from "react";

interface TagProps {
    children: ReactNode;
}

const Tag = ({ children }: TagProps) => {
    return (
        <div className="shrink-0 w-fit bg-tag text-white font-medium text-sm px-2 py-2 rounded flex gap-1 items-center">
            {children}
        </div>
    );
}

export default Tag;