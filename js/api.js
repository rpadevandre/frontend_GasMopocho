const API = "http://localhost:8080/api";

function apiFetch(path, options, signal) {
  options = options || {};
  const token = localStorage.getItem("gm_token");
  return fetch(API + path, {
    signal: signal,
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: "Bearer " + token } : {}),
      ...(options.headers || {}),
    },
  }).then(function(r) {
    if (!r.ok) return r.json().then(function(e) { return Promise.reject(e.detail || "Error"); });
    if (r.status === 204) return null;
    return r.json();
  });
}

function useFetch(path) {
  const [data, setData]       = React.useState(null);
  const [loading, setLoading] = React.useState(true);

  const reload = React.useCallback(function() {
    const ctrl = new AbortController();
    setLoading(true);
    apiFetch(path, {}, ctrl.signal)
      .then(function(d) { setData(d); setLoading(false); })
      .catch(function(e) { if (e && e.name !== "AbortError") { setData([]); setLoading(false); } });
    return function() { ctrl.abort(); };
  }, [path]);

  React.useEffect(function() {
    return reload();
  }, [path]);

  return [data !== null ? data : [], loading, reload];
}
