// Listen for messages from the popup
chrome.runtime.onMessage.addListener(function(request, sender, sendResponse) {
  if (request.action === "extractMetadata") {
    const metadata = extractPageMetadata();
    sendResponse({
      success: true,
      metadata: metadata
    });
  }
  return true; // Keep the message channel open for async response
});

// Extract metadata from the current page
function extractPageMetadata() {
  const metadata = {
    title: '',
    authors: '',
    publication: '',
    publishedDate: '',
    url: window.location.href
  };

  // Extract title from various sources
  metadata.title = extractTitle();
  
  // Extract authors
  metadata.authors = extractAuthors();
  
  // Extract publication name
  metadata.publication = extractPublication();
  
  // Extract published date
  metadata.publishedDate = extractPublishedDate();

  return metadata;
}

// Extract title from the page
function extractTitle() {
  // Try different ways to get the title
  // 1. Look for schema.org metadata
  const schemaTitle = document.querySelector('meta[property="og:title"]')?.content || 
                      document.querySelector('meta[name="twitter:title"]')?.content;
  
  if (schemaTitle) return schemaTitle;
  
  // 2. Check for article headline
  const headline = document.querySelector('h1') || 
                  document.querySelector('h2') || 
                  document.querySelector('[class*="headline"], [class*="title"], [id*="headline"], [id*="title"]');
  
  if (headline && headline.textContent.trim()) return headline.textContent.trim();
  
  // 3. Fallback to document title
  return document.title;
}

// Extract authors from the page
function extractAuthors() {
  // Look for author information in meta tags
  const metaAuthor = document.querySelector('meta[name="author"]')?.content || 
                     document.querySelector('meta[property="article:author"]')?.content ||
                     document.querySelector('meta[name="twitter:creator"]')?.content;
  
  if (metaAuthor) return metaAuthor;
  
  // Try to find author elements in the page
  const authorElements = document.querySelectorAll(
    '[class*="author"], [id*="author"], [rel="author"], ' +
    '[class*="byline"], [id*="byline"]'
  );
  
  if (authorElements.length > 0) {
    // Combine multiple authors if needed
    const authorTexts = Array.from(authorElements)
      .map(el => el.textContent.trim())
      .filter(text => text && text.length < 100) // Filter out likely non-author text (too long)
      .filter((text, index, self) => self.indexOf(text) === index); // Remove duplicates
    
    if (authorTexts.length > 0) {
      return authorTexts.join(', ');
    }
  }
  
  return '';
}

// Extract publication name
function extractPublication() {
  // Try to extract from meta tags
  const siteName = document.querySelector('meta[property="og:site_name"]')?.content;
  if (siteName) return siteName;
  
  // Extract from URL
  const hostname = window.location.hostname;
  const domainParts = hostname.split('.');
  
  // Remove common TLDs and subdomains
  if (domainParts.length >= 2) {
    const mainDomain = domainParts[domainParts.length - 2];
    // Capitalize first letter
    return mainDomain.charAt(0).toUpperCase() + mainDomain.slice(1);
  }
  
  return hostname;
}

// Extract published date
function extractPublishedDate() {
  // Try to find date in meta tags
  const metaDate = document.querySelector('meta[property="article:published_time"]')?.content ||
                   document.querySelector('meta[name="date"]')?.content ||
                   document.querySelector('meta[name="pubdate"]')?.content;
  
  if (metaDate) {
    try {
      const date = new Date(metaDate);
      return date.toISOString().split('T')[0]; // Format as YYYY-MM-DD
    } catch (e) {
      // Invalid date format
    }
  }
  
  // Try to find date elements in the page
  const dateElements = document.querySelectorAll(
    '[class*="date"], [id*="date"], [class*="time"], [id*="time"], time'
  );
  
  for (const el of dateElements) {
    // Check for datetime attribute
    if (el.getAttribute('datetime')) {
      try {
        const date = new Date(el.getAttribute('datetime'));
        return date.toISOString().split('T')[0];
      } catch (e) {
        // Invalid date format
      }
    }
    
    // Check for text content that might be a date
    const text = el.textContent.trim();
    if (text && text.length < 30) { // Likely date text (not too long)
      try {
        const date = new Date(text);
        if (!isNaN(date.getTime())) {
          return date.toISOString().split('T')[0];
        }
      } catch (e) {
        // Not a valid date
      }
    }
  }
  
  return '';
}