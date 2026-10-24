import { useEffect, useRef, useState } from 'react';

interface ToastProps {
  message: string;
}

function Toast({ message }: ToastProps) {
  if (!message) return null;
  return (
    <div
      role="status"
      className="fixed bottom-6 left-1/2 z-30 max-w-[calc(100%-32px)] -translate-x-1/2 rounded-panel bg-ink px-5 py-3 text-white shadow-[0_8px_24px_rgba(12,12,13,0.25)]"
    >
      {message}
    </div>
  );
}

function useToast(duration = 2800): [string, (message: string) => void] {
  const [message, setMessage] = useState('');
  const timer = useRef<number | undefined>(undefined);

  const show = (next: string) => {
    setMessage(next);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setMessage(''), duration);
  };

  useEffect(() => () => window.clearTimeout(timer.current), []);

  return [message, show];
}

export default Toast;
export { useToast };
