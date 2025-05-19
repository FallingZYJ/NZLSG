import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ReferenceTypeSelector } from "./ReferenceTypeSelector";
import { ReferenceType } from "@shared/schema";
import { SourceInput } from "./SourceInput";
import { CaseForm } from "./CaseForm";
import { LegislationForm } from "./LegislationForm";
import { JournalForm } from "./JournalForm";
import { BookForm } from "./BookForm";
import { WebSourceForm } from "./WebSourceForm";
import { CitationPreview } from "./CitationPreview";

interface NewReferenceFormProps {
  onSave: (data: any) => void;
  onReset: () => void;
}

export default function NewReferenceForm({ onSave, onReset }: NewReferenceFormProps) {
  const [referenceType, setReferenceType] = useState<ReferenceType>(ReferenceType.CASE);
  const [formData, setFormData] = useState({
    type: ReferenceType.CASE,
    title: "",
    sourceUrl: "",
    notes: "",
    metadata: {}
  });
  
  const handleTypeChange = (type: ReferenceType) => {
    setReferenceType(type);
    setFormData(prev => ({
      ...prev,
      type,
      metadata: {}
    }));
  };
  
  const handleFormChange = (data: any) => {
    setFormData(prev => ({
      ...prev,
      ...data
    }));
  };
  
  const renderFormForType = () => {
    switch(referenceType) {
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
        return <div>Unknown reference type</div>;
    }
  };
  
  return (
    <div>
      <Card className="mb-6">
        <CardHeader>
          <CardTitle>1. Select Source Type</CardTitle>
        </CardHeader>
        <CardContent>
          <ReferenceTypeSelector selectedType={referenceType} onChange={handleTypeChange} />
        </CardContent>
      </Card>
      
      <Card className="mb-6">
        <CardHeader>
          <CardTitle>2. Enter Source Information</CardTitle>
        </CardHeader>
        <CardContent>
          <SourceInput data={formData} onChange={handleFormChange} />
        </CardContent>
      </Card>
      
      <Card className="mb-6">
        <CardHeader>
          <CardTitle>3. {referenceType.charAt(0).toUpperCase() + referenceType.slice(1)} Details</CardTitle>
        </CardHeader>
        <CardContent>
          {renderFormForType()}
        </CardContent>
      </Card>
      
      <Card className="mb-6">
        <CardHeader>
          <CardTitle>4. Citation Preview</CardTitle>
        </CardHeader>
        <CardContent>
          <CitationPreview citation="" />
          <div className="mt-4 flex flex-wrap gap-3">
            <Button onClick={() => onSave(formData)}>Save Reference</Button>
            <Button variant="outline" onClick={onReset}>Reset Form</Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
