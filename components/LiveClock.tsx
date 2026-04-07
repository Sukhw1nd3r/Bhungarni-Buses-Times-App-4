"use client";

import { useState, useEffect } from "react";

export default function LiveClock() {
  const [time, setTime] = useState<Date | null>(null);

  useEffect(() => {
    setTime(new Date());
    const interval = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(interval);
  }, []);

  if (!time) return <div className="h-9 w-24" />;

  const hours = time.getHours();
  const minutes = time.getMinutes();
  const ampm = hours >= 12 ? "PM" : "AM";
  const displayHours = hours % 12 || 12;
  const isEven = time.getSeconds() % 2 === 0;

  return (
    <div className="glass flex items-baseline gap-0.5 rounded-full px-3.5 py-1.5">
      <span className="font-mono text-lg font-bold tracking-wide text-white">
        {String(displayHours).padStart(2, "0")}
      </span>
      <span
        className="font-mono text-lg font-bold text-white transition-opacity duration-300"
        style={{ opacity: isEven ? 1 : 0.3 }}
      >
        :
      </span>
      <span className="font-mono text-lg font-bold tracking-wide text-white">
        {String(minutes).padStart(2, "0")}
      </span>
      <span className="ml-1 text-[10px] font-bold text-[var(--text-muted)]">
        {ampm}
      </span>
    </div>
  );
}
