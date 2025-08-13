import {useSelectionContext} from "@/hooks/useSelection.tsx";

const OpenCloseSwitch = () => {
    const {isPublic , togglePublic} = useSelectionContext();
    return (
        <div className="flex items-center mt-3">
            <span className="mr-2 text-sm font-medium">{isPublic ? "Ouvert au public" : "Fermé"}</span>
            <button
                type="button"
                onClick={togglePublic}
                className={`relative inline-flex items-center h-6 rounded-md w-11 transition-colors focus:outline-none ${
                    isPublic ? 'bg-primary' : 'bg-gray-300'
                }`}
            >
                <span className="sr-only">Toggle public accessibility</span>
                <span
                    className={`inline-block w-4 h-4 transform bg-white rounded-sm transition-transform ${
                        isPublic ? 'translate-x-6' : 'translate-x-1'
                    }`}
                />
            </button>
        </div>
    );
};

export default OpenCloseSwitch;
