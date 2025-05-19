/**
 * Provides abbreviations for common legal publications according to NZLSG standards
 * These are case-sensitive abbreviations with UK English spelling
 */

// Journal abbreviations for New Zealand and international legal publications
export const JOURNAL_ABBREVIATIONS: Record<string, string> = {
  // New Zealand journals
  "New Zealand Law Journal": "NZLJ",
  "New Zealand Law Review": "NZ L Rev",
  "Victoria University of Wellington Law Review": "VUW L Rev",
  "Otago Law Review": "Otago L Rev",
  "Canterbury Law Review": "Canterbury L Rev",
  "Auckland University Law Review": "Auckland U L Rev",
  "Waikato Law Review": "Waikato L Rev",
  "New Zealand Universities Law Review": "NZULR",
  "New Zealand Journal of Environmental Law": "NZJEL",
  "New Zealand Journal of Public and International Law": "NZJPIL",
  
  // UK journals
  "Law Quarterly Review": "LQR",
  "Modern Law Review": "MLR",
  "Cambridge Law Journal": "CLJ",
  "Oxford Journal of Legal Studies": "OJLS",
  "Journal of Law and Society": "JLS",
  
  // Australian journals
  "Melbourne University Law Review": "Melb U L Rev",
  "Sydney Law Review": "Sydney L Rev",
  "Australian Law Journal": "ALJ",
  
  // International journals
  "Harvard Law Review": "Harv L Rev",
  "Yale Law Journal": "Yale LJ",
  "Columbia Law Review": "Colum L Rev",
  "Stanford Law Review": "Stan L Rev",
  "Michigan Law Review": "Mich L Rev",
  "Journal of International Law": "J Int'l L",
  "American Journal of International Law": "AJIL",
  "European Journal of International Law": "EJIL",
};

// Court abbreviations
export const COURT_ABBREVIATIONS: Record<string, string> = {
  // New Zealand courts
  "Supreme Court of New Zealand": "NZSC",
  "New Zealand Court of Appeal": "NZCA",
  "High Court of New Zealand": "NZHC",
  "District Court of New Zealand": "NZDC",
  "Employment Court of New Zealand": "NZEmpC",
  "Environment Court of New Zealand": "NZEnvC",
  "Māori Land Court": "MLC",
  "Māori Appellate Court": "MAC",
  
  // UK courts
  "United Kingdom Supreme Court": "UKSC",
  "House of Lords": "HL",
  "Court of Appeal of England and Wales": "EWCA",
  "High Court of England and Wales": "EWHC",
  "Queen's Bench Division": "QB",
  "Chancery Division": "Ch",
  "Family Division": "Fam",
  
  // Australian courts
  "High Court of Australia": "HCA",
  "Federal Court of Australia": "FCA",
  "Supreme Court of New South Wales": "NSWSC",
  "Supreme Court of Victoria": "VSC",
  
  // International courts
  "International Court of Justice": "ICJ",
  "European Court of Human Rights": "ECHR",
};

// Report series abbreviations
export const REPORT_SERIES_ABBREVIATIONS: Record<string, string> = {
  // New Zealand report series
  "New Zealand Law Reports": "NZLR",
  "New Zealand Family Law Reports": "NZFLR",
  "New Zealand Resource Management Appeals": "NZRMA",
  "New Zealand Administrative Reports": "NZAR",
  "Building Law Reports": "BLR",
  "Canterbury Reports": "CANT",
  "Court of Appeal Reports": "CAR",
  
  // UK report series
  "Law Reports, Appeal Cases": "AC",
  "Law Reports, Queen's Bench": "QB",
  "Law Reports, Chancery Division": "Ch",
  "Weekly Law Reports": "WLR",
  "All England Law Reports": "All ER",
  
  // Australian report series
  "Commonwealth Law Reports": "CLR",
  "Federal Court Reports": "FCR",
  "New South Wales Law Reports": "NSWLR",
  "Victorian Reports": "VR",
};

/**
 * Attempts to abbreviate a publication title based on known abbreviations
 * @param fullTitle The full publication title
 * @param type The type of publication (journal, court, report)
 * @returns The abbreviated title or the original if no abbreviation is found
 */
export function abbreviateTitle(fullTitle: string, type: 'journal' | 'court' | 'report'): string {
  if (!fullTitle) return '';
  
  let abbreviations: Record<string, string>;
  
  switch (type) {
    case 'journal':
      abbreviations = JOURNAL_ABBREVIATIONS;
      break;
    case 'court':
      abbreviations = COURT_ABBREVIATIONS;
      break;
    case 'report':
      abbreviations = REPORT_SERIES_ABBREVIATIONS;
      break;
    default:
      return fullTitle;
  }
  
  // Check for exact match
  if (abbreviations[fullTitle]) {
    return abbreviations[fullTitle];
  }
  
  // Check for partial match (e.g., "Journal of X" could match part of a longer title)
  for (const [key, abbr] of Object.entries(abbreviations)) {
    if (fullTitle.includes(key)) {
      return fullTitle.replace(key, abbr);
    }
  }
  
  return fullTitle;
}