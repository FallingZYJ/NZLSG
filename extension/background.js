// Background script for CiteRight extension
// Handles authentication, token refreshing, and communication with the CiteRight API

// Listen for installation
chrome.runtime.onInstalled.addListener(function() {
  console.log('CiteRight extension installed');
  
  // Initialize storage with default values
  chrome.storage.sync.get(['authToken', 'userId', 'tokenExpiry'], function(result) {
    if (!result.hasOwnProperty('authToken')) {
      chrome.storage.sync.set({ 
        authToken: null,
        userId: null,
        tokenExpiry: null,
        serverUrl: 'https://citeright.replit.app'
      });
    }
  });
});

// Listen for messages from popup and content scripts
chrome.runtime.onMessage.addListener(function(request, sender, sendResponse) {
  if (request.action === "login") {
    handleLogin(request.credentials)
      .then(response => sendResponse(response))
      .catch(error => sendResponse({ success: false, error: error.message }));
    return true; // Keep the message channel open for async response
  }
  
  if (request.action === "logout") {
    handleLogout()
      .then(response => sendResponse(response))
      .catch(error => sendResponse({ success: false, error: error.message }));
    return true;
  }
  
  if (request.action === "checkAuth") {
    checkAuthentication()
      .then(response => sendResponse(response))
      .catch(error => sendResponse({ success: false, error: error.message }));
    return true;
  }
  
  if (request.action === "saveReference") {
    saveReference(request.data)
      .then(response => sendResponse(response))
      .catch(error => sendResponse({ success: false, error: error.message }));
    return true;
  }
});

// Handle login, store authentication token
async function handleLogin(credentials) {
  try {
    const serverUrl = await getServerUrl();
    
    const response = await fetch(`${serverUrl}/api/auth/extension-login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(credentials)
    });
    
    if (!response.ok) {
      throw new Error('Login failed');
    }
    
    const data = await response.json();
    
    // Calculate token expiry (default: 7 days from now)
    const expiryDate = new Date();
    expiryDate.setDate(expiryDate.getDate() + 7);
    
    // Store authentication data
    await chrome.storage.sync.set({
      authToken: data.token,
      userId: data.userId,
      tokenExpiry: expiryDate.getTime()
    });
    
    return { success: true };
  } catch (error) {
    console.error('Login error:', error);
    return { success: false, error: error.message };
  }
}

// Handle logout, remove stored tokens
async function handleLogout() {
  try {
    await chrome.storage.sync.set({
      authToken: null,
      userId: null,
      tokenExpiry: null
    });
    
    return { success: true };
  } catch (error) {
    console.error('Logout error:', error);
    return { success: false, error: error.message };
  }
}

// Check if user is authenticated and token is valid
async function checkAuthentication() {
  try {
    const { authToken, userId, tokenExpiry } = await chrome.storage.sync.get(['authToken', 'userId', 'tokenExpiry']);
    
    if (!authToken || !userId) {
      return { authenticated: false };
    }
    
    // Check if token is expired
    if (tokenExpiry && new Date().getTime() > tokenExpiry) {
      // Token expired, try to refresh
      const refreshResult = await refreshToken(authToken, userId);
      return { 
        authenticated: refreshResult.success,
        userId: refreshResult.success ? userId : null
      };
    }
    
    // Validate token with server
    const serverUrl = await getServerUrl();
    const response = await fetch(`${serverUrl}/api/auth/validate-token`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${authToken}`
      },
      body: JSON.stringify({ userId })
    });
    
    if (!response.ok) {
      // Token invalid, clear it
      await handleLogout();
      return { authenticated: false };
    }
    
    const data = await response.json();
    return { 
      authenticated: data.valid,
      userId: data.valid ? userId : null
    };
  } catch (error) {
    console.error('Authentication check error:', error);
    // Don't clear token on network errors - could be temporary
    return { authenticated: false, error: error.message };
  }
}

// Refresh authentication token
async function refreshToken(oldToken, userId) {
  try {
    const serverUrl = await getServerUrl();
    
    const response = await fetch(`${serverUrl}/api/auth/refresh-token`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${oldToken}`
      },
      body: JSON.stringify({ userId })
    });
    
    if (!response.ok) {
      // Can't refresh, clear token
      await handleLogout();
      return { success: false };
    }
    
    const data = await response.json();
    
    // Calculate new expiry (default: 7 days from now)
    const expiryDate = new Date();
    expiryDate.setDate(expiryDate.getDate() + 7);
    
    // Store new token
    await chrome.storage.sync.set({
      authToken: data.token,
      tokenExpiry: expiryDate.getTime()
    });
    
    return { success: true };
  } catch (error) {
    console.error('Token refresh error:', error);
    return { success: false, error: error.message };
  }
}

// Save reference to CiteRight
async function saveReference(referenceData) {
  try {
    const { authToken, userId } = await chrome.storage.sync.get(['authToken', 'userId']);
    
    if (!authToken || !userId) {
      return { success: false, error: 'Not authenticated' };
    }
    
    // Check authentication before proceeding
    const authCheck = await checkAuthentication();
    if (!authCheck.authenticated) {
      return { success: false, error: 'Authentication failed' };
    }
    
    const serverUrl = await getServerUrl();
    
    const response = await fetch(`${serverUrl}/api/references`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${authToken}`
      },
      body: JSON.stringify({
        userId,
        reference: referenceData
      })
    });
    
    if (!response.ok) {
      throw new Error('Failed to save reference');
    }
    
    const data = await response.json();
    return { 
      success: true, 
      referenceId: data.id 
    };
  } catch (error) {
    console.error('Save reference error:', error);
    return { success: false, error: error.message };
  }
}

// Get server URL from storage
async function getServerUrl() {
  const { serverUrl } = await chrome.storage.sync.get('serverUrl');
  return serverUrl || 'https://citeright.replit.app';
}

// Periodically check authentication status (every 30 minutes)
setInterval(async () => {
  try {
    await checkAuthentication();
  } catch (error) {
    console.error('Periodic auth check error:', error);
  }
}, 30 * 60 * 1000);