import { useEffect, useRef } from 'react';

interface MessageLogProps {
  messages: string[];
}

export function MessageLog({ messages }: MessageLogProps) {
  const endRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const visible = messages.slice(-20);

  return (
    <div className="flex max-h-48 flex-col gap-1 overflow-y-auto rounded-lg border border-slate-700 bg-slate-900 p-3 text-sm">
      {visible.map((msg, idx) => (
        <p key={idx} className="text-slate-300">
          {msg}
        </p>
      ))}
      <div ref={endRef} />
    </div>
  );
}
