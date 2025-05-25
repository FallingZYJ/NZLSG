import { cn } from "@/lib/utils";
import CitationErrorChecker from "./CitationErrorChecker";
import { useState } from "react";

interface CitationPreviewProps {
  citation: string;
  referenceType?: string;
  metadata?: any;
}

export default function CitationPreview({ 
  citation, 
  referenceType,
  metadata 
}: CitationPreviewProps) {
  const [showChecker, setShowChecker] = useState(false);
  
  // Format citation with proper italics for case names
  const formattedCitation = citation && referenceType === 'case' 
    ? formatCaseCitation(citation) 
    : citation;
  
  return (
    <div className="space-y-2">
      <div className="bg-neutral-50 border p-4 rounded-md font-serif mb-2">
        {citation ? (
          <div 
            className="break-words text-gray-900" 
            dangerouslySetInnerHTML={{ __html: formattedCitation || citation }} 
          />
        ) : (
          <p className="text-gray-500 italic">
            Complete the form to generate a citation preview
          </p>
        )}
      </div>
      
      {citation && referenceType && (
        <>
          <div className="flex justify-end">
            <button
              onClick={() => setShowChecker(!showChecker)}
              className="text-sm text-primary hover:underline focus:outline-none"
            >
              {showChecker ? "Hide citation guide" : "Need help with your citation?"}
            </button>
          </div>
          
          {showChecker && (
            <CitationErrorChecker 
              referenceType={referenceType} 
              citation={citation}
              metadata={metadata || {}}
            />
          )}
        </>
      )}
    </div>
  );
}

// Helper function to format case citations with italics
function formatCaseCitation(citation: string): string {
  // Pattern to match case name (assumes case name is before the first year in brackets)
  const caseNamePattern = /^([^[]+)(\[\d{4}\])/;
  
  return citation.replace(caseNamePattern, (match, caseName, year) => {
    return `<i>${caseName.trim()}</i> ${year}`;
  });
}
