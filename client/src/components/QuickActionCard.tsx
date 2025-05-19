import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface QuickActionCardProps {
  title: string;
  description: string;
  icon: React.ReactNode;
  buttonText: string;
  buttonColor: string;
  onClick: () => void;
}

export default function QuickActionCard({
  title,
  description,
  icon,
  buttonText,
  buttonColor,
  onClick
}: QuickActionCardProps) {
  const buttonClassName = cn(
    `bg-${buttonColor} text-white py-2 px-4 rounded-md hover:bg-${buttonColor}/90 transition-colors`
  );

  return (
    <Card className={cn("border-l-4", `border-${buttonColor}`, "hover:shadow-lg transition-shadow")}>
      <CardContent className="p-6">
        <h3 className="text-lg font-bold mb-2">{title}</h3>
        <p className="text-secondary mb-4">{description}</p>
        <Button 
          className={buttonColor === "accent" ? "bg-accent text-white hover:bg-accent/90" : "bg-secondary text-white hover:bg-secondary/90"}
          onClick={onClick}
        >
          {icon} {buttonText}
        </Button>
      </CardContent>
    </Card>
  );
}
