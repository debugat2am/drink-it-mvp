import { useCallback, useEffect, useState } from 'react';

function parseStored(text, parse, getDefault) {
  try {
    if (text !== null) return parse(JSON.parse(text)) ?? getDefault();
  } catch {
    // Damaged data: use the default
  }
  return getDefault();
}

function readStored(key) {
  try {
    return localStorage.getItem(key);
  } catch {
    return null; // Storage is blocked
  }
}

// State that is saved in localStorage and kept in step with other open tabs
export function useStoredState(key, parse, getDefault) {
  const [state, setState] = useState(() => ({
    value: parseStored(readStored(key), parse, getDefault),
    fromOtherTab: false
  }));

  useEffect(() => {
    // Saving a value back to the tab that sent it could overwrite a newer change
    if (state.fromOtherTab) return;
    try {
      localStorage.setItem(key, JSON.stringify(state.value));
    } catch {
      // Storage is full or blocked: keep working from memory
    }
  }, [key, state]);

  useEffect(() => {
    const handleStorage = (event) => {
      // A null key means another tab cleared all storage
      if (event.key !== key && event.key !== null) return;
      setState({ value: parseStored(event.newValue, parse, getDefault), fromOtherTab: true });
    };
    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, [key, parse, getDefault]);

  const setValue = useCallback((next) => {
    setState((prev) => ({
      value: typeof next === 'function' ? next(prev.value) : next,
      fromOtherTab: false
    }));
  }, []);

  return [state.value, setValue];
}
