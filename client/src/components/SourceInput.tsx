import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Upload, Sparkles, Info, Folder } from "lucide-react";

interface SourceInputProps {
  data: any;
  onChange: (data: any) => void;
}

export default function SourceInput({ data, onChange }: SourceInputProps) {
  const [url, setUrl] = useState(data.sourceUrl || "");
  const [isExtracting, setIsExtracting] = useState(false);
  const { toast } = useToast();

  const handleUrlChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setUrl(e.target.value);
    onChange({ sourceUrl: e.target.value });
  };

  const handleNotesChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    onChange({ notes: e.target.value });
  };

  const extractFromUrl = async () => {
    if (!url) {
      toast({
        title: "URL required",
        description: "Please enter a URL to extract information from.",
        variant: "destructive",
      });
      return;
    }

    try {
      setIsExtracting(true);
      
      const response = await apiRequest("POST", "/api/extract", { url });
      const data = await response.json();
      
      if (data) {
        // Update the form with extracted data
        onChange({
          title: data.title || "",
          type: data.type || "",
          metadata: data.metadata || {}
        });
        
        toast({
          title: "Information extracted",
          description: "Source information has been extracted. Please review and edit as needed."
        });
      }
    } catch (error) {
      toast({
        title: "Extraction failed",
        description: "Unable to extract information from the URL. Please enter details manually.",
        variant: "destructive",
      });
    } finally {
      setIsExtracting(false);
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // In a real app, we would handle file upload and extraction
    // For this demo, we'll just show a toast
    toast({
      title: "File selected",
      description: `${file.name} selected. Document parsing would be implemented in a production environment.`,
    });
  };

  return (
    <div className="space-y-4">
      <div>
        <Label className="block text-secondary text-sm font-medium mb-2">
          Enter URL or paste text
        </Label>
        <div className="flex flex-col md:flex-row gap-3">
          <Input
            type="text"
            placeholder="https://..."
            value={url}
            onChange={handleUrlChange}
            className="flex-grow"
          />
          <Button
            className="bg-accent text-white hover:bg-accent/90 whitespace-nowrap"
            onClick={extractFromUrl}
            disabled={isExtracting}
          >
            <Sparkles className="mr-2 h-4 w-4" />
            {isExtracting ? "Extracting..." : "Auto-Extract"}
          </Button>
        </div>
        <p className="text-sm text-secondary mt-2 flex items-center">
          <Info className="mr-1 h-4 w-4" />
          For best results, provide a URL to the original source
        </p>
      </div>

      <div>
        <Label className="block text-secondary text-sm font-medium mb-2">
          Or upload document
        </Label>
        <div className="border-2 border-dashed border-neutral-dark rounded-md p-6 text-center">
          <Upload className="mx-auto h-12 w-12 text-secondary mb-2" />
          <p className="text-secondary mb-2">Drag & drop your file here</p>
          <p className="text-xs text-secondary mb-3">
            Supports PDF, DOCX, TXT (Max 10MB)
          </p>
          <div className="relative">
            <input
              type="file"
              className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
              accept=".pdf,.docx,.txt"
              onChange={handleFileUpload}
            />
            <Button
              variant="default"
              className="bg-primary text-white hover:bg-primary/90"
            >
              <Folder className="mr-1 h-4 w-4" /> Browse Files
            </Button>
          </div>
        </div>
      </div>

      <div>
        <Label className="block text-secondary text-sm font-medium mb-2">
          Notes
        </Label>
        <Textarea
          placeholder="Add notes about this reference..."
          rows={3}
          value={data.notes || ""}
          onChange={handleNotesChange}
        />
      </div>
    </div>
  );
}
