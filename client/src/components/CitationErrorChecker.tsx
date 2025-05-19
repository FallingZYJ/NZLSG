import { useState, useEffect } from "react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { apiRequest } from "@/lib/queryClient";
import { AlertCircle, CheckCircle2, HelpCircle } from "lucide-react";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { ReferenceType } from "@shared/schema";

interface CitationErrorCheckerProps {
  referenceType: string;
  citation: string;
  metadata: any;
}

interface CitationError {
  issue: string;
  explanation: string;
  suggestion: string;
}

export default function CitationErrorChecker({
  referenceType,
  citation,
  metadata,
}: CitationErrorCheckerProps) {
  const [errors, setErrors] = useState<CitationError[]>([]);
  const [validationErrors, setValidationErrors] = useState<Record<string, any>>({});
  const [loading, setLoading] = useState(false);
  const [checked, setChecked] = useState(false);

  // Reset errors when citation changes
  useEffect(() => {
    setErrors([]);
    setValidationErrors({});
    setChecked(false);
  }, [citation, referenceType, metadata]);

  const checkForErrors = async () => {
    setLoading(true);
    try {
      const response = await apiRequest("POST", "/api/check-citation", {
        referenceType,
        citation,
        metadata,
      });
      
      const data = await response.json();
      
      if (data.validationErrors && Object.keys(data.validationErrors).length > 0) {
        setValidationErrors(data.validationErrors);
      } else {
        setValidationErrors({});
      }
      
      if (data.citationErrors && data.citationErrors.length > 0) {
        setErrors(data.citationErrors);
      } else {
        setErrors([]);
      }
      
      setChecked(true);
    } catch (error) {
      console.error("Error checking citation:", error);
    } finally {
      setLoading(false);
    }
  };

  const getTypeSpecificHelp = () => {
    switch (referenceType) {
      case ReferenceType.CASE:
        return "Case citations should include case name (italicized), year in square brackets, court abbreviation, and case number.";
      case ReferenceType.LEGISLATION:
        return "Legislation citations should include the full name, year, and any section references with appropriate abbreviations.";
      case ReferenceType.JOURNAL:
        return "Journal citations should include author, article title in quotes, year in parentheses, volume (if applicable), journal abbreviation, and page numbers.";
      case ReferenceType.BOOK:
        return "Book citations should include author, title, edition (if applicable), publisher, city, and year in parentheses.";
      case ReferenceType.WEB:
        return "Web citations should include title in quotes, website name, date if available, and access date in angle brackets.";
      default:
        return "Ensure your citation follows the New Zealand Law Style Guide format.";
    }
  };

  return (
    <div className="mt-4 space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-medium">Citation Checker</h3>
        <TooltipProvider>
          <Tooltip>
            <TooltipTrigger asChild>
              <Button variant="ghost" size="icon">
                <HelpCircle className="h-5 w-5" />
              </Button>
            </TooltipTrigger>
            <TooltipContent className="max-w-xs">
              <p>{getTypeSpecificHelp()}</p>
            </TooltipContent>
          </Tooltip>
        </TooltipProvider>
      </div>

      <Button
        onClick={checkForErrors}
        disabled={loading || !citation}
        className="w-full"
      >
        {loading ? "Checking..." : "Check Citation Format"}
      </Button>

      {checked && errors.length === 0 && Object.keys(validationErrors).length === 0 && (
        <Alert className="bg-green-50 border-green-200">
          <CheckCircle2 className="h-4 w-4 text-green-600" />
          <AlertTitle className="text-green-800">No issues found</AlertTitle>
          <AlertDescription className="text-green-700">
            Your citation appears to follow the New Zealand Law Style Guide format correctly.
          </AlertDescription>
        </Alert>
      )}

      {Object.keys(validationErrors).length > 0 && (
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertTitle>Missing required information</AlertTitle>
          <AlertDescription>
            <ul className="list-disc pl-5 mt-2 space-y-1">
              {Object.entries(validationErrors).map(([field, error]: [string, any]) => (
                <li key={field}>
                  {typeof error.message === 'string' 
                    ? error.message 
                    : `${field}: ${Array.isArray(error) ? error[0] : 'Invalid value'}`}
                </li>
              ))}
            </ul>
          </AlertDescription>
        </Alert>
      )}

      {errors.length > 0 && (
        <div className="space-y-3">
          <Alert variant="destructive">
            <AlertCircle className="h-4 w-4" />
            <AlertTitle>Citation formatting issues</AlertTitle>
            <AlertDescription>
              <ul className="list-disc pl-5 mt-2 space-y-1">
                {errors.map((error, index) => (
                  <li key={index}>
                    <strong>{error.issue}:</strong> {error.explanation}
                    <div className="text-sm mt-1">
                      Suggestion: <span className="font-medium">{error.suggestion}</span>
                    </div>
                  </li>
                ))}
              </ul>
            </AlertDescription>
          </Alert>
        </div>
      )}
    </div>
  );
}