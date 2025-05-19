import { cn } from "@/lib/utils";

interface CitationPreviewProps {
  citation: string;
}

export default function CitationPreview({ citation }: CitationPreviewProps) {
  return (
    <div className="bg-neutral p-4 rounded-md font-serif mb-4">
      {citation ? (
        <p className="break-words">{citation}</p>
      ) : (
        <p className="text-neutral-dark italic">
          Complete the form to generate a citation preview
        </p>
      )}
    </div>
  );
}
