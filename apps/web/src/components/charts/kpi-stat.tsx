"use client";

import { motion } from "motion/react";
import { cn } from "@/lib/utils";

export function KpiStat({
  label,
  value,
  hint,
  tone = "default",
  delay = 0,
  className,
}: {
  label: string;
  value: string;
  hint?: string;
  tone?: "default" | "brand" | "success" | "warning" | "danger";
  delay?: number;
  className?: string;
}) {
  const toneBorder = {
    default: "border-border/70",
    brand: "border-brand/30",
    success: "border-success/35",
    warning: "border-warning/40",
    danger: "border-destructive/35",
  }[tone];

  const toneValue = {
    default: "text-foreground",
    brand: "text-brand",
    success: "text-success-foreground",
    warning: "text-warning-foreground",
    danger: "text-destructive",
  }[tone];

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, delay, ease: [0.22, 1, 0.36, 1] }}
      className={cn(
        "relative overflow-hidden rounded-2xl border bg-card/80 p-5 backdrop-blur-sm",
        toneBorder,
        className,
      )}
    >
      <div className="pointer-events-none absolute -right-6 -top-6 h-24 w-24 rounded-full bg-brand/5 blur-2xl" />
      <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-muted-foreground">
        {label}
      </p>
      <p className={cn("mt-2 font-display text-3xl font-semibold tracking-tight", toneValue)}>
        {value}
      </p>
      {hint ? (
        <p className="mt-2 text-xs leading-relaxed text-muted-foreground">{hint}</p>
      ) : null}
    </motion.div>
  );
}
