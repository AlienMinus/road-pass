(function (global) {
  const isLocalOrigin =
    window.location.protocol === 'file:' ||
    window.location.hostname === 'localhost' ||
    window.location.hostname === '127.0.0.1';

  const DEFAULT_CONFIG = {
    API_URL: isLocalOrigin
      ? 'http://localhost:3000/api/transit-pass'
      : 'https://road-pass.onrender.com/api/transit-pass',
  };

  let cachedConfig = null;
  let configPromise = null;

  /**
   * Fetch non-secret runtime configuration from /api/config once, falling back to DEFAULT_CONFIG.
   */
  async function loadConfig() {
    if (cachedConfig) return cachedConfig;
    if (configPromise) return configPromise;

    configPromise = (async () => {
      try {
        const response = await fetch('/api/config');
        const contentType = response.headers.get('content-type') || '';
        if (response.ok && contentType.includes('application/json')) {
          const remoteConfig = await response.json();
          cachedConfig = {
            ...DEFAULT_CONFIG,
            ...(remoteConfig && remoteConfig.API_URL ? remoteConfig : {}),
          };
          return cachedConfig;
        }
      } catch (error) {
        console.log('Config endpoint not available, using defaults');
      }

      cachedConfig = { ...DEFAULT_CONFIG };
      return cachedConfig;
    })();

    return configPromise;
  }

  async function getApiUrl() {
    const config = await loadConfig();
    return config.API_URL || DEFAULT_CONFIG.API_URL;
  }

  /**
   * Derive API root (e.g. http://localhost:3000/api) from configured transit-pass API_URL.
   */
  async function getApiBaseUrl() {
    const transitUrl = await getApiUrl();
    return transitUrl.replace(/\/transit-pass\/?$/, '');
  }

  global.RoadPass = global.RoadPass || {};
  global.RoadPass.config = {
    DEFAULT_CONFIG,
    loadConfig,
    getApiUrl,
    getApiBaseUrl,
  };
})(window);
