import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { ReferenceType } from "@shared/schema";
import { Info } from "lucide-react";

interface PinpointInputProps {
  referenceType: string;
  value: string;
  onChange: (value: string) => void;
}

export default function PinpointInput({ referenceType, value, onChange }: PinpointInputProps) {
  // Get appropriate label and helper text based on reference type
  const getHelperDetails = () => {
    switch (referenceType) {
      case ReferenceType.CASE:
        return {
          label: "Pinpoint Reference",
          placeholder: "e.g., 45",
          helper: "Page or paragraph number for specific reference (e.g., para 12, p 45)"
        };
      case ReferenceType.LEGISLATION:
        return {
          label: "Pinpoint Reference",
          placeholder: "e.g., s 5(2)(b)",
          helper: "Specific section, clause or paragraph for reference"
        };
      case ReferenceType.JOURNAL:
        return {
          label: "Pinpoint Reference",
          placeholder: "e.g., 128",
          helper: "Specific page number for reference, different from start page"
        };
      case ReferenceType.BOOK:
        return {
          label: "Pinpoint Reference",
          placeholder: "e.g., 87",
          helper: "Specific page or paragraph for reference"
        };
      case ReferenceType.WEB:
        return {
          label: "Pinpoint Reference",
          placeholder: "e.g., section 2",
          helper: "Specific section, paragraph or heading for reference"
        };
      default:
        return {
          label: "Pinpoint Reference",
          placeholder: "",
          helper: "Specific location within the source for reference"
        };
    }
  };

  const { label, placeholder, helper } = getHelperDetails();

  return (
    <div className="space-y-2">
      <div className="flex items-center space-x-2">
        <Label htmlFor="pinpoint" className="text-sm font-medium">
          {label}
        </Label>
        <TooltipProvider>
          <Tooltip>
            <TooltipTrigger asChild>
              <Info className="h-4 w-4 text-muted-foreground" />
            </TooltipTrigger>
            <TooltipContent>
              <p className="w-[220px] text-sm">{helper}</p>
            </TooltipContent>
          </Tooltip>
        </TooltipProvider>
      </div>
      <Input
        id="pinpoint"
        placeholder={placeholder}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full"
      />
    </div>
  );
}