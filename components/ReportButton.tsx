"use client";

import Link from "next/link";
import { motion } from "framer-motion";

export default function ReportButton() {
  return (
    <motion.div whileTap={{ scale: 0.9 }}>
      <Link
        href="/report"
        className="flex h-9 items-center gap-1.5 rounded-xl px-3 text-xs font-bold transition-colors"
        style={{ background: "var(--bg-input)", color: "var(--text-secondary)" }}
      >
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 5v14M5 12h14" />
        </svg>
        Add / Report
      </Link>
    </motion.div>
  );
}
