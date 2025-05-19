import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useLocation } from "wouter";
import { ExternalLink, PlayCircle } from "lucide-react";

interface ResourceCardProps {
  title: string;
  description: string;
  imageUrl: string;
  altText: string;
  buttonText: string;
  buttonLink: string;
  external: boolean;
}

export default function ResourceCard({
  title,
  description,
  imageUrl,
  altText,
  buttonText,
  buttonLink,
  external
}: ResourceCardProps) {
  const [, navigate] = useLocation();
  
  const handleClick = () => {
    if (external) {
      window.open(buttonLink, '_blank');
    } else {
      navigate(buttonLink);
    }
  };

  return (
    <Card className="overflow-hidden flex flex-col md:flex-row">
      <div className="w-full md:w-1/3 h-40 md:h-auto">
        <img 
          src={imageUrl} 
          alt={altText} 
          className="w-full h-full object-cover"
        />
      </div>
      <div className="p-4 flex-1">
        <h3 className="font-bold text-lg mb-2">{title}</h3>
        <p className="text-secondary text-sm mb-3">{description}</p>
        <Button 
          className="bg-primary text-white text-sm hover:bg-primary/90"
          onClick={handleClick}
        >
          {external ? (
            <ExternalLink className="mr-1 h-4 w-4" />
          ) : (
            <PlayCircle className="mr-1 h-4 w-4" />
          )}
          {buttonText}
        </Button>
      </div>
    </Card>
  );
}
