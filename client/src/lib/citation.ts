import { ReferenceType } from "@shared/schema";

/**
 * Generate a formatted citation based on reference type and metadata
 * Note: This is a simplified client-side version for preview purposes.
 * The server handles the official citation generation.
 */
export function generateCitation(reference: any): string {
  try {
    switch (reference.type) {
      case ReferenceType.CASE:
        return generateCaseCitation(reference);
      case ReferenceType.LEGISLATION:
        return generateLegislationCitation(reference);
      case ReferenceType.JOURNAL:
        return generateJournalCitation(reference);
      case ReferenceType.BOOK:
        return generateBookCitation(reference);
      case ReferenceType.WEB:
        return generateWebCitation(reference);
      default:
        return "Please select a reference type";
    }
  } catch (error) {
    console.error("Error generating citation:", error);
    return "Unable to generate citation preview";
  }
}

/**
 * Generate case citation according to NZLSG guidelines
 */
function generateCaseCitation(reference: any): string {
  const { metadata } = reference;
  
  if (!metadata.caseName || !metadata.year || !metadata.court || !metadata.caseNumber) {
    return "Missing required case information";
  }
  
  let citation = `<i>${metadata.caseName}</i> [${metadata.year}] ${metadata.court} ${metadata.caseNumber}`;
  
  if (metadata.reportSeries && metadata.volumePage) {
    citation += `, [${metadata.year}] ${metadata.volumePage}`;
  }
  
  if (metadata.pinpoint) {
    citation += ` at [${metadata.pinpoint}]`;
  }
  
  citation += ".";
  
  return citation;
}

/**
 * Generate legislation citation according to NZLSG guidelines
 */
function generateLegislationCitation(reference: any): string {
  const { metadata } = reference;
  
  if (!metadata.name || !metadata.year) {
    return "Missing required legislation information";
  }
  
  let citation = `${metadata.name} ${metadata.year}`;
  
  if (metadata.section) {
    citation += `, ${metadata.section}`;
  }
  
  citation += ".";
  
  return citation;
}

/**
 * Generate journal citation according to NZLSG guidelines
 */
function generateJournalCitation(reference: any): string {
  const { metadata } = reference;
  
  if (!metadata.author || !metadata.articleTitle || !metadata.journalName || !metadata.year) {
    return "Missing required journal information";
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
 * Generate book citation according to NZLSG guidelines
 */
function generateBookCitation(reference: any): string {
  const { metadata } = reference;
  
  if (!metadata.author || !metadata.title || !metadata.publisher || !metadata.city || !metadata.year) {
    return "Missing required book information";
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
 * Generate web source citation according to NZLSG guidelines
 */
function generateWebCitation(reference: any): string {
  const { metadata } = reference;
  
  if (!metadata.title || !metadata.website) {
    return "Missing required web source information";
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
