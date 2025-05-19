import { useState } from "react";
import { ReferenceType } from "@shared/schema";
import ReferenceTypeSelector from "@/components/ReferenceTypeSelector";
import SourceInput from "@/components/SourceInput";
import CaseForm from "@/components/CaseForm";
import LegislationForm from "@/components/LegislationForm";
import JournalForm from "@/components/JournalForm";
import BookForm from "@/components/BookForm";
import WebSourceForm from "@/components/WebSourceForm";
import CitationPreview from "@/components/CitationPreview";
import { useToast } from "@/hooks/use-toast";
import { useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { SaveIcon, CopyIcon, UndoIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useLocation } from "wouter";

// Define the form data type to avoid any types
interface FormData {
  type: string;
  title: string;
  sourceUrl: string;
  notes: string;
  metadata: Record<string, any>;
  formattedCitation: string;
}

export default function NewReference() {
  const [selectedType, setSelectedType] = useState<string>(ReferenceType.CASE);
  const [formData, setFormData] = useState<FormData>({
    type: ReferenceType.CASE,
    title: "",
    sourceUrl: "",
    notes: "",
    metadata: {},
    formattedCitation: ""
  });
  const [preview, setPreview] = useState<string>("");
  const { toast } = useToast();
  const [, navigate] = useLocation();

  // Create reference mutation
  const createMutation = useMutation({
    mutationFn: async (data: any) => {
      try {
        console.log("Sending data:", JSON.stringify(data, null, 2));
        const response = await apiRequest("POST", "/api/references", data);
        const result = await response.json();
        console.log("Response received:", result);
        return result;
      } catch (error) {
        console.error("API error details:", error);
        throw error;
      }
    },
    onSuccess: () => {
      toast({
        title: "Reference saved",
        description: "Your reference has been saved successfully.",
      });
      queryClient.invalidateQueries({ queryKey: ['/api/references'] });
      queryClient.invalidateQueries({ queryKey: ['/api/stats'] });
      navigate("/my-references");
    },
    onError: (error: Error) => {
      console.error("Mutation error:", error);
      toast({
        title: "Error saving reference",
        description: `${error.message}`,
        variant: "destructive",
      });
    }
  });

  const handleTypeChange = (type: string) => {
    setSelectedType(type);
    setFormData((prev: FormData) => ({
      ...prev,
      type,
      metadata: {},
    }));
    setPreview("");
  };

  const handleFormChange = (newData: any) => {
    setFormData((prev: FormData) => ({
      ...prev,
      ...newData,
    }));
    
    // Update preview whenever form data changes
    updatePreview({
      ...formData,
      ...newData,
    });
  };

  const updatePreview = (data: any) => {
    // This is a simplified version of citation formatting
    // In a real app, this would mirror the server-side logic
    let citation = "";
    
    try {
      switch (data.type) {
        case ReferenceType.CASE:
          if (data.metadata?.caseName && data.metadata?.year && data.metadata?.court && data.metadata?.caseNumber) {
            citation = `${data.metadata.caseName} [${data.metadata.year}] ${data.metadata.court} ${data.metadata.caseNumber}`;
            if (data.metadata?.reportSeries && data.metadata?.volumePage) {
              citation += `, [${data.metadata.year}] ${data.metadata.volumePage}.`;
            } else {
              citation += ".";
            }
          }
          break;
        case ReferenceType.LEGISLATION:
          if (data.metadata?.name && data.metadata?.year) {
            citation = `${data.metadata.name} ${data.metadata.year}`;
            if (data.metadata?.section) {
              citation += `, s ${data.metadata.section}`;
            }
            citation += ".";
          }
          break;
        case ReferenceType.JOURNAL:
          if (data.metadata?.author && data.metadata?.articleTitle && data.metadata?.journalName && data.metadata?.year) {
            citation = `${data.metadata.author} "${data.metadata.articleTitle}" (${data.metadata.year})`;
            if (data.metadata?.volume) {
              citation += ` ${data.metadata.volume}`;
            }
            citation += ` ${data.metadata.journalName}`;
            if (data.metadata?.startPage) {
              citation += ` ${data.metadata.startPage}`;
              if (data.metadata?.endPage) {
                citation += `-${data.metadata.endPage}`;
              }
            }
            citation += ".";
          }
          break;
        case ReferenceType.BOOK:
          if (data.metadata?.author && data.metadata?.title && data.metadata?.publisher && data.metadata?.city && data.metadata?.year) {
            citation = `${data.metadata.author} ${data.metadata.title}`;
            if (data.metadata?.edition) {
              citation += ` (${data.metadata.edition} ed,`;
            } else {
              citation += " (";
            }
            citation += ` ${data.metadata.publisher}, ${data.metadata.city}, ${data.metadata.year})`;
            if (data.metadata?.page) {
              citation += ` at ${data.metadata.page}`;
            }
            citation += ".";
          }
          break;
        case ReferenceType.WEB:
          if (data.metadata?.title && data.metadata?.website) {
            if (data.metadata?.author) {
              citation = `${data.metadata.author} `;
            }
            citation += `"${data.metadata.title}" ${data.metadata.website}`;
            if (data.metadata?.date) {
              citation += ` ${data.metadata.date}`;
            }
            if (data.metadata?.accessDate) {
              citation += ` <accessed ${data.metadata.accessDate}>`;
            }
            citation += ".";
          }
          break;
      }
    } catch (error) {
      console.error("Error generating preview:", error);
    }
    
    setPreview(citation);
    setFormData(prev => ({
      ...prev,
      formattedCitation: citation
    }));
  };

  const handleSave = () => {
    // Validate that we have a formatted citation
    if (!formData.formattedCitation) {
      toast({
        title: "Incomplete information",
        description: "Please fill out all required fields to generate a citation.",
        variant: "destructive",
      });
      return;
    }
    
    createMutation.mutate(formData);
  };

  const handleCopy = () => {
    if (preview) {
      navigator.clipboard.writeText(preview);
      toast({
        title: "Copied to clipboard",
        description: "Citation has been copied to your clipboard."
      });
    } else {
      toast({
        title: "Nothing to copy",
        description: "Please fill out the form to generate a citation first.",
        variant: "destructive",
      });
    }
  };

  const handleReset = () => {
    setFormData((prev: FormData) => ({
      ...prev,
      type: selectedType,
      title: "",
      sourceUrl: "",
      notes: "",
      metadata: {},
      formattedCitation: ""
    }));
    setPreview("");
  };

  // Render the appropriate form based on selected type
  const renderForm = () => {
    switch (selectedType) {
      case ReferenceType.CASE:
        return <CaseForm data={formData} onChange={handleFormChange} />;
      case ReferenceType.LEGISLATION:
        return <LegislationForm data={formData} onChange={handleFormChange} />;
      case ReferenceType.JOURNAL:
        return <JournalForm data={formData} onChange={handleFormChange} />;
      case ReferenceType.BOOK:
        return <BookForm data={formData} onChange={handleFormChange} />;
      case ReferenceType.WEB:
        return <WebSourceForm data={formData} onChange={handleFormChange} />;
      default:
        return <div>Please select a reference type</div>;
    }
  };

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-primary mb-2">Add New Reference</h1>
        <p className="text-secondary">Create a properly formatted NZLSG citation</p>
      </div>

      {/* Source Type Selection */}
      <div className="bg-white p-6 rounded-lg shadow-md mb-6">
        <h2 className="text-lg font-semibold mb-4">1. Select Source Type</h2>
        <ReferenceTypeSelector selectedType={selectedType} onChange={handleTypeChange} />
      </div>

      {/* URL or Document Input */}
      <div className="bg-white p-6 rounded-lg shadow-md mb-6">
        <h2 className="text-lg font-semibold mb-4">2. Enter Source Information</h2>
        <SourceInput data={formData} onChange={handleFormChange} />
      </div>

      {/* Type-specific Form */}
      <div className="bg-white p-6 rounded-lg shadow-md mb-6">
        <h2 className="text-lg font-semibold mb-4">3. {selectedType.charAt(0).toUpperCase() + selectedType.slice(1)} Details</h2>
        {renderForm()}
      </div>

      {/* Citation Preview */}
      <div className="bg-white p-6 rounded-lg shadow-md mb-6">
        <h2 className="text-lg font-semibold mb-4">4. Citation Preview</h2>
        <CitationPreview citation={preview} />
        <div className="flex flex-wrap gap-3 mt-4">
          <Button 
            variant="default" 
            className="bg-accent text-white hover:bg-accent/90"
            onClick={handleCopy}
            disabled={!preview}
          >
            <CopyIcon className="mr-2 h-4 w-4" /> Copy Citation
          </Button>
          <Button 
            variant="default" 
            className="bg-success text-white hover:bg-success/90"
            onClick={handleSave}
            disabled={!preview || createMutation.isPending}
          >
            <SaveIcon className="mr-2 h-4 w-4" /> 
            {createMutation.isPending ? "Saving..." : "Save Reference"}
          </Button>
          <Button 
            variant="outline"
            className="border border-neutral-dark text-secondary hover:bg-neutral"
            onClick={handleReset}
          >
            <UndoIcon className="mr-2 h-4 w-4" /> Reset Form
          </Button>
        </div>
      </div>
    </div>
  );
}
