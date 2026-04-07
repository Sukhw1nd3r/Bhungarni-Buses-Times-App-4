import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Feedback - Add Bus, Report Issue, Contact",
  description:
    "Submit new bus timings, report incorrect schedules, or contact us about Bhungarni to Hoshiarpur and Phagwara bus routes in Punjab.",
};

export default function ReportLayout({ children }: { children: React.ReactNode }) {
  return children;
}
