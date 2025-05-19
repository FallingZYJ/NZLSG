/**
 * Common citation errors and validation rules for New Zealand legal citations
 * Based on New Zealand Law Style Guide (NZLSG) requirements
 */

import { z } from "zod";
import { ReferenceType } from "@shared/schema";

// Common citation validation schemas to prevent errors
export const caseValidationSchema = z.object({
  caseName: z.string().min(1, "Case name is required"),
  year: z.string()
    .min(4, "Year must be 4 digits")
    .max(4, "Year must be 4 digits")
    .regex(/^\d{4}$/, "Year must be a valid 4-digit year"),
  court: z.string().min(1, "Court is required"),
  caseNumber: z.string().min(1, "Case number is required"),
  // Optional fields
  reportSeries: z.string().optional(),
  volumePage: z.string().optional(),
  pinpoint: z.string().optional(),
});

export const legislationValidationSchema = z.object({
  name: z.string().min(1, "Legislation name is required"),
  year: z.string()
    .min(4, "Year must be 4 digits")
    .max(4, "Year must be 4 digits")
    .regex(/^\d{4}$/, "Year must be a valid 4-digit year"),
  // Optional fields
  jurisdiction: z.string().optional(),
  section: z.string().optional(),
  pinpoint: z.string().optional(),
});

export const journalValidationSchema = z.object({
  author: z.string().min(1, "Author is required"),
  articleTitle: z.string().min(1, "Article title is required"),
  journalName: z.string().min(1, "Journal name is required"),
  year: z.string()
    .min(4, "Year must be 4 digits")
    .max(4, "Year must be 4 digits")
    .regex(/^\d{4}$/, "Year must be a valid 4-digit year"),
  // Optional fields
  volume: z.string().optional(),
  startPage: z.string().optional(),
  endPage: z.string().optional(),
  pinpoint: z.string().optional(),
});

export const bookValidationSchema = z.object({
  author: z.string().min(1, "Author is required"),
  title: z.string().min(1, "Book title is required"),
  publisher: z.string().min(1, "Publisher is required"),
  city: z.string().min(1, "City is required"),
  year: z.string()
    .min(4, "Year must be 4 digits")
    .max(4, "Year must be 4 digits")
    .regex(/^\d{4}$/, "Year must be a valid 4-digit year"),
  // Optional fields
  edition: z.string().optional(),
  page: z.string().optional(),
  pinpoint: z.string().optional(),
});

export const webSourceValidationSchema = z.object({
  title: z.string().min(1, "Title is required"),
  website: z.string().min(1, "Website is required"),
  // Optional fields
  author: z.string().optional(),
  date: z.string().optional(),
  accessDate: z.string().optional(),
  pinpoint: z.string().optional(),
});

// Common citation errors made by NZ law students
export const commonCitationErrors = {
  cases: [
    {
      issue: "Incorrect year format",
      example: "Smith v Jones 2020 NZCA 123",
      correction: "Smith v Jones [2020] NZCA 123",
      explanation: "Years must be enclosed in square brackets in case citations."
    },
    {
      issue: "Missing italics for case names",
      example: "Smith v Jones [2020] NZCA 123",
      correction: "<i>Smith v Jones</i> [2020] NZCA 123",
      explanation: "Case names should be italicized."
    },
    {
      issue: "Incorrect court abbreviation",
      example: "Smith v Jones [2020] CA 123",
      correction: "Smith v Jones [2020] NZCA 123",
      explanation: "Court abbreviations should follow the NZLSG standard (e.g., NZCA for Court of Appeal)."
    },
    {
      issue: "Incorrect pinpoint citation",
      example: "Smith v Jones [2020] NZCA 123, p. 45",
      correction: "Smith v Jones [2020] NZCA 123 at 45",
      explanation: "Pinpoint references should use 'at' instead of 'p.' or 'para'."
    }
  ],
  legislation: [
    {
      issue: "Incorrect section format",
      example: "Resource Management Act 1991, Section 5",
      correction: "Resource Management Act 1991, s 5",
      explanation: "Use abbreviated forms for section (s), part (pt), schedule (sch), etc."
    },
    {
      issue: "Incorrect formatting of subsections",
      example: "Resource Management Act 1991, s. 5 (2) (a)",
      correction: "Resource Management Act 1991, s 5(2)(a)",
      explanation: "No space between section number and subsection references, and no period after 's'."
    },
    {
      issue: "Missing jurisdiction for non-NZ legislation",
      example: "Companies Act 2006",
      correction: "Companies Act 2006 (UK)",
      explanation: "Non-New Zealand legislation requires jurisdiction in parentheses."
    }
  ],
  journals: [
    {
      issue: "Incorrect journal title abbreviation",
      example: "Jane Smith \"Climate Change Law\" (2020) New Zealand Law Review 45",
      correction: "Jane Smith \"Climate Change Law\" (2020) NZ L Rev 45",
      explanation: "Journal titles should use standard abbreviations."
    },
    {
      issue: "Missing quotation marks around article title",
      example: "Jane Smith Climate Change Law (2020) NZ L Rev 45",
      correction: "Jane Smith \"Climate Change Law\" (2020) NZ L Rev 45",
      explanation: "Article titles should be in double quotation marks."
    },
    {
      issue: "Incorrect page number format",
      example: "Jane Smith \"Climate Change Law\" (2020) NZ L Rev p.45",
      correction: "Jane Smith \"Climate Change Law\" (2020) NZ L Rev 45",
      explanation: "Page numbers should not be preceded by 'p.' or 'pp.'."
    }
  ],
  books: [
    {
      issue: "Missing publisher information",
      example: "John Smith Contract Law (2nd ed, Wellington, 2020)",
      correction: "John Smith Contract Law (2nd ed, LexisNexis, Wellington, 2020)",
      explanation: "Citations must include publisher name between edition and city."
    },
    {
      issue: "Incorrect edition format",
      example: "John Smith Contract Law (2nd Edition, LexisNexis, Wellington, 2020)",
      correction: "John Smith Contract Law (2nd ed, LexisNexis, Wellington, 2020)",
      explanation: "Editions should be abbreviated (e.g., '2nd ed' not '2nd Edition')."
    },
    {
      issue: "Incorrect page reference format",
      example: "John Smith Contract Law (2nd ed, LexisNexis, Wellington, 2020), p. 123",
      correction: "John Smith Contract Law (2nd ed, LexisNexis, Wellington, 2020) at 123",
      explanation: "Page references should use 'at' instead of 'p.' or 'pp.'."
    }
  ],
  web: [
    {
      issue: "Missing access date",
      example: "\"Legal Resources\" Ministry of Justice",
      correction: "\"Legal Resources\" Ministry of Justice <accessed 19 May 2025>",
      explanation: "Web citations must include the access date in angle brackets."
    },
    {
      issue: "Incorrect format for URL",
      example: "\"Legal Resources\" Ministry of Justice www.justice.govt.nz <accessed 19 May 2025>",
      correction: "\"Legal Resources\" Ministry of Justice <accessed 19 May 2025>",
      explanation: "URLs should usually be included in footnotes only, not in the citation itself."
    }
  ]
};

/**
 * Validates reference metadata based on reference type
 * @param referenceType The type of reference to validate
 * @param metadata The metadata to validate
 * @returns A validation result with errors if present
 */
export function validateReference(referenceType: string, metadata: any) {
  let validationResult = { success: true, errors: {} };
  
  try {
    switch (referenceType) {
      case ReferenceType.CASE:
        caseValidationSchema.parse(metadata);
        break;
      case ReferenceType.LEGISLATION:
        legislationValidationSchema.parse(metadata);
        break;
      case ReferenceType.JOURNAL:
        journalValidationSchema.parse(metadata);
        break;
      case ReferenceType.BOOK:
        bookValidationSchema.parse(metadata);
        break;
      case ReferenceType.WEB:
        webSourceValidationSchema.parse(metadata);
        break;
      default:
        throw new Error(`Unknown reference type: ${referenceType}`);
    }
  } catch (error) {
    if (error instanceof z.ZodError) {
      validationResult.success = false;
      validationResult.errors = error.format();
    } else {
      throw error;
    }
  }
  
  return validationResult;
}

/**
 * Identifies common citation errors and provides suggestions
 * @param referenceType The type of reference to check
 * @param formattedCitation The formatted citation string
 * @returns An array of potential issues and corrections
 */
export function identifyCommonErrors(referenceType: string, formattedCitation: string) {
  const errors = [];
  let relevantErrors = [];
  
  switch (referenceType) {
    case ReferenceType.CASE:
      relevantErrors = commonCitationErrors.cases;
      break;
    case ReferenceType.LEGISLATION:
      relevantErrors = commonCitationErrors.legislation;
      break;
    case ReferenceType.JOURNAL:
      relevantErrors = commonCitationErrors.journals;
      break;
    case ReferenceType.BOOK:
      relevantErrors = commonCitationErrors.books;
      break;
    case ReferenceType.WEB:
      relevantErrors = commonCitationErrors.web;
      break;
    default:
      return errors;
  }
  
  // Check for pattern matches that suggest common errors
  for (const error of relevantErrors) {
    // Create a pattern based on the issue to detect 
    const pattern = createPatternFromIssue(error.issue, referenceType);
    if (pattern && new RegExp(pattern, 'i').test(formattedCitation)) {
      errors.push({
        issue: error.issue,
        explanation: error.explanation,
        suggestion: error.correction
      });
    }
  }
  
  return errors;
}

/**
 * Helper function to create regex patterns for common citation errors
 */
function createPatternFromIssue(issue: string, referenceType: string): string | null {
  switch (issue) {
    case "Incorrect year format":
      return "\\b\\d{4}\\s+[A-Z]+";
    case "Incorrect court abbreviation":
      return "\\[\\d{4}\\]\\s+CA\\s+\\d+";
    case "Incorrect pinpoint citation":
      return "(p\\.|para)\\s+\\d+";
    case "Incorrect section format":
      return "(Section|Part|Schedule)\\s+\\d+";
    case "Incorrect formatting of subsections":
      return "s\\.\\s+\\d+\\s+\\(\\d+\\)\\s+\\(";
    case "Missing jurisdiction for non-NZ legislation":
      if (referenceType === ReferenceType.LEGISLATION) {
        // Check for potentially non-NZ legislation without jurisdiction marker
        return "Act\\s+\\d{4}(?!\\s+\\([A-Z]{2}\\))";
      }
      return null;
    case "Incorrect journal title abbreviation":
      return "New Zealand Law Review|Victoria University of Wellington Law Review";
    case "Missing quotation marks around article title":
      return "^[A-Z][a-z]+\\s+[A-Z][a-z]+\\s+[A-Z][a-z]+";
    case "Incorrect page number format":
      return "p\\.\\d+";
    case "Missing publisher information":
      if (referenceType === ReferenceType.BOOK) {
        return "\\(\\d+(st|nd|rd|th)\\s+ed,\\s+[A-Z][a-z]+,\\s+\\d{4}\\)";
      }
      return null;
    case "Incorrect edition format":
      return "\\d+(st|nd|rd|th)\\s+Edition";
    case "Missing access date":
      if (referenceType === ReferenceType.WEB) {
        return "^\"[^\"]+\"[^<]*$";
      }
      return null;
    case "Incorrect format for URL":
      return "www\\.|http";
    default:
      return null;
  }
}