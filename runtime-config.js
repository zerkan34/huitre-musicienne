// Runtime configuration overrides
  // Fill API_BASE_URL/BACKEND_URL with your public backend URL (e.g., Render)
  // This file is optional. If not set, config.js falls back to defaults.

  window.RUNTIME_CONFIG = window.RUNTIME_CONFIG || {
    API_BASE_URL: 'https://huitre-musicienne-backend.onrender.com',
    BACKEND_URL: 'https://huitre-musicienne-backend.onrender.com',
    ALLOW_DEV_LOGIN_IN_PROD: true,
    // In prod, login is required by default via config.js auto-detect
  };
  
  // Optional: override auth behavior from here if needed
  // window.RUNTIME_CONFIG.REQUIRE_LOGIN = false; // allow viewing without login
  // window.RUNTIME_CONFIG.AUTO_REQUIRE_LOGIN_IN_PROD = false; // disable forced login in prod

  // Clean console: override logSessionDetails to avoid 'Not available' spam
  (function () {
    function overrideLogSessionDetails() {
      if (typeof window.logSessionDetails === 'function') {
        window.logSessionDetails = function (session, context) {
          if (session) {
            console.group(`Session Details (${context})`);
            console.log('Session exists:', !!session);
            if (session.user && session.user.email) console.log('User email:', session.user.email);
            if (session.user && session.user.id) console.log('User ID:', session.user.id);
            if (session.access_token) console.log('Access token:', 'Available (' + session.access_token.substring(0, 20) + '...)');
            if (session.expires_at) console.log('Expires at:', new Date(session.expires_at * 1000).toLocaleString());
            if (session.refresh_token) console.log('Refresh token:', 'Available');
            console.groupEnd();
          } else {
            console.log(`No session (${context})`);
          }
        };
      }
    }

    // Apply after config.js defines the original function
    if (document.readyState === 'complete' || document.readyState === 'interactive') {
      setTimeout(overrideLogSessionDetails, 0);
    } else {
      window.addEventListener('DOMContentLoaded', overrideLogSessionDetails);
      window.addEventListener('load', overrideLogSessionDetails);
    }
  })();
