(function (global) {
  const TOKEN_KEY = 'roadPassToken';
  const USER_KEY = 'roadPassUser';

  function getToken() {
    return localStorage.getItem(TOKEN_KEY) || '';
  }

  function getCurrentUser() {
    try {
      const raw = localStorage.getItem(USER_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch (error) {
      return null;
    }
  }

  function setSession(token, user) {
    localStorage.setItem(TOKEN_KEY, token);
    localStorage.setItem(USER_KEY, JSON.stringify(user));
  }

  function clearSession() {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    // Clean up legacy auth keys if present
    localStorage.removeItem('isLoggedIn');
    localStorage.removeItem('loggedUsername');
  }

  function redirectToLogin() {
    clearSession();
    window.location.href = 'index.html';
  }

  /**
   * Safely parse JSON responses and surface clear errors if HTML/text is returned.
   */
  async function readJsonResponse(response) {
    const text = await response.text();
    try {
      return text ? JSON.parse(text) : {};
    } catch (error) {
      throw new Error(
        `Server returned non-JSON response (HTTP ${response.status}). Ensure the backend server is running.`
      );
    }
  }

  /**
   * Wrapper around fetch() that attaches Bearer token and handles 401 expiry.
   */
  async function authFetch(url, options = {}) {
    const token = getToken();
    const headers = new Headers(options.headers || {});
    if (token) {
      headers.set('Authorization', `Bearer ${token}`);
    }

    const response = await fetch(url, {
      ...options,
      headers,
    });

    if (response.status === 401) {
      redirectToLogin();
    }

    return response;
  }

  /**
   * Validate stored token with /api/auth/me and refresh cached user info.
   */
  async function verifySession() {
    const token = getToken();
    if (!token) return null;

    try {
      const apiBase = await global.RoadPass.config.getApiBaseUrl();
      const response = await fetch(`${apiBase}/auth/me`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        clearSession();
        return null;
      }

      const result = await response.json();
      if (result.success && result.user) {
        setSession(token, result.user);
        return result.user;
      }
    } catch (error) {
      console.error('Session verification error:', error);
    }

    clearSession();
    return null;
  }

  /**
   * Enforce authentication and role access on protected pages.
   */
  async function requireAuth({ allowedRoles = ['user', 'admin'] } = {}) {
    const user = await verifySession();
    if (!user) {
      redirectToLogin();
      return null;
    }

    if (!allowedRoles.includes(user.role)) {
      alert('Access denied: you do not have permission to view this page.');
      window.location.href = 'index.html';
      return null;
    }

    return user;
  }

  function logout({ confirmPrompt = true } = {}) {
    if (confirmPrompt && !confirm('Are you sure you want to logout?')) {
      return;
    }
    redirectToLogin();
  }

  global.RoadPass = global.RoadPass || {};
  global.RoadPass.auth = {
    getToken,
    getCurrentUser,
    setSession,
    clearSession,
    readJsonResponse,
    authFetch,
    verifySession,
    requireAuth,
    logout,
  };
})(window);
