import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Checkbox } from "@/components/ui/checkbox";
import { useToast } from "@/hooks/use-toast";
import { Download, FileText, ClipboardCopy } from "lucide-react";
import { Reference } from "@shared/schema";
import { Skeleton } from "@/components/ui/skeleton";

export default function Export() {
  const [exportFormat, setExportFormat] = useState("plain");
  const [selectedReferences, setSelectedReferences] = useState<number[]>([]);
  const [selectAll, setSelectAll] = useState(false);
  const { toast } = useToast();

  // Fetch references
  const { data: references, isLoading } = useQuery<Reference[]>({
    queryKey: ['/api/references'],
  });

  // Handle format change
  const handleFormatChange = (value: string) => {
    setExportFormat(value);
  };

  // Toggle select all
  const handleSelectAll = () => {
    if (selectAll) {
      setSelectedReferences([]);
    } else {
      setSelectedReferences(references?.map(ref => ref.id) || []);
    }
    setSelectAll(!selectAll);
  };

  // Toggle individual reference selection
  const handleSelectReference = (id: number) => {
    setSelectedReferences(prev => {
      if (prev.includes(id)) {
        return prev.filter(refId => refId !== id);
      } else {
        return [...prev, id];
      }
    });
  };

  // Get selected references
  const selectedReferenceItems = references?.filter(ref => 
    selectedReferences.includes(ref.id)
  ) || [];

  // Format citations based on selected format
  const formatCitations = () => {
    if (selectedReferenceItems.length === 0) {
      return "";
    }

    const citations = selectedReferenceItems.map(ref => ref.formattedCitation);
    
    switch (exportFormat) {
      case "plain":
        return citations.join("\n\n");
      case "numbered":
        return citations.map((citation, index) => `${index + 1}. ${citation}`).join("\n\n");
      case "html":
        return `<ol>\n${citations.map(citation => `  <li>${citation}</li>`).join("\n")}\n</ol>`;
      case "markdown":
        return citations.map((citation, index) => `${index + 1}. ${citation}`).join("\n\n");
      default:
        return citations.join("\n\n");
    }
  };

  // Copy to clipboard
  const handleCopy = () => {
    const formattedText = formatCitations();
    if (formattedText) {
      navigator.clipboard.writeText(formattedText);
      toast({
        title: "Copied to clipboard",
        description: `${selectedReferenceItems.length} citation(s) copied to clipboard.`
      });
    } else {
      toast({
        title: "Nothing to copy",
        description: "Please select at least one reference to copy.",
        variant: "destructive"
      });
    }
  };

  // Download as file
  const handleDownload = () => {
    const formattedText = formatCitations();
    if (formattedText) {
      const blob = new Blob([formattedText], { type: "text/plain" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      
      let extension = "txt";
      if (exportFormat === "html") extension = "html";
      if (exportFormat === "markdown") extension = "md";
      
      a.download = `citations-export.${extension}`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      
      toast({
        title: "Export successful",
        description: `${selectedReferenceItems.length} citation(s) exported as ${exportFormat}.`
      });
    } else {
      toast({
        title: "Nothing to export",
        description: "Please select at least one reference to export.",
        variant: "destructive"
      });
    }
  };

  return (
    <div>
      {/* Page Header */}
      <div className="mb-8">
        <h1 className="text-2xl md:text-3xl font-bold text-primary mb-2">Export References</h1>
        <p className="text-secondary">Export your citations in various formats</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Export Options */}
        <div className="md:col-span-1">
          <Card>
            <CardHeader>
              <CardTitle>Export Format</CardTitle>
              <CardDescription>Choose how you want to format your citations</CardDescription>
            </CardHeader>
            <CardContent>
              <RadioGroup defaultValue="plain" value={exportFormat} onValueChange={handleFormatChange}>
                <div className="flex items-center space-x-2 mb-3">
                  <RadioGroupItem value="plain" id="plain" />
                  <Label htmlFor="plain">Plain Text</Label>
                </div>
                <div className="flex items-center space-x-2 mb-3">
                  <RadioGroupItem value="numbered" id="numbered" />
                  <Label htmlFor="numbered">Numbered List</Label>
                </div>
                <div className="flex items-center space-x-2 mb-3">
                  <RadioGroupItem value="html" id="html" />
                  <Label htmlFor="html">HTML</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="markdown" id="markdown" />
                  <Label htmlFor="markdown">Markdown</Label>
                </div>
              </RadioGroup>
            </CardContent>
            <CardFooter className="flex flex-col gap-2">
              <Button 
                className="w-full bg-accent text-white hover:bg-accent/90" 
                onClick={handleCopy}
                disabled={selectedReferences.length === 0}
              >
                <ClipboardCopy className="mr-2 h-4 w-4" /> Copy to Clipboard
              </Button>
              <Button 
                className="w-full" 
                onClick={handleDownload}
                disabled={selectedReferences.length === 0}
              >
                <Download className="mr-2 h-4 w-4" /> Download File
              </Button>
            </CardFooter>
          </Card>
        </div>

        {/* Reference Selection */}
        <div className="md:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle>Select References</CardTitle>
              <CardDescription>Choose which citations to include in your export</CardDescription>
            </CardHeader>
            <CardContent className="max-h-[500px] overflow-y-auto">
              <div className="flex items-center space-x-2 pb-4 mb-4 border-b">
                <Checkbox 
                  id="select-all" 
                  checked={selectAll} 
                  onCheckedChange={handleSelectAll}
                />
                <Label htmlFor="select-all" className="font-medium">Select All</Label>
              </div>
              
              {isLoading ? (
                <div className="space-y-3">
                  <Skeleton className="h-12 w-full" />
                  <Skeleton className="h-12 w-full" />
                  <Skeleton className="h-12 w-full" />
                </div>
              ) : references && references.length > 0 ? (
                <div className="space-y-3">
                  {references.map((reference) => (
                    <div key={reference.id} className="flex items-start space-x-2">
                      <Checkbox 
                        id={`ref-${reference.id}`} 
                        checked={selectedReferences.includes(reference.id)}
                        onCheckedChange={() => handleSelectReference(reference.id)}
                        className="mt-1"
                      />
                      <div>
                        <Label 
                          htmlFor={`ref-${reference.id}`} 
                          className="font-medium"
                        >
                          {reference.title}
                        </Label>
                        <p className="text-sm text-secondary mt-1 font-serif">
                          {reference.formattedCitation}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8">
                  <FileText className="mx-auto h-12 w-12 text-neutral-dark" />
                  <h3 className="mt-2 text-lg font-semibold">No references available</h3>
                  <p className="text-secondary mt-1">
                    Create references to export them
                  </p>
                </div>
              )}
            </CardContent>
            <CardFooter>
              <div className="text-sm text-secondary">
                {selectedReferenceItems.length} of {references?.length || 0} references selected
              </div>
            </CardFooter>
          </Card>
        </div>
      </div>

      {/* Preview */}
      {selectedReferenceItems.length > 0 && (
        <Card className="mt-6">
          <CardHeader>
            <CardTitle>Export Preview</CardTitle>
          </CardHeader>
          <CardContent>
            <div className={`p-4 bg-neutral rounded-md ${exportFormat === 'html' ? 'font-mono text-sm' : 'font-serif'}`}>
              <pre className="whitespace-pre-wrap overflow-x-auto">
                {formatCitations()}
              </pre>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
