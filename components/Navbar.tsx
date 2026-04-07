"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import ThemeToggle from "./ThemeToggle";

export default function Navbar() {
  return (
    <div className="sticky top-0 z-50 px-4 pt-3">
      <nav
        className="flex items-center justify-between rounded-2xl px-4 py-2.5 backdrop-blur-xl"
        style={{
          background: "color-mix(in srgb, var(--bg-card) 70%, transparent)",
          border: "1px solid var(--border)",
          boxShadow: "var(--shadow-md)",
        }}
      >
        {/* Brand */}
        <Link href="/" className="flex flex-col">
          <span className="text-[15px] font-extrabold leading-tight tracking-tight" style={{ color: "var(--text-primary)" }}>
            Bhungarni Transit
          </span>
          <span className="mt-0.5 text-[9px] font-semibold leading-tight" style={{ color: "#d4a017" }}>
            by Sukhwinder Singh &middot; sukhix07
          </span>
        </Link>

        {/* Actions */}
        <div className="flex items-center gap-2">
          <motion.div whileTap={{ scale: 0.92 }}>
            <Link
              href="/report"
              className="flex h-8 items-center gap-1.5 rounded-full px-3.5 text-[11px] font-bold"
              style={{
                background: "var(--accent)",
                color: "#fff",
                boxShadow: "0 2px 8px rgba(79, 70, 229, 0.3)",
              }}
            >
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="10" />
                <path d="M9.09 9a3 3 0 015.83 1c0 2-3 3-3 3M12 17h.01" />
              </svg>
              Feedback
            </Link>
          </motion.div>
          <ThemeToggle />
        </div>
      </nav>
    </div>
  );
}
