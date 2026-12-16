import { useCallback, useEffect, useRef, useState } from 'react';
import { api } from '../api/client';

/** How often shared state (washing machine, beds, statuses) is refreshed. */
export const LIVE = 3000;

/** Loads a resource, and optionally keeps polling it while the tab is visible. */
export function useApi(path, poll) {
  const [data, setData] = useState();
  const [error, setError] = useState();
  const latest = useRef(0);

  const reload = useCallback(async () => {
    const run = ++latest.current;
    try {
      const result = await api.get(path);
      if (run !== latest.current) return; // a newer request has superseded this one
      setData(result);
      setError(undefined);
    } catch (e) {
      if (run === latest.current) setError(e.message);
    }
  }, [path]);

  useEffect(() => {
    reload();
    if (!poll) return undefined;
    const timer = window.setInterval(() => {
      if (!document.hidden) reload();
    }, poll);
    return () => window.clearInterval(timer);
  }, [reload, poll]);

  return { data, error, reload };
}
