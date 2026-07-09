"use client";

import type { SkippedRow } from "@/lib/types";

type Props = {
  skipped: SkippedRow[];
};

export default function SkippedList({ skipped }: Props) {
  if (skipped.length === 0) return null;

  return (
    <details className="rounded-xl2 border border-ink-100 bg-white shadow-panel overflow-hidden group">
      <summary className="flex cursor-pointer list-none items-center justify-between px-5 py-3.5 select-none">
        <span className="font-display text-sm font-semibold text-ink-900">
          Skipped rows{" "}
          <span className="ml-1 rounded-full bg-red-50 px-2 py-0.5 text-xs font-semibold text-red-600">
            {skipped.length}
          </span>
        </span>
        <svg
          width="16"
          height="16"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          className="text-ink-300 transition-transform group-open:rotate-180"
        >
          <path d="M6 9l6 6 6-6" />
        </svg>
      </summary>
      <div className="max-h-64 overflow-auto scrollbar-thin border-t border-ink-100">
        <table className="w-full border-collapse text-sm">
          <thead className="sticky top-0">
            <tr>
              <th className="border-b border-ink-100 bg-ink-100 px-4 py-2 text-left font-display text-xs font-semibold uppercase tracking-wide text-ink-500">
                Row
              </th>
              <th className="border-b border-ink-100 bg-ink-100 px-4 py-2 text-left font-display text-xs font-semibold uppercase tracking-wide text-ink-500">
                Reason
              </th>
            </tr>
          </thead>
          <tbody>
            {skipped.map((s, i) => (
              <tr key={i} className="odd:bg-white even:bg-ink-100/40">
                <td className="whitespace-nowrap border-b border-ink-100 px-4 py-2 font-mono text-xs text-ink-500">
                  #{s.row_index + 1}
                </td>
                <td className="border-b border-ink-100 px-4 py-2 text-xs text-ink-700">{s.reason}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </details>
  );
}
