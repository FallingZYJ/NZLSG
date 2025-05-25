import { useState } from "react";
import { formatDistanceToNow } from "date-fns";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Edit, Trash, Copy, ExternalLink } from "lucide-react";
import { Reference, ReferenceType } from "@shared/schema";
import { useToast } from "@/hooks/use-toast";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

interface ReferenceCardProps {
  reference: Reference;
  onEdit?: () => void;
  onDelete?: () => void;
}

export default function ReferenceCard({ reference, onEdit, onDelete }: ReferenceCardProps) {
  const { toast } = useToast();

  // Get the type display and color
  const getTypeInfo = (type: string) => {
    switch (type) {
      case ReferenceType.CASE:
        return { label: "Case", color: "bg-accent/10 text-accent" };
      case ReferenceType.LEGISLATION:
        return { label: "Legislation", color: "bg-success/10 text-success" };
      case ReferenceType.JOURNAL:
        return { label: "Journal", color: "bg-secondary/10 text-secondary" };
      case ReferenceType.BOOK:
        return { label: "Book", color: "bg-primary/10 text-primary" };
      case ReferenceType.WEB:
        return { label: "Web Source", color: "bg-neutral-dark/10 text-neutral-dark" };
      default:
        return { label: type.charAt(0).toUpperCase() + type.slice(1), color: "bg-neutral-dark/10 text-neutral-dark" };
    }
  };

  const typeInfo = getTypeInfo(reference.type);
  
  // Format the date for display
  const formatDate = (dateString: string) => {
    try {
      const date = new Date(dateString);
      return formatDistanceToNow(date, { addSuffix: true });
    } catch (e) {
      return "Unknown date";
    }
  };

  // Copy citation to clipboard
  const handleCopy = () => {
    navigator.clipboard.writeText(reference.formattedCitation);
    toast({
      title: "Copied to clipboard",
      description: "Citation has been copied to your clipboard.",
    });
  };

  return (
    <Card className="overflow-hidden">
      <CardHeader className="p-4 border-b border-neutral flex justify-between items-start">
        <div>
          <div className="flex items-center mb-1">
            <Badge variant="outline" className={cn("mr-2", typeInfo.color)}>
              {typeInfo.label}
            </Badge>
            <span className="text-secondary text-sm">
              Added: {formatDate(reference.createdAt || "")}
            </span>
          </div>
          <h3 className="text-lg font-semibold">{reference.title}</h3>
          {reference.type === ReferenceType.CASE && (
            <p className="text-secondary">
              {reference.metadata.court} {reference.metadata.caseNumber}
            </p>
          )}
          {reference.type === ReferenceType.LEGISLATION && (
            <p className="text-secondary">
              {reference.metadata.year}
            </p>
          )}
          {(reference.type === ReferenceType.JOURNAL || reference.type === ReferenceType.BOOK) && (
            <p className="text-secondary">
              {reference.metadata.author}
            </p>
          )}
          {reference.type === ReferenceType.WEB && (
            <p className="text-secondary">
              {reference.metadata.website}
            </p>
          )}
        </div>
        <div className="flex space-x-2">
          {onEdit && (
            <Button
              variant="ghost"
              size="icon"
              className="text-secondary hover:text-accent"
              onClick={onEdit}
              title="Edit"
            >
              <Edit className="h-4 w-4" />
            </Button>
          )}
          {onDelete && (
            <Button
              variant="ghost"
              size="icon"
              className="text-secondary hover:text-destructive"
              onClick={onDelete}
              title="Delete"
            >
              <Trash className="h-4 w-4" />
            </Button>
          )}
        </div>
      </CardHeader>
      <CardContent className="p-4">
        <div className="mb-4">
          <h4 className="text-sm font-semibold text-secondary mb-1">NZLSG Citation:</h4>
          <div className="bg-neutral-50 border p-3 rounded-md font-serif text-sm">
            <div 
              className="text-gray-900"
              dangerouslySetInnerHTML={{ __html: reference.formattedCitation || 'Citation formatting error' }}
            />
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button 
            size="sm" 
            className="bg-accent text-white hover:bg-accent/90"
            onClick={handleCopy}
          >
            <Copy className="mr-1 h-4 w-4" /> Copy
          </Button>
          {onEdit && (
            <Button 
              size="sm" 
              className="bg-secondary text-white hover:bg-secondary/90"
              onClick={onEdit}
            >
              <Edit className="mr-1 h-4 w-4" /> Edit
            </Button>
          )}
          {reference.sourceUrl && (
            <Button 
              size="sm" 
              variant="outline"
              className="border border-neutral-dark text-secondary hover:bg-neutral"
              onClick={() => window.open(reference.sourceUrl, "_blank")}
            >
              <ExternalLink className="mr-1 h-4 w-4" /> View Source
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
