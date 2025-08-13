import { ChevronDown } from "lucide-react";

interface SelectorProps {
    options: { key: string; value: string }[]; // Ajout du support key/value
    selected: string;
    setSelected: (selected: string) => void;
}

const Selector = ({ options, selected, setSelected }: SelectorProps) => {
    return (
        <div className="relative inline-block text-sm">
            <select
                value={selected}
                onChange={(e) => setSelected(e.target.value)}
                className="h-[40px] flex-shrink-0 rounded-[10px] border border-black/20 bg-white pl-3 pr-8 appearance-none"
            >
                {options.map(({ key, value }) => (
                    <option key={value} value={value}>
                        {key}
                    </option>
                ))}
            </select>
            <ChevronDown
                size={20}
                className="absolute right-2 top-1/2 transform -translate-y-1/2 pointer-events-none text-[var(--CodeCouleur-TennisCourtColor,#CB561D)]"
            />
        </div>
    );
};

export default Selector;