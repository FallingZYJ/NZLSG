import {
  CaseReference,
  LegislationReference,
  JournalReference,
  BookReference,
  WebSourceReference,
  ReferenceType,
} from "@shared/schema";

/**
 * Format a citation based on the reference type and metadata
 */
export function formatCitation(reference: any): string {
  try {
    switch (reference.type) {
      case ReferenceType.CASE:
        return formatCaseCitation(reference as CaseReference);
      case ReferenceType.LEGISLATION:
        return formatLegislationCitation(reference as LegislationReference);
      case ReferenceType.JOURNAL:
        return formatJournalCitation(reference as JournalReference);
      case ReferenceType.BOOK:
        return formatBookCitation(reference as BookReference);
      case ReferenceType.WEB:
        return formatWebCitation(reference as WebSourceReference);
      default:
        return "";
    }
  } catch (error) {
    console.error("Error formatting citation:", error);
    return "Citation could not be formatted due to an error";
  }
}

/**
 * Format case citation according to NZLSG guidelines
 */
function formatCaseCitation(reference: CaseReference): string {
  const { metadata } = reference;
  
  if (!metadata.caseName || !metadata.year || !metadata.court || !metadata.caseNumber) {
    return "";
  }
  
  let citation = `${metadata.caseName} [${metadata.year}] ${metadata.court} ${metadata.caseNumber}`;
  
  if (metadata.reportSeries && metadata.volumePage) {
    citation += `, [${metadata.year}] ${metadata.volumePage}.`;
  } else {
    citation += ".";
  }
  
  return citation;
}

/**
 * Format legislation citation according to NZLSG guidelines
 */
function formatLegislationCitation(reference: LegislationReference): string {
  const { metadata } = reference;
  
  if (!metadata.name || !metadata.year) {
    return "";
  }
  
  let citation = `${metadata.name} ${metadata.year}`;
  
  if (metadata.section) {
    citation += `, ${metadata.section}`;
  }
  
  citation += ".";
  
  return citation;
}

/**
 * Format journal citation according to NZLSG guidelines
 */
function formatJournalCitation(reference: JournalReference): string {
  const { metadata } = reference;
  
  if (!metadata.author || !metadata.articleTitle || !metadata.journalName || !metadata.year) {
    return "";
  }
  
  let citation = `${metadata.author} "${metadata.articleTitle}" (${metadata.year})`;
  
  if (metadata.volume) {
    citation += ` ${metadata.volume}`;
  }
  
  citation += ` ${metadata.journalName}`;
  
  if (metadata.startPage) {
    citation += ` ${metadata.startPage}`;
    
    if (metadata.endPage) {
      citation += `-${metadata.endPage}`;
    }
  }
  
  citation += ".";
  
  return citation;
}

/**
 * Format book citation according to NZLSG guidelines
 */
function formatBookCitation(reference: BookReference): string {
  const { metadata } = reference;
  
  if (!metadata.author || !metadata.title || !metadata.publisher || !metadata.city || !metadata.year) {
    return "";
  }
  
  let citation = `${metadata.author} ${metadata.title}`;
  
  if (metadata.edition) {
    citation += ` (${metadata.edition} ed,`;
  } else {
    citation += " (";
  }
  
  citation += ` ${metadata.publisher}, ${metadata.city}, ${metadata.year})`;
  
  if (metadata.page) {
    citation += ` at ${metadata.page}`;
  }
  
  citation += ".";
  
  return citation;
}

/**
 * Format web source citation according to NZLSG guidelines
 */
function formatWebCitation(reference: WebSourceReference): string {
  const { metadata } = reference;
  
  if (!metadata.title || !metadata.website) {
    return "";
  }
  
  let citation = "";
  
  if (metadata.author) {
    citation += `${metadata.author} `;
  }
  
  citation += `"${metadata.title}" ${metadata.website}`;
  
  if (metadata.date) {
    citation += ` (${metadata.date})`;
  }
  
  // Add access date if provided, otherwise use today's date
  const accessDate = metadata.accessDate || new Date().toLocaleDateString('en-NZ', {
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  });
  
  citation += ` <accessed ${accessDate}>`;
  citation += ".";
  
  return citation;
}
