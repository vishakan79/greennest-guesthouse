import { useState } from 'react';
import { useToast } from '../context/ToastContext';

/** Runs an action with a busy flag and reports the outcome as a toast. */
export function useAction() {
  const toast = useToast();
  const [busy, setBusy] = useState(false);
  const run = async (action, success) => {
    setBusy(true);
    try {
      await action();
      toast(success);
      return true;
    } catch (e) {
      toast(e.message, 'error');
      return false;
    } finally {
      setBusy(false);
    }
  };
  return { busy, run };
}
