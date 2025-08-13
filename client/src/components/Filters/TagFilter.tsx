import React from "react";

interface IndexTagFilterProps {
  label: string;
  options: string[];
  selectedIndices: number[];
  onChange: (selected: number[]) => void;
}

const IndexTagFilter: React.FC<IndexTagFilterProps> = ({ label, options, selectedIndices, onChange }) => {
  const globalIndex = 0;

  const toggleOption = (index: number) => {
    if (index === globalIndex) {
      // Si on clique sur l'option globale, on la sélectionne seule.
      onChange([globalIndex]);
    } else {
      // Pour une option non globale, on retire l'option globale si elle est présente.
      let newSelection = selectedIndices.filter(i => i !== globalIndex);
      if (newSelection.includes(index)) {
        newSelection = newSelection.filter(i => i !== index);
      } else {
        newSelection.push(index);
      }
      // Si aucune option n'est sélectionnée, on rétablit l'option globale.
      if (newSelection.length === 0) {
        newSelection = [globalIndex];
      }
      onChange(newSelection);
    }
  };

  return (
      <div className="flex flex-col">
        <h3 className="font-semibold text-lg">{label}</h3>
        <div className="flex flex-wrap gap-2">
          {options.map((option, index) => {
            const isSelected = selectedIndices.includes(index);
            return (
                <div
                    key={index}
                    className={`p-2 py-1 border font-medium rounded text-sm cursor-pointer ${
                        isSelected ? "bg-tag text-white" : "bg-white"
                    }`}
                    onClick={() => toggleOption(index)}
                >
                  {option}
                </div>
            );
          })}
        </div>
      </div>
  );
};

export default IndexTagFilter;