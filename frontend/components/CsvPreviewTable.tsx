"use client";

import type { RawCsvPreview } from "@/lib/types";

type Props = {
  preview: RawCsvPreview;
  maxPreviewRows?: number;
};

export default function CsvPreviewTable({ preview, maxPreviewRows = 50 }: Props) {
  const shownRows = preview.rows.slice(0, maxPreviewRows);
  const truncated = preview.rows.length > maxPreviewRows;

  return (
    <div className="rounded-xl2 border border-ink-100 bg-white shadow-panel overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-ink-100 bg-ink-950 px-5 py-3.5 text-white">
        <div className="flex items-center gap-2 min-w-0">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="shrink-0 text-ember-400">
            <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z" />
            <path d="M14 2v6h6" />
          </svg>
          <span className="truncate font-mono text-sm">{preview.fileName}</span>
        </div>
        <div className="flex shrink-0 gap-4 text-xs text-ink-300">
          <span>{preview.headers.length} columns detected</span>
          <span>{preview.rows.length} rows</span>
        </div>
      </div>

      <div className="max-h-[420px] overflow-auto scrollbar-thin">
        <table className="w-full border-collapse text-sm">
          <thead className="sticky top-0 z-10">
            <tr>
              <th className="sticky left-0 z-20 border-b border-ink-100 bg-ink-100 px-3 py-2.5 text-left font-display text-xs font-semibold uppercase tracking-wide text-ink-500">
                #
              </th>
              {preview.headers.map((h) => (
                <th
                  key={h}
                  className="whitespace-nowrap border-b border-ink-100 bg-ink-100 px-4 py-2.5 text-left font-display text-xs font-semibold uppercase tracking-wide text-ink-500"
                >
                  {h || <span className="italic text-ink-300">(blank)</span>}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {shownRows.map((row, i) => (
              <tr key={i} className="odd:bg-white even:bg-ink-100/40 hover:bg-ember-50/50">
                <td className="sticky left-0 z-10 border-b border-ink-100 bg-inherit px-3 py-2 font-mono text-xs text-ink-300">
                  {i + 1}
                </td>
                {preview.headers.map((h) => (
                  <td key={h} className="whitespace-nowrap border-b border-ink-100 px-4 py-2 font-mono text-xs text-ink-700">
                    {row[h] || <span className="text-ink-300">—</span>}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {truncated && (
        <div className="border-t border-ink-100 bg-ink-100/50 px-5 py-2.5 text-center text-xs text-ink-500">
          Showing first {maxPreviewRows} of {preview.rows.length} rows — all rows will be imported.
        </div>
      )}
    </div>
  );
}
