import { useCallback, useRef, useState } from "react";

export function useToast(duration = 3200) {
  const [toast, setToast] = useState(null);
  const timer = useRef(null);

  const showToast = useCallback(
    (message, type = "success") => {
      clearTimeout(timer.current);
      setToast({ message, type, id: Date.now() });
      timer.current = setTimeout(() => setToast(null), duration);
    },
    [duration]
  );

  const dismissToast = useCallback(() => {
    clearTimeout(timer.current);
    setToast(null);
  }, []);

  return { toast, showToast, dismissToast };
}
