import React, { ReactNode } from "react";

interface IconButtonProps {

    /**
     * Fonction déclenchée lors du clic sur le bouton
     */
    onClick?: () => void;
    /**
     * L'icône (ou tout autre élément) sera passé en children
     */
    children: ReactNode;
    /**
     * Classes CSS supplémentaires (optionnel)
     */
    className?: string;
}

const IconButton: React.FC<IconButtonProps> = ({
                                                   onClick,
                                                   children,
                                                   className = "",
                                               }) => {
    return (
        <button
            onClick={onClick}
            className={`flex flex-row gap-2 items-center cursor-pointer ${className} hover:opacity-55 transition-all`}
        >
            {children}
        </button>
    );
};

export default IconButton;