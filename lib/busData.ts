export interface BusStop {
  id: number;
  name: string;
  offsetMinutes: number;
}

export interface BusTrip {
  id: number;
  operator: string;
  originDeparture: number; // minutes since midnight
  destinationArrival?: number; // explicit arrival (minutes since midnight) — used when journey times vary per trip
  color: string;
}

export interface AreaConfig {
  id: string;
  name: string;
  stops: BusStop[];
  totalJourney: number; // used for offset-based calculation (Hoshiarpur)
  forwardSchedule: BusTrip[];
  returnSchedule: BusTrip[];
}

export interface BusResult {
  id: number;
  operator: string;
  color: string;
  departureTime: string;
  departureMinutes: number;
  arrivalTime: string;
  arrivalMinutes: number;
  duration: number;
}

/* ── Hoshiarpur Area ──────────────────────────── */

const HOSHIARPUR_STOPS: BusStop[] = [
  { id: 0, name: "Bhungarni", offsetMinutes: 0 },
  { id: 1, name: "Pandori Kad", offsetMinutes: 7 },
  { id: 2, name: "Mukhliana", offsetMinutes: 12 },
  { id: 3, name: "Rajpur", offsetMinutes: 15 },
  { id: 4, name: "Hukran", offsetMinutes: 20 },
  { id: 5, name: "Mona", offsetMinutes: 25 },
  { id: 6, name: "Pandori Bibi", offsetMinutes: 30 },
  { id: 7, name: "Davida Rehana", offsetMinutes: 35 },
  { id: 8, name: "Attowal", offsetMinutes: 50 },
  { id: 9, name: "Hoshiarpur", offsetMinutes: 80 },
];

const HOSHIARPUR_FORWARD: BusTrip[] = [
  { id: 1, operator: "Gaurav", originDeparture: 405, color: "#16a34a" },
  { id: 2, operator: "Saini Bus", originDeparture: 425, color: "#2563eb" },
  { id: 3, operator: "Roadways", originDeparture: 450, color: "#dc2626" },
  { id: 4, operator: "Hera Chahal", originDeparture: 470, color: "#9333ea" },
  { id: 5, operator: "Prashar", originDeparture: 490, color: "#ea580c" },
  { id: 6, operator: "Doaba", originDeparture: 510, color: "#0891b2" },
  { id: 7, operator: "Saini Bus", originDeparture: 580, color: "#2563eb" },
  { id: 8, operator: "Hera Chahal", originDeparture: 615, color: "#9333ea" },
  { id: 9, operator: "Prashar", originDeparture: 640, color: "#ea580c" },
  { id: 10, operator: "Doaba", originDeparture: 665, color: "#0891b2" },
  { id: 11, operator: "Saini Bus", originDeparture: 740, color: "#2563eb" },
  { id: 12, operator: "Hera Chahal", originDeparture: 765, color: "#9333ea" },
  { id: 13, operator: "Prashar", originDeparture: 790, color: "#ea580c" },
  { id: 14, operator: "Doaba", originDeparture: 825, color: "#0891b2" },
  { id: 15, operator: "Saini Bus", originDeparture: 900, color: "#2563eb" },
  { id: 16, operator: "Hera Chahal", originDeparture: 930, color: "#9333ea" },
  { id: 17, operator: "Prashar", originDeparture: 955, color: "#ea580c" },
  { id: 18, operator: "Doaba", originDeparture: 990, color: "#0891b2" },
];

const HOSHIARPUR_RETURN: BusTrip[] = [
  { id: 101, operator: "Saini Bus", originDeparture: 505, color: "#2563eb" },
  { id: 102, operator: "Hera Chahal", originDeparture: 550, color: "#9333ea" },
  { id: 103, operator: "Prashar", originDeparture: 570, color: "#ea580c" },
  { id: 104, operator: "Doaba", originDeparture: 590, color: "#0891b2" },
  { id: 105, operator: "Saini Bus", originDeparture: 660, color: "#2563eb" },
  { id: 106, operator: "Hera Chahal", originDeparture: 690, color: "#9333ea" },
  { id: 107, operator: "Prashar", originDeparture: 715, color: "#ea580c" },
  { id: 108, operator: "Doaba", originDeparture: 750, color: "#0891b2" },
  { id: 109, operator: "Saini Bus", originDeparture: 825, color: "#2563eb" },
  { id: 110, operator: "Hera Chahal", originDeparture: 850, color: "#9333ea" },
  { id: 111, operator: "Prashar", originDeparture: 880, color: "#ea580c" },
  { id: 112, operator: "Doaba", originDeparture: 900, color: "#0891b2" },
  { id: 113, operator: "Roadways", originDeparture: 980, color: "#dc2626" },
  { id: 114, operator: "Saini Bus", originDeparture: 995, color: "#2563eb" },
  { id: 115, operator: "Hera Chahal", originDeparture: 1020, color: "#9333ea" },
  { id: 116, operator: "Prashar", originDeparture: 1065, color: "#ea580c" },
  { id: 117, operator: "Doaba", originDeparture: 1095, color: "#0891b2" },
];

/* ── Phagwara Area ────────────────────────────── */

const PHAGWARA_STOPS: BusStop[] = [
  { id: 0, name: "Bhungarni", offsetMinutes: 0 },
  { id: 1, name: "Baghana", offsetMinutes: 5 },
  { id: 2, name: "Phagwara", offsetMinutes: 0 }, // offset unused — explicit arrival per trip
];

const PHAGWARA_FORWARD: BusTrip[] = [
  // Bhungarni → Phagwara (originDeparture = Bhungarni time, destinationArrival = Phagwara time)
  { id: 201, operator: "PRTC", originDeparture: 435, destinationArrival: 720, color: "#dc2626" },       // 7:15 AM → 12:00 PM
  { id: 202, operator: "Doaba", originDeparture: 465, destinationArrival: 515, color: "#0891b2" },      // 7:45 AM → 8:35 AM
  { id: 203, operator: "Kalgidhar", originDeparture: 480, destinationArrival: 565, color: "#16a34a" },  // 8:00 AM → 9:25 AM
  { id: 204, operator: "KTC", originDeparture: 515, destinationArrival: 600, color: "#9333ea" },        // 8:35 AM → 10:00 AM
  { id: 205, operator: "Doaba", originDeparture: 615, destinationArrival: 760, color: "#0891b2" },      // 10:15 AM → 12:40 PM
  { id: 206, operator: "Kalgidhar", originDeparture: 645, destinationArrival: 793, color: "#16a34a" },  // 10:45 AM → 1:13 PM
  { id: 207, operator: "KTC", originDeparture: 690, destinationArrival: 855, color: "#9333ea" },        // 11:30 AM → 2:15 PM
  { id: 208, operator: "PRTC", originDeparture: 805, destinationArrival: 1050, color: "#dc2626" },      // 1:25 PM → 5:30 PM
  { id: 209, operator: "Doaba", originDeparture: 855, destinationArrival: 910, color: "#0891b2" },      // 2:15 PM → 3:10 PM
  { id: 210, operator: "Kalgidhar", originDeparture: 885, destinationArrival: 965, color: "#16a34a" },  // 2:45 PM → 4:05 PM
  { id: 211, operator: "KTC", originDeparture: 910, destinationArrival: 995, color: "#9333ea" },        // 3:10 PM → 4:35 PM
  { id: 212, operator: "Doaba", originDeparture: 1005, destinationArrival: 1090, color: "#0891b2" },    // 4:45 PM → 6:10 PM
  { id: 213, operator: "Kalgidhar", originDeparture: 1040, destinationArrival: 1125, color: "#16a34a" },// 5:20 PM → 6:45 PM
];

const PHAGWARA_RETURN: BusTrip[] = [
  // Phagwara → Bhungarni (originDeparture = Phagwara time, destinationArrival = Bhungarni time)
  { id: 301, operator: "Kalgidhar", originDeparture: 440, destinationArrival: 545, color: "#16a34a" },  // 7:20 AM → 9:05 AM
  { id: 302, operator: "Kalgidhar", originDeparture: 645, destinationArrival: 745, color: "#16a34a" },  // 10:45 AM → 12:25 PM
  { id: 303, operator: "Kalgidhar", originDeparture: 825, destinationArrival: 935, color: "#16a34a" },  // 1:45 PM → 3:35 PM
  { id: 304, operator: "Kalgidhar", originDeparture: 850, destinationArrival: 935, color: "#16a34a" },  // 2:10 PM → 3:35 PM
];

/* ── Area Configs ─────────────────────────────── */

export const AREAS: AreaConfig[] = [
  {
    id: "hoshiarpur",
    name: "Hoshiarpur",
    stops: HOSHIARPUR_STOPS,
    totalJourney: 80,
    forwardSchedule: HOSHIARPUR_FORWARD,
    returnSchedule: HOSHIARPUR_RETURN,
  },
  {
    id: "phagwara",
    name: "Phagwara",
    stops: PHAGWARA_STOPS,
    totalJourney: 0, // not used — explicit arrival times per trip
    forwardSchedule: PHAGWARA_FORWARD,
    returnSchedule: PHAGWARA_RETURN,
  },
];

/* ── Helpers ──────────────────────────────────── */

function minutesToTimeString(minutes: number): string {
  const hrs24 = Math.floor(minutes / 60) % 24;
  const mins = minutes % 60;
  const ampm = hrs24 >= 12 ? "PM" : "AM";
  const hrs12 = hrs24 % 12 || 12;
  return `${hrs12}:${String(mins).padStart(2, "0")} ${ampm}`;
}

export type Direction = "forward" | "return";

export function getDirection(fromStopId: number, toStopId: number): Direction | null {
  if (fromStopId === toStopId) return null;
  return fromStopId < toStopId ? "forward" : "return";
}

export function getBuses(
  area: AreaConfig,
  fromStopId: number,
  toStopId: number,
): BusResult[] {
  const direction = getDirection(fromStopId, toStopId);
  if (!direction) return [];

  const fromStop = area.stops.find((s) => s.id === fromStopId)!;
  const toStop = area.stops.find((s) => s.id === toStopId)!;
  const schedule = direction === "forward" ? area.forwardSchedule : area.returnSchedule;
  const total = area.totalJourney;

  const lastStopId = area.stops[area.stops.length - 1].id;

  return schedule.map((bus) => {
    let depMin: number;
    let arrMin: number;

    if (bus.destinationArrival != null) {
      // Hybrid mode: offsets for intermediate stops, explicit arrival for endpoints
      if (direction === "forward") {
        depMin = bus.originDeparture + fromStop.offsetMinutes;
        arrMin = toStopId === lastStopId
          ? bus.destinationArrival
          : bus.originDeparture + toStop.offsetMinutes;
      } else {
        // Return: originDeparture = last stop time, destinationArrival = first stop time
        depMin = fromStopId === lastStopId
          ? bus.originDeparture
          : bus.destinationArrival - fromStop.offsetMinutes;
        arrMin = bus.destinationArrival - toStop.offsetMinutes;
      }
    } else if (direction === "forward") {
      depMin = bus.originDeparture + fromStop.offsetMinutes;
      arrMin = bus.originDeparture + toStop.offsetMinutes;
    } else {
      depMin = bus.originDeparture + (total - fromStop.offsetMinutes);
      arrMin = bus.originDeparture + (total - toStop.offsetMinutes);
    }

    return {
      id: bus.id,
      operator: bus.operator,
      color: bus.color,
      departureTime: minutesToTimeString(depMin),
      departureMinutes: depMin,
      arrivalTime: minutesToTimeString(arrMin),
      arrivalMinutes: arrMin,
      duration: arrMin - depMin,
    };
  });
}

export function getMinutesSinceMidnight(): number {
  const now = new Date();
  return now.getHours() * 60 + now.getMinutes();
}

export function formatTimeUntil(departureMinutes: number, currentMinutes: number): string {
  const diff = departureMinutes - currentMinutes;
  if (diff <= 0) return "Departed";
  if (diff < 60) return `${diff} mins`;
  const hours = Math.floor(diff / 60);
  const mins = diff % 60;
  return mins > 0 ? `${hours}h ${mins}m` : `${hours}h`;
}
