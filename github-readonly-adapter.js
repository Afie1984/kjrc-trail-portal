// STAGING ONLY. Other operations fail closed until separately implemented and reviewed.
(() => {
  const allowed = new Set(['getUpcomingSessions','getPublishedSessionGallery','getPublishedPodiumWall']);
  const endpoint = window.KJRC_READONLY_API_URL;
  if (!endpoint) throw new Error('Staging endpoint not configured');
  const chain = (success = () => {}, failure = () => {}) => new Proxy({}, {
    get(_, property) {
      if (property === 'withSuccessHandler') return callback => chain(callback, failure);
      if (property === 'withFailureHandler') return callback => chain(success, callback);
      if (typeof property !== 'string') return undefined;
      return async (...args) => {
        if (!allowed.has(property) || args.length) return failure(new Error('Not available in read-only test'));
        try {
          const response = await fetch(endpoint, {method:'POST',headers:{'Content-Type':'text/plain;charset=UTF-8'},body:JSON.stringify({action:property}),redirect:'follow'});
          if (!response.ok) throw new Error('Connection failed');
          const result = await response.json();
          if (!result.ok) throw new Error(result.error || 'Connection failed');
          success(result.data);
        } catch (error) { failure(error); }
      };
    }
  });
  window.google = window.google || {};
  window.google.script = window.google.script || {};
  window.google.script.run = chain();
})();
