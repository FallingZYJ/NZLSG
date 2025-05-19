import { useEffect } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import PinpointInput from "./PinpointInput";
import { ReferenceType } from "@shared/schema";

interface CaseFormProps {
  data: any;
  onChange: (data: any) => void;
}

export default function CaseForm({ data, onChange }: CaseFormProps) {
  const metadata = data.metadata || {};
  
  useEffect(() => {
    // Set the title based on the case name if not already set
    if (metadata.caseName && !data.title) {
      onChange({ title: metadata.caseName });
    }
  }, [metadata.caseName]);
  
  const handleChange = (field: string, value: string) => {
    const updatedMetadata = {
      ...metadata,
      [field]: value
    };
    
    onChange({
      metadata: updatedMetadata
    });
  };

  const courts = [
    { value: "NZSC", label: "Supreme Court (NZSC)" },
    { value: "NZCA", label: "Court of Appeal (NZCA)" },
    { value: "NZHC", label: "High Court (NZHC)" },
    { value: "NZDC", label: "District Court (NZDC)" },
    { value: "NZFC", label: "Family Court (NZFC)" },
    { value: "NZEnvC", label: "Environment Court (NZEnvC)" },
    { value: "NZEmpC", label: "Employment Court (NZEmpC)" },
    { value: "NZLC", label: "Land Court (NZLC)" },
    { value: "other", label: "Other" }
  ];

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <Label className="block text-secondary text-sm font-medium mb-2">
            Case Name <span className="text-destructive">*</span>
          </Label>
          <Input
            placeholder="e.g. Smith v Jones"
            value={metadata.caseName || ""}
            onChange={(e) => handleChange("caseName", e.target.value)}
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
            Court <span className="text-destructive">*</span>
          </Label>
          <Select
            value={metadata.court || ""}
            onValueChange={(value) => handleChange("court", value)}
          >
            <SelectTrigger>
              <SelectValue placeholder="Select a court" />
            </SelectTrigger>
            <SelectContent>
              {courts.map((court) => (
                <SelectItem key={court.value} value={court.value}>
                  {court.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div>
          <Label className="block text-secondary text-sm font-medium mb-2">
            Case Number <span className="text-destructive">*</span>
          </Label>
          <Input
            placeholder="e.g. 30"
            value={metadata.caseNumber || ""}
            onChange={(e) => handleChange("caseNumber", e.target.value)}
            required
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <Label className="block text-secondary text-sm font-medium mb-2">
            Report Series
          </Label>
          <Input
            placeholder="e.g. NZLR"
            value={metadata.reportSeries || ""}
            onChange={(e) => handleChange("reportSeries", e.target.value)}
          />
        </div>
        <div>
          <Label className="block text-secondary text-sm font-medium mb-2">
            Volume & Page
          </Label>
          <Input
            placeholder="e.g. 3 NZLR 91"
            value={metadata.volumePage || ""}
            onChange={(e) => handleChange("volumePage", e.target.value)}
          />
        </div>
      </div>
      
      <div>
        <PinpointInput
          referenceType={ReferenceType.CASE}
          value={metadata.pinpoint || ""}
          onChange={(value) => handleChange("pinpoint", value)}
        />
      </div>
    </div>
  );
}
