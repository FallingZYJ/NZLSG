import { useEffect } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import PinpointInput from "./PinpointInput";
import { ReferenceType } from "@shared/schema";

interface WebSourceFormProps {
  data: any;
  onChange: (data: any) => void;
}

export default function WebSourceForm({ data, onChange }: WebSourceFormProps) {
  const metadata = data.metadata || {};
  
  useEffect(() => {
    // Set the title based on the web source title if not already set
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

  // Format today's date as DD Month YYYY
  const todayFormatted = new Date().toLocaleDateString('en-NZ', {
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  });

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <Label className="block text-secondary text-sm font-medium mb-2">
            Author
          </Label>
          <Input
            placeholder="e.g. Ministry of Justice"
            value={metadata.author || ""}
            onChange={(e) => handleChange("author", e.target.value)}
          />
        </div>
        <div>
          <Label className="block text-secondary text-sm font-medium mb-2">
            Title <span className="text-destructive">*</span>
          </Label>
          <Input
            placeholder="e.g. Legal Resources"
            value={metadata.title || ""}
            onChange={(e) => handleChange("title", e.target.value)}
            required
          />
        </div>
      </div>

      <div>
        <Label className="block text-secondary text-sm font-medium mb-2">
          Website <span className="text-destructive">*</span>
        </Label>
        <Input
          placeholder="e.g. Ministry of Justice"
          value={metadata.website || ""}
          onChange={(e) => handleChange("website", e.target.value)}
          required
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <Label className="block text-secondary text-sm font-medium mb-2">
            Publication Date
          </Label>
          <Input
            placeholder="e.g. 15 January 2020"
            value={metadata.date || ""}
            onChange={(e) => handleChange("date", e.target.value)}
          />
        </div>
        <div>
          <Label className="block text-secondary text-sm font-medium mb-2">
            Access Date
          </Label>
          <Input
            placeholder={todayFormatted}
            value={metadata.accessDate || ""}
            onChange={(e) => handleChange("accessDate", e.target.value)}
          />
          <p className="text-xs text-secondary mt-1">Leave blank to use today's date</p>
        </div>
      </div>
      
      <div className="mt-4">
        <PinpointInput
          referenceType={ReferenceType.WEB}
          value={metadata.pinpoint || ""}
          onChange={(value) => handleChange("pinpoint", value)}
        />
      </div>
    </div>
  );
}
