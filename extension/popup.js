document.addEventListener('DOMContentLoaded', function() {
  // DOM Elements
  const statusElement = document.getElementById('status');
  const statusMessage = document.getElementById('status-message');
  const loadingSpinner = document.getElementById('loading-spinner');
  const sourceInfoElement = document.getElementById('source-info');
  const citePreviewElement = document.getElementById('cite-preview');
  const loginNoticeElement = document.getElementById('login-notice');
  const saveButton = document.getElementById('save-btn');
  const editButton = document.getElementById('edit-btn');
  const loginLink = document.getElementById('login-link');
  const citationText = document.getElementById('citation-text');
  
  // Form fields
  const titleInput = document.getElementById('title');
  const authorInput = document.getElementById('author');
  const publicationInput = document.getElementById('publication');
  const dateAccessedInput = document.getElementById('dateAccessed');
  const urlInput = document.getElementById('url');
  
  // Set today's date as default for dateAccessed
  const today = new Date().toISOString().split('T')[0];
  dateAccessedInput.value = today;
  
  // Check authentication status
  checkAuthenticationStatus();
  
  // Get current tab information
  getCurrentTabInfo();
  
  // Event listeners
  saveButton.addEventListener('click', saveReference);
  editButton.addEventListener('click', toggleEditMode);
  loginLink.addEventListener('click', openLoginPage);
  
  // Input event listeners for live preview update
  const formInputs = [titleInput, authorInput, publicationInput, dateAccessedInput, urlInput];
  formInputs.forEach(input => {
    input.addEventListener('input', updateCitationPreview);
  });
  
  // Functions
  function checkAuthenticationStatus() {
    // Check if user is logged in by retrieving auth token from storage
    chrome.storage.sync.get(['authToken', 'userId'], function(result) {
      if (result.authToken && result.userId) {
        // User is authenticated
        loginNoticeElement.style.display = 'none';
        validateToken(result.authToken, result.userId);
      } else {
        // User is not authenticated
        loginNoticeElement.style.display = 'block';
        saveButton.disabled = true;
      }
    });
  }
  
  function validateToken(token, userId) {
    // Validate the token with the server
    fetch('https://citeright.replit.app/api/validate-token', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify({ userId })
    })
    .then(response => response.json())
    .then(data => {
      if (!data.valid) {
        // Token is invalid or expired
        chrome.storage.sync.remove(['authToken', 'userId']);
        loginNoticeElement.style.display = 'block';
        saveButton.disabled = true;
      }
    })
    .catch(error => {
      console.error('Error validating token:', error);
      // Show error but don't immediately log out in case of temporary server issues
      statusMessage.textContent = 'Could not connect to CiteRight. Please try again.';
      statusMessage.classList.add('error');
    });
  }
  
  function getCurrentTabInfo() {
    chrome.tabs.query({active: true, currentWindow: true}, function(tabs) {
      const currentTab = tabs[0];
      if (currentTab) {
        // Set URL field
        urlInput.value = currentTab.url;
        
        // Extract metadata from page content
        chrome.tabs.sendMessage(currentTab.id, {action: "extractMetadata"}, function(response) {
          if (response && response.success) {
            populateFields(response.metadata);
            updateCitationPreview();
            
            // Show source info and citation preview
            showElement(sourceInfoElement);
            showElement(citePreviewElement);
            updateStatus('Page information extracted successfully', 'success');
          } else {
            // Basic data if content script failed
            titleInput.value = currentTab.title || '';
            updateCitationPreview();
            
            // Show source info and citation preview with limited data
            showElement(sourceInfoElement);
            showElement(citePreviewElement);
            updateStatus('Limited information available for this page', 'warning');
          }
        });
      } else {
        updateStatus('Could not access page information', 'error');
      }
    });
  }
  
  function populateFields(metadata) {
    titleInput.value = metadata.title || '';
    authorInput.value = metadata.authors || '';
    publicationInput.value = metadata.publication || '';
    // URL is already set
  }
  
  function updateCitationPreview() {
    // Generate citation preview based on form values
    const title = titleInput.value;
    const author = authorInput.value;
    const publication = publicationInput.value;
    const dateAccessed = formatDate(dateAccessedInput.value);
    const url = urlInput.value;
    
    // Format citation according to NZLSG guidelines
    let citation = '';
    
    if (author) {
      citation += `${author} `;
    }
    
    if (title) {
      citation += `"${title}" `;
    }
    
    if (publication) {
      citation += `<em>${publication}</em> `;
    }
    
    citation += `<span class="url">&lt;${url}&gt;</span> `;
    citation += `accessed ${dateAccessed}`;
    
    citationText.innerHTML = citation;
  }
  
  function formatDate(dateString) {
    // Format date as day month year (e.g., 15 May 2023)
    if (!dateString) return '';
    
    const date = new Date(dateString);
    const options = { day: 'numeric', month: 'long', year: 'numeric' };
    return date.toLocaleDateString('en-GB', options);
  }
  
  function saveReference() {
    // Disable save button during the process
    saveButton.disabled = true;
    updateStatus('Saving reference...', '');
    
    // Get form data
    const referenceData = {
      type: 'web',
      title: titleInput.value,
      authors: authorInput.value,
      publication: publicationInput.value,
      dateAccessed: dateAccessedInput.value,
      url: urlInput.value
    };
    
    // Get authentication token from storage
    chrome.storage.sync.get(['authToken', 'userId'], function(result) {
      if (!result.authToken || !result.userId) {
        updateStatus('Please log in to save references', 'error');
        loginNoticeElement.style.display = 'block';
        saveButton.disabled = false;
        return;
      }
      
      // Send data to CiteRight API
      fetch('https://citeright.replit.app/api/references', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${result.authToken}`
        },
        body: JSON.stringify({
          userId: result.userId,
          reference: referenceData
        })
      })
      .then(response => {
        if (!response.ok) {
          throw new Error('Network response was not ok');
        }
        return response.json();
      })
      .then(data => {
        updateStatus('Reference saved successfully!', 'success');
        
        // Enable save button after short delay
        setTimeout(() => {
          saveButton.disabled = false;
          saveButton.textContent = 'Saved ✓';
        }, 1000);
      })
      .catch(error => {
        console.error('Error saving reference:', error);
        updateStatus('Error saving reference. Please try again.', 'error');
        saveButton.disabled = false;
      });
    });
  }
  
  function toggleEditMode() {
    const isEditing = !titleInput.readOnly;
    
    // Toggle readonly state for all inputs except URL
    titleInput.readOnly = !isEditing;
    authorInput.readOnly = !isEditing;
    publicationInput.readOnly = !isEditing;
    dateAccessedInput.readOnly = !isEditing;
    
    // URL is always readonly
    
    // Update button text
    editButton.textContent = isEditing ? 'Done Editing' : 'Edit Details';
    
    // Update focus
    if (!isEditing) {
      titleInput.focus();
    }
  }
  
  function openLoginPage() {
    // Open CiteRight login page in a new tab
    chrome.tabs.create({ url: 'https://citeright.replit.app/login' });
  }
  
  function updateStatus(message, type) {
    statusMessage.textContent = message;
    statusMessage.className = 'status-message';
    
    if (type === 'success') {
      statusMessage.classList.add('success');
      loadingSpinner.style.display = 'none';
    } else if (type === 'error') {
      statusMessage.classList.add('error');
      loadingSpinner.style.display = 'none';
    } else if (type === 'warning') {
      statusMessage.classList.add('warning');
      loadingSpinner.style.display = 'none';
    } else {
      loadingSpinner.style.display = 'block';
    }
  }
  
  function showElement(element) {
    element.style.display = 'block';
  }
});