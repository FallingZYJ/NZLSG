import { ReferenceType } from "@shared/schema";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { Gavel, Scroll, Newspaper, Book, Globe } from "lucide-react";

interface ReferenceTypeSelectorProps {
  selectedType: ReferenceType;
  onChange: (type: ReferenceType) => void;
}

export default function ReferenceTypeSelector({
  selectedType,
  onChange
}: ReferenceTypeSelectorProps) {
  const typeButtons = [
    {
      type: ReferenceType.CASE,
      icon: <Gavel className="text-xl mb-1 h-6 w-6" />,
      label: "Case"
    },
    {
      type: ReferenceType.LEGISLATION,
      icon: <Scroll className="text-xl mb-1 h-6 w-6" />,
      label: "Legislation"
    },
    {
      type: ReferenceType.JOURNAL,
      icon: <Newspaper className="text-xl mb-1 h-6 w-6" />,
      label: "Journal"
    },
    {
      type: ReferenceType.BOOK,
      icon: <Book className="text-xl mb-1 h-6 w-6" />,
      label: "Book"
    },
    {
      type: ReferenceType.WEB,
      icon: <Globe className="text-xl mb-1 h-6 w-6" />,
      label: "Web"
    }
  ];

  return (
    <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
      {typeButtons.map((button) => (
        <Button
          key={button.type}
          type="button"
          className={cn(
            "p-3 flex flex-col items-center justify-center h-20",
            selectedType === button.type
              ? "bg-accent text-white hover:bg-accent/90"
              : "bg-primary/10 text-primary hover:bg-primary/20"
          )}
          onClick={() => onChange(button.type)}
        >
          {button.icon}
          <span className="text-sm">{button.label}</span>
        </Button>
      ))}
    </div>
  );
}
