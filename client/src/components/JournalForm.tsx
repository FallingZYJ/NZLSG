import { useEffect } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import PinpointInput from "./PinpointInput";
import { ReferenceType } from "@shared/schema";

interface JournalFormProps {
  data: any;
  onChange: (data: any) => void;
}

export default function JournalForm({ data, onChange }: JournalFormProps) {
  const metadata = data.metadata || {};
  
  useEffect(() => {
    // Set the title based on the article title if not already set
    if (metadata.articleTitle && !data.title) {
      onChange({ title: metadata.articleTitle });
    }
  }, [metadata.articleTitle, data.title, onChange]);
  
  const handleChange = (field: string, value: string) => {
    const updatedMetadata = {
      ...metadata,
      [field]: value
    };
    
    onChange({
      metadata: updatedMetadata
    });
  };

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <Label className="block text-secondary text-sm font-medium mb-2">
            Author <span className="text-destructive">*</span>
          </Label>
          <Input
            placeholder="e.g. John Smith"
            value={metadata.author || ""}
            onChange={(e) => handleChange("author", e.target.value)}
            required
          />
        </div>
        <div>
          <Label className="block text-secondary text-sm font-medium mb-2">
            Article Title <span className="text-destructive">*</span>
          </Label>
          <Input
            placeholder="e.g. Legal Implications of..."
            value={metadata.articleTitle || ""}
            onChange={(e) => handleChange("articleTitle", e.target.value)}
            required
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <Label className="block text-secondary text-sm font-medium mb-2">
            Journal Name <span className="text-destructive">*</span>
          </Label>
          <Input
            placeholder="e.g. New Zealand Law Review"
            value={metadata.journalName || ""}
            onChange={(e) => handleChange("journalName", e.target.value)}
            required
          />
        </div>
        <div>
          <Label className="block text-secondary text-sm font-medium mb-2">
            Year <span className="text-destructive">*</span>
          </Label>
          <Input
            placeholder="e.g. 2020"
            value={metadata.year || ""}
            onChange={(e) => handleChange("year", e.target.value)}
            required
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div>
          <Label className="block text-secondary text-sm font-medium mb-2">
            Volume
          </Label>
          <Input
            placeholder="e.g. 15"
            value={metadata.volume || ""}
            onChange={(e) => handleChange("volume", e.target.value)}
          />
        </div>
        <div>
          <Label className="block text-secondary text-sm font-medium mb-2">
            Start Page
          </Label>
          <Input
            placeholder="e.g. 123"
            value={metadata.startPage || ""}
            onChange={(e) => handleChange("startPage", e.target.value)}
          />
        </div>
        <div>
          <Label className="block text-secondary text-sm font-medium mb-2">
            End Page
          </Label>
          <Input
            placeholder="e.g. 145"
            value={metadata.endPage || ""}
            onChange={(e) => handleChange("endPage", e.target.value)}
          />
        </div>
      </div>
      
      <div className="mt-4">
        <PinpointInput
          referenceType={ReferenceType.JOURNAL}
          value={metadata.pinpoint || ""}
          onChange={(value) => handleChange("pinpoint", value)}
        />
      </div>
    </div>
  );
}
