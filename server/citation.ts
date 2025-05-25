import {
  CaseReference,
  LegislationReference,
  JournalReference,
  BookReference,
  WebSourceReference,
  ReferenceType,
} from "@shared/schema";
import { abbreviateTitle } from "./abbreviations";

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
  
  // Format court abbreviation using the abbreviation function
  const courtAbbr = abbreviateTitle(metadata.court, 'court');
  
  let citation = `<i>${metadata.caseName}</i> [${metadata.year}] ${courtAbbr} ${metadata.caseNumber}`;
  
  if (metadata.reportSeries && metadata.volumePage) {
    // Get report series abbreviation
    const reportAbbr = abbreviateTitle(metadata.reportSeries, 'report');
    citation += `, [${metadata.year}] ${reportAbbr} ${metadata.volumePage}`;
  }
  
  // Add pinpoint reference if available
  if (metadata.pinpoint) {
    citation += ` at [${metadata.pinpoint}]`;
  }
  
  citation += ".";
  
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
  
  // Add jurisdiction if it's not NZ
  if (metadata.jurisdiction && metadata.jurisdiction !== "NZ") {
    citation += ` (${metadata.jurisdiction})`;
  }
  
  // Add section reference
  if (metadata.section) {
    citation += `, ${metadata.section}`;
  }
  
  // Add pinpoint reference if available and different from section
  if (metadata.pinpoint && metadata.pinpoint !== metadata.section) {
    citation += `, ${metadata.pinpoint}`;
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
  
  // Abbreviate journal name using the abbreviation function
  const journalAbbr = abbreviateTitle(metadata.journalName, 'journal');
  
  let citation = `${metadata.author} "${metadata.articleTitle}" (${metadata.year})`;
  
  if (metadata.volume) {
    citation += ` ${metadata.volume}`;
  }
  
  citation += ` ${journalAbbr}`;
  
  if (metadata.startPage) {
    citation += ` ${metadata.startPage}`;
    
    if (metadata.endPage) {
      citation += `-${metadata.endPage}`;
    }
  }
  
  // Add pinpoint reference if available and different from start page
  if (metadata.pinpoint && metadata.pinpoint !== metadata.startPage) {
    citation += ` at ${metadata.pinpoint}`;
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
  
  // Use pinpoint reference if available, otherwise fall back to page
  if (metadata.pinpoint) {
    citation += ` at ${metadata.pinpoint}`;
  } else if (metadata.page) {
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
  
  // Add pinpoint reference if available
  if (metadata.pinpoint) {
    citation += ` at ${metadata.pinpoint}`;
  }
  
  // Add access date if provided, otherwise use today's date with UK English formatting
  const accessDate = metadata.accessDate || new Date().toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  });
  
  citation += ` <accessed ${accessDate}>`;
  citation += ".";
  
  return citation;
}
