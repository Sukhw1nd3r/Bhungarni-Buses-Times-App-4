"use client";

import { useState, useEffect, useMemo, useCallback, useRef } from "react";
import { motion, AnimatePresence, useMotionValue, useTransform } from "framer-motion";
import {
  AREAS,
  getBuses,
  getDirection,
  getMinutesSinceMidnight,
  formatTimeUntil,
  type AreaConfig,
  type BusStop,
  type BusResult,
} from "@/lib/busData";

/* ── Icons ────────────────────────────────────── */

function SwapIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M7 16V4m0 0L3 8m4-4l4 4M17 8v12m0 0l4-4m-4 4l-4-4" />
    </svg>
  );
}

function CheckIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--accent)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M20 6L9 17l-5-5" />
    </svg>
  );
}

/* ── Bottom Sheet Dropdown ────────────────────── */

function StopPicker({
  isOpen,
  onClose,
  value,
  onChange,
  label,
  color,
  stops,
}: {
  isOpen: boolean;
  onClose: () => void;
  value: number;
  onChange: (v: number) => void;
  label: string;
  color: string;
  stops: BusStop[];
}) {
  const sheetRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => { document.body.style.overflow = ""; };
  }, [isOpen]);

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-[100]"
            style={{ background: "var(--bg-overlay)" }}
            onClick={onClose}
          />
          <motion.div
            ref={sheetRef}
            initial={{ y: "100%" }}
            animate={{ y: 0 }}
            exit={{ y: "100%" }}
            transition={{ type: "spring", stiffness: 400, damping: 35 }}
            className="fixed inset-x-0 bottom-0 z-[101] mx-auto max-w-lg"
          >
            <div
              className="rounded-t-3xl px-4 pb-[max(env(safe-area-inset-bottom),1rem)] pt-3"
              style={{ background: "var(--bg-elevated)", boxShadow: "0 -8px 30px rgba(0,0,0,0.12)" }}
            >
              <div className="mx-auto mb-4 h-1 w-10 rounded-full" style={{ background: "var(--border)" }} />
              <div className="mb-3 flex items-center gap-2.5 px-1">
                <div className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: color }} />
                <span className="text-base font-bold" style={{ color: "var(--text-primary)" }}>
                  Select {label} Stop
                </span>
              </div>
              <div className="stop-list max-h-[55dvh] overflow-y-auto pb-2">
                {stops.map((stop, i) => {
                  const isSelected = stop.id === value;
                  return (
                    <motion.button
                      key={stop.id}
                      initial={{ opacity: 0, x: -12 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: i * 0.025, duration: 0.2 }}
                      onClick={() => { onChange(stop.id); onClose(); }}
                      className="flex w-full items-center gap-3 rounded-2xl px-4 py-3.5 text-left transition-colors active:scale-[0.98]"
                      style={{ background: isSelected ? "var(--accent-light)" : "transparent" }}
                    >
                      <div
                        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl text-xs font-bold"
                        style={{
                          background: isSelected ? color + "18" : "var(--bg-input)",
                          color: isSelected ? color : "var(--text-muted)",
                        }}
                      >
                        {i + 1}
                      </div>
                      <span
                        className="flex-1 text-[15px] font-semibold"
                        style={{ color: isSelected ? "var(--text-primary)" : "var(--text-secondary)" }}
                      >
                        {stop.name}
                      </span>
                      {isSelected && <CheckIcon />}
                    </motion.button>
                  );
                })}
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}

/* ── Stop Selector Button ─────────────────────── */

function StopButton({
  label,
  stopName,
  color,
  onClick,
}: {
  label: string;
  stopName: string;
  color: string;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className="flex flex-1 items-center gap-3 rounded-2xl px-4 py-3.5 text-left transition-all active:scale-[0.97]"
      style={{ background: "var(--bg-input)", border: "1px solid var(--border)" }}
    >
      <div className="flex flex-col gap-0.5">
        <span className="text-[10px] font-bold uppercase tracking-widest" style={{ color: "var(--text-muted)" }}>
          {label}
        </span>
        <div className="flex items-center gap-2">
          <div className="h-2 w-2 shrink-0 rounded-full animate-pulse-dot" style={{ backgroundColor: color }} />
          <span className="text-[15px] font-bold" style={{ color: "var(--text-primary)" }}>
            {stopName}
          </span>
        </div>
      </div>
      <svg className="ml-auto shrink-0" width="10" height="10" viewBox="0 0 10 10" fill="var(--text-muted)">
        <path d="M2 3.5l3 3 3-3" />
      </svg>
    </button>
  );
}

/* ── Area Selector ────────────────────────────── */

function AreaSelector({
  areas,
  activeId,
  onChange,
}: {
  areas: AreaConfig[];
  activeId: string;
  onChange: (id: string) => void;
}) {
  return (
    <div
      className="mb-4 flex gap-1.5 rounded-2xl p-1.5"
      style={{ background: "var(--bg-input)", border: "1px solid var(--border)" }}
    >
      {areas.map((area) => {
        const isActive = area.id === activeId;
        return (
          <motion.button
            key={area.id}
            whileTap={{ scale: 0.97 }}
            onClick={() => onChange(area.id)}
            className="relative flex-1 rounded-xl px-4 py-2.5 text-center text-sm font-bold transition-colors"
            style={{ color: isActive ? "var(--text-primary)" : "var(--text-muted)" }}
          >
            {isActive && (
              <motion.div
                layoutId="area-pill"
                className="absolute inset-0 rounded-xl"
                style={{
                  background: "var(--bg-card)",
                  boxShadow: "var(--shadow-sm)",
                  border: "1px solid var(--border)",
                }}
                transition={{ type: "spring", stiffness: 400, damping: 30 }}
              />
            )}
            <span className="relative z-10">{area.name}</span>
          </motion.button>
        );
      })}
    </div>
  );
}

/* ── Bus Card ─────────────────────────────────── */

function BusCard({
  bus,
  currentMinutes,
  isNext,
  index,
}: {
  bus: BusResult;
  currentMinutes: number;
  isNext: boolean;
  index: number;
}) {
  const minutesSinceDeparture = currentMinutes - bus.departureMinutes;
  const isDeparted = minutesSinceDeparture > 10;
  const isAlmostThere = minutesSinceDeparture > 0 && minutesSinceDeparture <= 10;
  const timeUntil = formatTimeUntil(bus.departureMinutes, currentMinutes);

  const x = useMotionValue(0);
  const opacity = useTransform(x, [-120, 0, 120], [0.6, 1, 0.6]);
  const scale = useTransform(x, [-120, 0, 120], [0.97, 1, 0.97]);

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, x: -50, transition: { duration: 0.15 } }}
      transition={{ type: "spring", stiffness: 420, damping: 30, delay: index * 0.04 }}
    >
      <motion.div
        drag="x"
        dragConstraints={{ left: 0, right: 0 }}
        dragElastic={0.12}
        whileTap={{ scale: 0.98 }}
        className={`relative overflow-hidden rounded-2xl p-4${isNext ? " next-bus-glow" : ""}`}
        style={{
          x,
          opacity: isDeparted && !isNext && !isAlmostThere ? 0.45 : opacity,
          scale,
          background: isNext ? "var(--amber-bg)" : isAlmostThere ? "var(--green-bg)" : "var(--bg-card)",
          border: `1px solid ${isNext ? "var(--amber)" : isAlmostThere ? "var(--green)" : "var(--border)"}`,
          boxShadow: isNext ? undefined : "var(--shadow-sm)",
        }}
      >
        {isNext && (
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            className="absolute right-3 top-3"
          >
            <span
              className="rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider"
              style={{ background: "var(--amber)", color: "#fff" }}
            >
              Next
            </span>
          </motion.div>
        )}

        <div className="flex items-center gap-2.5">
          <div
            className="flex h-9 w-9 items-center justify-center rounded-xl"
            style={{ backgroundColor: bus.color + "15" }}
          >
            <div className="h-3 w-3 rounded-full" style={{ backgroundColor: bus.color }} />
          </div>
          <div>
            <span className="text-sm font-bold" style={{ color: "var(--text-primary)" }}>{bus.operator}</span>
            <span className="ml-2 text-xs font-medium" style={{ color: "var(--text-muted)" }}>{bus.duration} min ride</span>
          </div>
        </div>

        <div className="mt-3 flex items-end justify-between">
          <div className="flex items-center gap-3">
            <div>
              <div className="text-[10px] font-semibold uppercase" style={{ color: "var(--text-muted)" }}>Departs</div>
              <div className="text-xl font-extrabold tracking-tight" style={{ color: "var(--text-primary)" }}>{bus.departureTime}</div>
            </div>
            <div className="flex items-center gap-1 self-end pb-1.5">
              <div className="h-px w-3" style={{ background: "var(--border)" }} />
              <svg width="8" height="8" viewBox="0 0 8 8" fill="var(--text-muted)"><path d="M1 4h5M4.5 2.5L6 4l-1.5 1.5" /></svg>
              <div className="h-px w-3" style={{ background: "var(--border)" }} />
            </div>
            <div>
              <div className="text-[10px] font-semibold uppercase" style={{ color: "var(--text-muted)" }}>Est. Arrival</div>
              <div className="text-xl font-extrabold tracking-tight" style={{ color: "var(--text-primary)" }}>{bus.arrivalTime}</div>
            </div>
          </div>
          <div className="pb-0.5 text-right">
            {isAlmostThere ? (
              <span className="text-xs font-bold" style={{ color: "var(--green)" }}>Almost there</span>
            ) : isDeparted ? (
              <span className="text-xs font-semibold" style={{ color: "var(--text-muted)" }}>Gone</span>
            ) : (
              <div className="text-lg font-extrabold" style={{ color: isNext ? "var(--amber)" : "var(--text-secondary)" }}>
                {timeUntil}
              </div>
            )}
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}

/* ── Main ─────────────────────────────────────── */

function loadSaved() {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem("busPrefs");
    if (!raw) return null;
    return JSON.parse(raw) as { areaId: string; fromStop: number; toStop: number };
  } catch { return null; }
}

function savePrefs(areaId: string, fromStop: number, toStop: number) {
  try { localStorage.setItem("busPrefs", JSON.stringify({ areaId, fromStop, toStop })); } catch {}
}

export default function BusSchedule() {
  const [areaId, setAreaId] = useState(() => {
    const saved = loadSaved();
    return saved?.areaId ?? AREAS[0].id;
  });
  const [fromStop, setFromStop] = useState(() => {
    const saved = loadSaved();
    return saved?.fromStop ?? 0;
  });
  const [toStop, setToStop] = useState(() => {
    const saved = loadSaved();
    if (saved) return saved.toStop;
    const area = AREAS[0];
    return area.stops[area.stops.length - 1].id;
  });
  const [realMinutes, setRealMinutes] = useState(getMinutesSinceMidnight());
  const [customTime, setCustomTime] = useState<number | null>(null);
  const [showAll, setShowAll] = useState(false);
  const [animationKey, setAnimationKey] = useState(0);
  const [pickerOpen, setPickerOpen] = useState<"from" | "to" | null>(null);

  const currentMinutes = customTime ?? realMinutes;
  const isCustomTime = customTime !== null;

  const area = AREAS.find((a) => a.id === areaId)!;

  // Persist selections
  useEffect(() => {
    savePrefs(areaId, fromStop, toStop);
  }, [areaId, fromStop, toStop]);

  const handleAreaChange = useCallback((id: string) => {
    const newArea = AREAS.find((a) => a.id === id)!;
    setAreaId(id);
    setFromStop(newArea.stops[0].id);
    setToStop(newArea.stops[newArea.stops.length - 1].id);
    setShowAll(false);
    setAnimationKey((k) => k + 1);
  }, []);

  useEffect(() => {
    const interval = setInterval(() => {
      setRealMinutes(getMinutesSinceMidnight());
    }, 30000);
    return () => clearInterval(interval);
  }, []);

  const handleTimeChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const [h, m] = e.target.value.split(":").map(Number);
    setCustomTime(h * 60 + m);
    setShowAll(false);
    setAnimationKey((k) => k + 1);
  }, []);

  const resetToNow = useCallback(() => {
    setCustomTime(null);
    setRealMinutes(getMinutesSinceMidnight());
    setShowAll(false);
    setAnimationKey((k) => k + 1);
  }, []);

  const direction = getDirection(fromStop, toStop);
  const isValidRoute = direction !== null;

  const buses = useMemo(() => {
    if (!isValidRoute) return [];
    return getBuses(area, fromStop, toStop);
  }, [area, fromStop, toStop, isValidRoute]);

  const nextBusId = useMemo(() => {
    const next = buses.find((b) => b.departureMinutes > currentMinutes);
    return next?.id ?? null;
  }, [buses, currentMinutes]);

  const activeBuses = buses.filter((b) => b.departureMinutes > currentMinutes || (currentMinutes - b.departureMinutes) <= 10);
  const upcomingBuses = buses.filter((b) => b.departureMinutes > currentMinutes);
  const departedBuses = buses.filter((b) => b.departureMinutes <= currentMinutes && (currentMinutes - b.departureMinutes) > 10);
  const displayBuses = showAll ? buses : activeBuses.length > 0 ? activeBuses : buses;

  const handleSwap = useCallback(() => {
    setFromStop(toStop);
    setToStop(fromStop);
    setAnimationKey((k) => k + 1);
  }, [fromStop, toStop]);

  const fromStopData = area.stops.find((s) => s.id === fromStop);
  const toStopData = area.stops.find((s) => s.id === toStop);

  return (
    <div className="mx-auto w-full max-w-md">
      {/* Area Selector */}
      <AreaSelector areas={AREAS} activeId={areaId} onChange={handleAreaChange} />

      {/* Route Selector */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ type: "spring", stiffness: 350, damping: 28 }}
        className="rounded-3xl p-4"
        style={{ background: "var(--bg-card)", border: "1px solid var(--border)", boxShadow: "var(--shadow-md)" }}
      >
        <div className="flex items-center gap-2">
          <StopButton
            label="From"
            stopName={fromStopData?.name ?? "Select"}
            color="var(--green)"
            onClick={() => setPickerOpen("from")}
          />
          <motion.button
            whileTap={{ scale: 0.85, rotate: 180 }}
            transition={{ type: "spring", stiffness: 500, damping: 15 }}
            onClick={handleSwap}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl transition-colors active:opacity-70"
            style={{ background: "var(--bg-input)", color: "var(--text-muted)" }}
            aria-label="Swap stops"
          >
            <SwapIcon />
          </motion.button>
          <StopButton
            label="To"
            stopName={toStopData?.name ?? "Select"}
            color="var(--red)"
            onClick={() => setPickerOpen("to")}
          />
        </div>

        {isValidRoute && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mt-3 flex gap-2">
            {[
              { val: `${buses.length}`, sub: "buses" },
              { val: `${upcomingBuses.length}`, sub: "upcoming", accent: true },
            ].map((item) => (
              <div key={item.sub} className="flex-1 rounded-xl px-3 py-2 text-center" style={{ background: "var(--bg-input)" }}>
                <div className="text-xs font-bold" style={{ color: item.accent ? "var(--amber)" : "var(--text-primary)" }}>{item.val}</div>
                <div className="text-[10px] font-medium" style={{ color: "var(--text-muted)" }}>{item.sub}</div>
              </div>
            ))}
          </motion.div>
        )}

        {!isValidRoute && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="mt-3 rounded-xl px-4 py-3 text-center text-xs font-semibold"
            style={{ background: "var(--amber-bg)", color: "var(--amber)" }}
          >
            Select different stops
          </motion.div>
        )}

        <p className="mt-3 text-center text-[11px] font-medium" style={{ color: "var(--text-muted)" }}>
          Timings are approximate and may vary
        </p>
      </motion.div>

      {/* Time Picker */}
      {isValidRoute && (
        <div
          className="mt-4 flex items-center gap-2 rounded-2xl px-4 py-3"
          style={{ background: "var(--bg-card)", border: "1px solid var(--border)" }}
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke={isCustomTime ? "var(--accent)" : "var(--text-muted)"} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="12" cy="12" r="10" />
            <path d="M12 6v6l4 2" />
          </svg>
          <span className="text-xs font-semibold" style={{ color: "var(--text-muted)" }}>
            {isCustomTime ? "Viewing" : "Now"}
          </span>
          <input
            type="time"
            value={`${String(Math.floor(currentMinutes / 60)).padStart(2, "0")}:${String(currentMinutes % 60).padStart(2, "0")}`}
            onChange={handleTimeChange}
            className="time-input flex-1 rounded-xl border-0 bg-transparent px-2 py-1 text-sm font-bold outline-none"
            style={{ color: "var(--text-primary)" }}
          />
          {isCustomTime && (
            <motion.button
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              whileTap={{ scale: 0.9 }}
              onClick={resetToNow}
              className="rounded-lg px-2.5 py-1 text-[11px] font-bold"
              style={{ background: "var(--accent-light)", color: "var(--accent)" }}
            >
              Reset
            </motion.button>
          )}
        </div>
      )}

      {/* Results */}
      {isValidRoute && (
        <div className="mt-4">
          <div className="mb-3 flex items-center justify-between px-1">
            <h3 className="text-xs font-bold uppercase tracking-widest" style={{ color: "var(--text-muted)" }}>
              {showAll ? "All Buses" : upcomingBuses.length > 0 ? "Upcoming" : "Today's Buses"}
            </h3>
            {departedBuses.length > 0 && upcomingBuses.length > 0 && (
              <motion.button
                whileTap={{ scale: 0.95 }}
                onClick={() => setShowAll(!showAll)}
                className="rounded-full px-3 py-1 text-[11px] font-semibold transition-colors"
                style={{ background: "var(--bg-input)", color: "var(--text-secondary)", border: "1px solid var(--border)" }}
              >
                {showAll ? "Upcoming" : `All ${buses.length}`}
              </motion.button>
            )}
          </div>

          <div className="flex flex-col gap-2.5" key={animationKey}>
            <AnimatePresence mode="popLayout">
              {displayBuses.length === 0 ? (
                <motion.div
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="rounded-2xl px-6 py-10 text-center"
                  style={{ background: "var(--bg-card)", border: "1px solid var(--border)" }}
                >
                  <p className="text-base font-bold" style={{ color: "var(--text-primary)" }}>No more buses today</p>
                  <p className="mt-1 text-sm font-medium" style={{ color: "var(--text-muted)" }}>
                    First bus at {buses[0]?.departureTime ?? "—"}
                  </p>
                </motion.div>
              ) : (
                displayBuses.map((bus, i) => (
                  <BusCard key={bus.id} bus={bus} currentMinutes={currentMinutes} isNext={bus.id === nextBusId} index={i} />
                ))
              )}
            </AnimatePresence>
          </div>
        </div>
      )}

      {/* Pickers */}
      <StopPicker
        isOpen={pickerOpen === "from"}
        onClose={() => setPickerOpen(null)}
        value={fromStop}
        onChange={(v) => { setFromStop(v); setAnimationKey((k) => k + 1); }}
        label="Departure"
        color="var(--green)"
        stops={area.stops}
      />
      <StopPicker
        isOpen={pickerOpen === "to"}
        onClose={() => setPickerOpen(null)}
        value={toStop}
        onChange={(v) => { setToStop(v); setAnimationKey((k) => k + 1); }}
        label="Arrival"
        color="var(--red)"
        stops={area.stops}
      />
    </div>
  );
}
