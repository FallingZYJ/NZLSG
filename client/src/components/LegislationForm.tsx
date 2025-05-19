import { useEffect } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import PinpointInput from "./PinpointInput";
import { ReferenceType } from "@shared/schema";

interface LegislationFormProps {
  data: any;
  onChange: (data: any) => void;
}

export default function LegislationForm({ data, onChange }: LegislationFormProps) {
  const metadata = data.metadata || {};
  
  useEffect(() => {
    // Set the title based on the legislation name if not already set
    if (metadata.name && !data.title) {
      onChange({ title: metadata.name });
    }
  }, [metadata.name]);
  
  const handleChange = (field: string, value: string) => {
    const updatedMetadata = {
      ...metadata,
      [field]: value
    };
    
    onChange({
      metadata: updatedMetadata
    });
  };

  const jurisdictions = [
    { value: "NZ", label: "New Zealand" },
    { value: "AU", label: "Australia" },
    { value: "UK", label: "United Kingdom" },
    { value: "US", label: "United States" },
    { value: "CA", label: "Canada" },
    { value: "other", label: "Other" }
  ];

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <Label className="block text-secondary text-sm font-medium mb-2">
            Legislation Name <span className="text-destructive">*</span>
          </Label>
          <Input
            placeholder="e.g. Resource Management Act"
            value={metadata.name || ""}
            onChange={(e) => handleChange("name", e.target.value)}
            required
          />
        </div>
        <div>
          <Label className="block text-secondary text-sm font-medium mb-2">
            Year <span className="text-destructive">*</span>
          </Label>
          <Input
            placeholder="e.g. 1991"
            value={metadata.year || ""}
            onChange={(e) => handleChange("year", e.target.value)}
            required
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <Label className="block text-secondary text-sm font-medium mb-2">
            Section/Part
          </Label>
          <Input
            placeholder="e.g. s 5 or pt 3"
            value={metadata.section || ""}
            onChange={(e) => handleChange("section", e.target.value)}
          />
        </div>
        <div>
          <Label className="block text-secondary text-sm font-medium mb-2">
            Jurisdiction
          </Label>
          <Select
            value={metadata.jurisdiction || "NZ"}
            onValueChange={(value) => handleChange("jurisdiction", value)}
          >
            <SelectTrigger>
              <SelectValue placeholder="Select a jurisdiction" />
            </SelectTrigger>
            <SelectContent>
              {jurisdictions.map((jurisdiction) => (
                <SelectItem key={jurisdiction.value} value={jurisdiction.value}>
                  {jurisdiction.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>
      
      <div>
        <PinpointInput
          referenceType={ReferenceType.LEGISLATION}
          value={metadata.pinpoint || ""}
          onChange={(value) => handleChange("pinpoint", value)}
        />
      </div>
    </div>
  );
}
