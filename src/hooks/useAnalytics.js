/**
 * useAnalytics — fetches filtered analytics from the FastAPI backend.
 * Properly cancels in-flight requests when filters change (AbortController),
 * preventing state updates on unmounted components — which caused the
 * previous prototype to crash with memory leaks.
 */
import { useState, useEffect, useCallback } from "react";
import axios from "axios";

const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:8000";

axios.interceptors.request.use((config) => {
  const token = sessionStorage.getItem("access_token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export function useAnalytics(filters, token) {
  const [data,    setData]    = useState(null);
  const [loading, setLoading] = useState(true);
  const [error,   setError]   = useState(null);

  const fetchData = useCallback(
    (signal) => {
      setLoading(true);
      setError(null);

      if (!token) {
        setLoading(false);
        return;
      }

      const payload = {
        city:          filters.city          !== "All" ? filters.city          : null,
        category:      filters.category      !== "All" ? filters.category      : null,
        item:          filters.item          !== "All" ? filters.item          : null,
        paymentMethod: filters.paymentMethod !== "All" ? filters.paymentMethod : null,
        dataset:       filters.dataset       !== "All" ? filters.dataset       : null,
      };

      axios
        .post(`${API_BASE}/analyze`, payload, { signal })
        .then((res) => {
          setData(res.data);
          setLoading(false);
        })
        .catch((err) => {
          // Cancelled requests (AbortController) should not set error state
          if (axios.isCancel(err) || err.name === "CanceledError") return;
          
          if (err.response?.status === 401) {
            sessionStorage.removeItem("access_token");
            window.location.reload();
            return;
          }
          
          setError(err.response?.data?.detail || err.message || "Request failed");
          setLoading(false);
        });
    },
    // Stringify filters so deep-comparison works as a dependency
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [JSON.stringify(filters), token]
  );

  useEffect(() => {
    if (!token) {
      setLoading(false);
      return;
    }

    const controller = new AbortController();
    fetchData(controller.signal);

    // Cleanup: abort the previous request when filters change or component unmounts.
    // This is the permanent fix for the memory leak / crash issue.
    return () => controller.abort();
  }, [fetchData, token]);

  return { data, loading, error };
}

export function useFilterOptions(token) {
  const [options, setOptions] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!token) {
      setLoading(false);
      return;
    }

    const controller = new AbortController();

    axios
      .get(`${API_BASE}/filters`, { signal: controller.signal })
      .then((res) => {
        setOptions(res.data);
        setLoading(false);
      })
      .catch((err) => {
        if (axios.isCancel(err) || err.name === "CanceledError") return;
        if (err.response?.status === 401) {
          sessionStorage.removeItem("access_token");
          window.location.reload();
          return;
        }
        setLoading(false);
      });

    return () => controller.abort();
  }, [token]);

  return { options, loading };
}
