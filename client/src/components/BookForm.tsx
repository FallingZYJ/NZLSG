import { useEffect } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import PinpointInput from "./PinpointInput";
import { ReferenceType } from "@shared/schema";

interface BookFormProps {
  data: any;
  onChange: (data: any) => void;
}

export default function BookForm({ data, onChange }: BookFormProps) {
  const metadata = data.metadata || {};
  
  useEffect(() => {
    // Set the title based on the book title if not already set
    if (metadata.title && !data.title) {
      onChange({ title: metadata.title });
    }
  }, [metadata.title, data.title, onChange]);
  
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
            placeholder="e.g. Jane Smith"
            value={metadata.author || ""}
            onChange={(e) => handleChange("author", e.target.value)}
            required
          />
        </div>
        <div>
          <Label className="block text-secondary text-sm font-medium mb-2">
            Book Title <span className="text-destructive">*</span>
          </Label>
          <Input
            placeholder="e.g. The Law of Contracts"
            value={metadata.title || ""}
            onChange={(e) => handleChange("title", e.target.value)}
            required
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div>
          <Label className="block text-secondary text-sm font-medium mb-2">
            Edition
          </Label>
          <Input
            placeholder="e.g. 2nd"
            value={metadata.edition || ""}
            onChange={(e) => handleChange("edition", e.target.value)}
          />
        </div>
        <div>
          <Label className="block text-secondary text-sm font-medium mb-2">
            Publisher <span className="text-destructive">*</span>
          </Label>
          <Input
            placeholder="e.g. LexisNexis"
            value={metadata.publisher || ""}
            onChange={(e) => handleChange("publisher", e.target.value)}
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

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <Label className="block text-secondary text-sm font-medium mb-2">
            City <span className="text-destructive">*</span>
          </Label>
          <Input
            placeholder="e.g. Wellington"
            value={metadata.city || ""}
            onChange={(e) => handleChange("city", e.target.value)}
            required
          />
        </div>
        <div>
          <Label className="block text-secondary text-sm font-medium mb-2">
            Page Reference
          </Label>
          <Input
            placeholder="e.g. 123"
            value={metadata.page || ""}
            onChange={(e) => handleChange("page", e.target.value)}
          />
        </div>
      </div>
      
      <div className="mt-4">
        <PinpointInput
          referenceType={ReferenceType.BOOK}
          value={metadata.pinpoint || ""}
          onChange={(value) => handleChange("pinpoint", value)}
        />
      </div>
    </div>
  );
}
