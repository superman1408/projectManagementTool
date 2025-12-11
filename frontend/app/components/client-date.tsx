"use client";
import { formatDistanceToNow, format } from "date-fns";


interface ClientDateProps {
  value: string | Date | null | undefined;
  type?: "relative" | "absolute";
}

export function ClientDate({ value, type = "relative" } : ClientDateProps) {
  if (!value) return null;

  const date = new Date(value);

  return (
    <>
      {type === "relative"
        ? formatDistanceToNow(date, { addSuffix: true })
        : format(date, "MMM d, yyyy")}
    </>
  );
}
