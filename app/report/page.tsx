"use client";

import { useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useRouter } from "next/navigation";
import { AREAS, getBuses, getDirection, type BusResult } from "@/lib/busData";

type Step = "menu" | "add-form" | "report-form" | "contact-form" | "success";
type ReportReason = "incorrect-timing" | "no-longer-runs" | "other";

/* ── Shared UI ────────────────────────────────── */

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="mb-1.5 block text-[11px] font-bold uppercase tracking-widest" style={{ color: "var(--text-muted)" }}>
        {label}
      </label>
      {children}
    </div>
  );
}

function Input({ ...props }: React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      {...props}
      className="w-full rounded-xl px-4 py-3 text-sm font-medium outline-none transition-colors"
      style={{ background: "var(--bg-input)", border: "1px solid var(--border)", color: "var(--text-primary)" }}
    />
  );
}

function Select({ children, ...props }: React.SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <select
      {...props}
      className="w-full appearance-none rounded-xl px-4 py-3 text-sm font-medium outline-none transition-colors"
      style={{ background: "var(--bg-input)", border: "1px solid var(--border)", color: "var(--text-primary)" }}
    >
      {children}
    </select>
  );
}

function TextArea({ ...props }: React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <textarea
      {...props}
      className="w-full resize-none rounded-xl px-4 py-3 text-sm font-medium outline-none transition-colors"
      style={{ background: "var(--bg-input)", border: "1px solid var(--border)", color: "var(--text-primary)" }}
      rows={3}
    />
  );
}

/* ── Stop Input (select existing OR type new) ──── */

function StopInput({ value, onChange, stops }: { value: string; onChange: (v: string) => void; stops: string[] }) {
  const [mode, setMode] = useState<"select" | "custom">(stops.includes(value) || !value ? "select" : "custom");

  return (
    <div className="flex flex-col gap-2">
      {mode === "select" ? (
        <>
          <Select value={value} onChange={(e) => onChange(e.target.value)}>
            <option value="">Select stop</option>
            {stops.map((s) => <option key={s} value={s}>{s}</option>)}
          </Select>
          <button
            type="button"
            onClick={() => { setMode("custom"); onChange(""); }}
            className="self-start text-[11px] font-semibold"
            style={{ color: "var(--accent)" }}
          >
            + Add new stop
          </button>
        </>
      ) : (
        <>
          <Input
            type="text"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder="Type stop name"
          />
          <button
            type="button"
            onClick={() => { setMode("select"); onChange(""); }}
            className="self-start text-[11px] font-semibold"
            style={{ color: "var(--accent)" }}
          >
            Choose from list
          </button>
        </>
      )}
    </div>
  );
}

/* ── Add Bus Form ─────────────────────────────── */

function AddBusForm({ onSubmit, onBack, sending }: { onSubmit: (data: Record<string, string>) => void; onBack: () => void; sending: boolean }) {
  const [areaId, setAreaId] = useState(AREAS[0].id);
  const [fromStop, setFromStop] = useState("");
  const [toStop, setToStop] = useState("");
  const [departureTime, setDepartureTime] = useState("");
  const [arrivalTime, setArrivalTime] = useState("");
  const [busName, setBusName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");

  const area = AREAS.find((a) => a.id === areaId)!;
  const stopNames = area.stops.map((s) => s.name);
  const valid = fromStop && toStop && departureTime && busName && email;

  return (
    <motion.div
      initial={{ opacity: 0, x: 40 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -40 }}
      transition={{ type: "spring", stiffness: 400, damping: 30 }}
      className="flex flex-col gap-5"
    >
      <div className="flex items-center gap-3">
        <button onClick={onBack} className="text-sm font-semibold" style={{ color: "var(--accent)" }}>
          &larr; Back
        </button>
        <h3 className="text-lg font-bold" style={{ color: "var(--text-primary)" }}>Add New Bus</h3>
      </div>

      <Field label="Area">
        <Select value={areaId} onChange={(e) => { setAreaId(e.target.value); setFromStop(""); setToStop(""); }}>
          {AREAS.map((a) => <option key={a.id} value={a.id}>{a.name}</option>)}
        </Select>
      </Field>

      <div className="flex gap-3">
        <div className="flex-1">
          <Field label="From">
            <StopInput value={fromStop} onChange={setFromStop} stops={stopNames} />
          </Field>
        </div>
        <div className="flex-1">
          <Field label="To">
            <StopInput value={toStop} onChange={setToStop} stops={stopNames} />
          </Field>
        </div>
      </div>

      <div className="flex gap-3">
        <div className="flex-1">
          <Field label="Departure Time *">
            <Input type="time" value={departureTime} onChange={(e) => setDepartureTime(e.target.value)} />
          </Field>
        </div>
        <div className="flex-1">
          <Field label="Arrival Time">
            <Input type="time" value={arrivalTime} onChange={(e) => setArrivalTime(e.target.value)} />
          </Field>
        </div>
      </div>

      <Field label="Bus Name / Operator *">
        <Input type="text" value={busName} onChange={(e) => setBusName(e.target.value)} placeholder="e.g. Saini Bus, Doaba" />
      </Field>

      <Field label="Your Email *">
        <Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="your@email.com" />
      </Field>

      <Field label="Message (optional)">
        <TextArea value={message} onChange={(e) => setMessage(e.target.value)} placeholder="Any additional info..." />
      </Field>

      <motion.button
        whileTap={{ scale: 0.97 }}
        disabled={!valid || sending}
        onClick={() => onSubmit({ type: "add", area: area.name, from: fromStop, to: toStop, departureTime, arrivalTime, busName, reporterEmail: email, message })}
        className="mt-2 rounded-2xl py-3.5 text-sm font-bold text-white transition-opacity disabled:opacity-40"
        style={{ background: "var(--accent)" }}
      >
        {sending ? "Sending..." : "Submit"}
      </motion.button>
    </motion.div>
  );
}

/* ── Report Bus Form ──────────────────────────── */

function BusPicker({ buses, selectedId, onSelect }: { buses: BusResult[]; selectedId: number | null; onSelect: (b: BusResult) => void }) {
  if (buses.length === 0) {
    return (
      <div className="rounded-xl px-4 py-6 text-center text-sm" style={{ background: "var(--bg-input)", color: "var(--text-muted)" }}>
        Select From &amp; To stops above to see buses
      </div>
    );
  }
  return (
    <div className="flex flex-col gap-2">
      {buses.map((bus) => {
        const isSelected = bus.id === selectedId;
        return (
          <button
            key={bus.id}
            onClick={() => onSelect(bus)}
            className="flex items-center gap-3 rounded-xl px-4 py-3 text-left transition-colors active:scale-[0.98]"
            style={{
              background: isSelected ? "var(--accent-light)" : "var(--bg-input)",
              border: isSelected ? "1px solid var(--accent)" : "1px solid var(--border)",
            }}
          >
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg" style={{ background: bus.color + "15" }}>
              <div className="h-2.5 w-2.5 rounded-full" style={{ background: bus.color }} />
            </div>
            <div className="flex-1">
              <span className="text-sm font-bold" style={{ color: "var(--text-primary)" }}>{bus.operator}</span>
              <span className="ml-2 text-xs" style={{ color: "var(--text-muted)" }}>{bus.departureTime} &rarr; {bus.arrivalTime}</span>
            </div>
            {isSelected && (
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--accent)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M20 6L9 17l-5-5" />
              </svg>
            )}
          </button>
        );
      })}
    </div>
  );
}

function ReportBusForm({ onSubmit, onBack, sending }: { onSubmit: (data: Record<string, string>) => void; onBack: () => void; sending: boolean }) {
  const [reason, setReason] = useState<ReportReason | "">("");
  const [areaId, setAreaId] = useState(AREAS[0].id);
  const [fromStop, setFromStop] = useState(0);
  const [toStop, setToStop] = useState(() => {
    const a = AREAS[0];
    return a.stops[a.stops.length - 1].id;
  });
  const [selectedBus, setSelectedBus] = useState<BusResult | null>(null);
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");

  const area = AREAS.find((a) => a.id === areaId)!;
  const direction = getDirection(fromStop, toStop);
  const buses = direction ? getBuses(area, fromStop, toStop) : [];
  const valid = reason && selectedBus && email;

  const reasons: { value: ReportReason; label: string }[] = [
    { value: "incorrect-timing", label: "Incorrect Bus Timing" },
    { value: "no-longer-runs", label: "Bus No Longer Runs on This Route" },
    { value: "other", label: "Other" },
  ];

  return (
    <motion.div
      initial={{ opacity: 0, x: 40 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -40 }}
      transition={{ type: "spring", stiffness: 400, damping: 30 }}
      className="flex flex-col gap-5"
    >
      <div className="flex items-center gap-3">
        <button onClick={onBack} className="text-sm font-semibold" style={{ color: "var(--accent)" }}>
          &larr; Back
        </button>
        <h3 className="text-lg font-bold" style={{ color: "var(--text-primary)" }}>Report an Issue</h3>
      </div>

      <Field label="What's the issue? *">
        <Select value={reason} onChange={(e) => setReason(e.target.value as ReportReason)}>
          <option value="">Select reason</option>
          {reasons.map((r) => <option key={r.value} value={r.value}>{r.label}</option>)}
        </Select>
      </Field>

      <Field label="Area">
        <Select value={areaId} onChange={(e) => {
          const newArea = AREAS.find((a) => a.id === e.target.value)!;
          setAreaId(e.target.value);
          setFromStop(newArea.stops[0].id);
          setToStop(newArea.stops[newArea.stops.length - 1].id);
          setSelectedBus(null);
        }}>
          {AREAS.map((a) => <option key={a.id} value={a.id}>{a.name}</option>)}
        </Select>
      </Field>

      <div className="flex gap-3">
        <div className="flex-1">
          <Field label="From">
            <Select value={fromStop} onChange={(e) => { setFromStop(Number(e.target.value)); setSelectedBus(null); }}>
              {area.stops.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
            </Select>
          </Field>
        </div>
        <div className="flex-1">
          <Field label="To">
            <Select value={toStop} onChange={(e) => { setToStop(Number(e.target.value)); setSelectedBus(null); }}>
              {area.stops.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
            </Select>
          </Field>
        </div>
      </div>

      <Field label="Select Bus *">
        <BusPicker buses={buses} selectedId={selectedBus?.id ?? null} onSelect={setSelectedBus} />
      </Field>

      <Field label="Your Email *">
        <Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="your@email.com" />
      </Field>

      <Field label="Message (optional)">
        <TextArea value={message} onChange={(e) => setMessage(e.target.value)} placeholder="Describe the issue..." />
      </Field>

      <motion.button
        whileTap={{ scale: 0.97 }}
        disabled={!valid || sending}
        onClick={() => onSubmit({
          type: "report",
          reason,
          area: area.name,
          from: area.stops.find(s => s.id === fromStop)?.name ?? "",
          to: area.stops.find(s => s.id === toStop)?.name ?? "",
          busOperator: selectedBus?.operator ?? "",
          departureTime: selectedBus?.departureTime ?? "",
          arrivalTime: selectedBus?.arrivalTime ?? "",
          reporterEmail: email,
          message,
        })}
        className="mt-2 rounded-2xl py-3.5 text-sm font-bold text-white transition-opacity disabled:opacity-40"
        style={{ background: "var(--accent)" }}
      >
        {sending ? "Sending..." : "Submit Report"}
      </motion.button>
    </motion.div>
  );
}

/* ── Contact Form ─────────────────────────────── */

function ContactForm({ onSubmit, onBack, sending }: { onSubmit: (data: Record<string, string>) => void; onBack: () => void; sending: boolean }) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");

  const valid = name && email && message;

  return (
    <motion.div
      initial={{ opacity: 0, x: 40 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -40 }}
      transition={{ type: "spring", stiffness: 400, damping: 30 }}
      className="flex flex-col gap-5"
    >
      <div className="flex items-center gap-3">
        <button onClick={onBack} className="text-sm font-semibold" style={{ color: "var(--accent)" }}>
          &larr; Back
        </button>
        <h3 className="text-lg font-bold" style={{ color: "var(--text-primary)" }}>Contact Us</h3>
      </div>

      <Field label="Your Name *">
        <Input type="text" value={name} onChange={(e) => setName(e.target.value)} placeholder="Your name" />
      </Field>

      <Field label="Your Email *">
        <Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="your@email.com" />
      </Field>

      <Field label="Subject">
        <Input type="text" value={subject} onChange={(e) => setSubject(e.target.value)} placeholder="What is this about?" />
      </Field>

      <Field label="Message *">
        <TextArea value={message} onChange={(e) => setMessage(e.target.value)} placeholder="Write your message..." />
      </Field>

      <motion.button
        whileTap={{ scale: 0.97 }}
        disabled={!valid || sending}
        onClick={() => onSubmit({ type: "contact", name, reporterEmail: email, subject, message })}
        className="mt-2 rounded-2xl py-3.5 text-sm font-bold text-white transition-opacity disabled:opacity-40"
        style={{ background: "var(--accent)" }}
      >
        {sending ? "Sending..." : "Send Message"}
      </motion.button>
    </motion.div>
  );
}

/* ── Page ──────────────────────────────────────── */

export default function ReportPage() {
  const router = useRouter();
  const [step, setStep] = useState<Step>("menu");
  const [sending, setSending] = useState(false);

  const handleSubmit = useCallback(async (data: Record<string, string>) => {
    setSending(true);
    try {
      await fetch("/api/report", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      setStep("success");
    } catch {
      alert("Failed to send. Please try again.");
    } finally {
      setSending(false);
    }
  }, []);

  return (
    <main className="mx-auto flex min-h-dvh max-w-lg flex-col px-4 safe-bottom">
      {/* Header */}
      <header className="pb-6 pt-[max(env(safe-area-inset-top),1.5rem)]">
        <motion.button
          whileTap={{ scale: 0.95 }}
          onClick={() => router.push("/")}
          className="flex items-center gap-1.5 text-sm font-semibold"
          style={{ color: "var(--accent)" }}
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M19 12H5M12 19l-7-7 7-7" />
          </svg>
          Back to Home
        </motion.button>
      </header>

      <div className="flex-1 pb-8">
        <AnimatePresence mode="wait">
          {step === "menu" && (
            <motion.div
              key="menu"
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, x: -30 }}
              className="flex flex-col gap-4"
            >
              <h2 className="text-xl font-extrabold" style={{ color: "var(--text-primary)" }}>
                Add / Report Timing
              </h2>
              <p className="text-sm" style={{ color: "var(--text-muted)" }}>
                Help us keep bus timings accurate for everyone.
              </p>

              <motion.button
                whileTap={{ scale: 0.97 }}
                onClick={() => setStep("add-form")}
                className="flex items-center gap-4 rounded-2xl px-5 py-5 text-left transition-colors active:opacity-80"
                style={{ background: "var(--bg-card)", border: "1px solid var(--border)", boxShadow: "var(--shadow-sm)" }}
              >
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl" style={{ background: "var(--green-bg)" }}>
                  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="var(--green)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M12 5v14M5 12h14" />
                  </svg>
                </div>
                <div>
                  <div className="text-[15px] font-bold" style={{ color: "var(--text-primary)" }}>Add New Bus</div>
                  <div className="mt-0.5 text-xs" style={{ color: "var(--text-muted)" }}>Submit a bus timing we might be missing</div>
                </div>
              </motion.button>

              <motion.button
                whileTap={{ scale: 0.97 }}
                onClick={() => setStep("report-form")}
                className="flex items-center gap-4 rounded-2xl px-5 py-5 text-left transition-colors active:opacity-80"
                style={{ background: "var(--bg-card)", border: "1px solid var(--border)", boxShadow: "var(--shadow-sm)" }}
              >
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl" style={{ background: "var(--red-bg)" }}>
                  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="var(--red)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <circle cx="12" cy="12" r="10" />
                    <path d="M12 8v4M12 16h.01" />
                  </svg>
                </div>
                <div>
                  <div className="text-[15px] font-bold" style={{ color: "var(--text-primary)" }}>Report an Issue</div>
                  <div className="mt-0.5 text-xs" style={{ color: "var(--text-muted)" }}>Wrong timing, bus no longer runs, etc.</div>
                </div>
              </motion.button>

              <motion.button
                whileTap={{ scale: 0.97 }}
                onClick={() => setStep("contact-form")}
                className="flex items-center gap-4 rounded-2xl px-5 py-5 text-left transition-colors active:opacity-80"
                style={{ background: "var(--bg-card)", border: "1px solid var(--border)", boxShadow: "var(--shadow-sm)" }}
              >
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl" style={{ background: "var(--accent-light)" }}>
                  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="var(--accent)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" />
                    <path d="M22 6l-10 7L2 6" />
                  </svg>
                </div>
                <div>
                  <div className="text-[15px] font-bold" style={{ color: "var(--text-primary)" }}>Contact Us</div>
                  <div className="mt-0.5 text-xs" style={{ color: "var(--text-muted)" }}>Questions, suggestions, or feedback</div>
                </div>
              </motion.button>
            </motion.div>
          )}

          {step === "add-form" && (
            <AddBusForm key="add" onSubmit={handleSubmit} onBack={() => setStep("menu")} sending={sending} />
          )}

          {step === "report-form" && (
            <ReportBusForm key="report" onSubmit={handleSubmit} onBack={() => setStep("menu")} sending={sending} />
          )}

          {step === "contact-form" && (
            <ContactForm key="contact" onSubmit={handleSubmit} onBack={() => setStep("menu")} sending={sending} />
          )}

          {step === "success" && (
            <motion.div
              key="success"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="py-16 text-center"
            >
              <div className="mx-auto mb-5 flex h-20 w-20 items-center justify-center rounded-full" style={{ background: "var(--green-bg)" }}>
                <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="var(--green)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M20 6L9 17l-5-5" />
                </svg>
              </div>
              <h3 className="text-xl font-bold" style={{ color: "var(--text-primary)" }}>Thank you!</h3>
              <p className="mt-2 text-sm" style={{ color: "var(--text-muted)" }}>
                Your submission has been sent to the admin.
              </p>
              <motion.button
                whileTap={{ scale: 0.97 }}
                onClick={() => router.push("/")}
                className="mt-8 rounded-2xl px-10 py-3.5 text-sm font-bold text-white"
                style={{ background: "var(--accent)" }}
              >
                Back to Home
              </motion.button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </main>
  );
}
