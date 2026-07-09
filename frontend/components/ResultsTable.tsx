"use client";

import { CRM_FIELDS, CRM_FIELD_LABELS, type CrmRecord } from "@/lib/types";

type Props = {
  records: CrmRecord[];
  maxRows?: number;
};

const STATUS_STYLES: Record<string, string> = {
  GOOD_LEAD_FOLLOW_UP: "bg-mint-50 text-mint-500 ring-1 ring-inset ring-mint-400/30",
  DID_NOT_CONNECT: "bg-ink-100 text-ink-500 ring-1 ring-inset ring-ink-300/40",
  BAD_LEAD: "bg-red-50 text-red-600 ring-1 ring-inset ring-red-300/40",
  SALE_DONE: "bg-ember-50 text-ember-600 ring-1 ring-inset ring-ember-400/30",
};

function StatusBadge({ status }: { status: string }) {
  if (!status) return <span className="text-xs text-ink-300">—</span>;
  const cls = STATUS_STYLES[status] || "bg-ink-100 text-ink-500";
  return (
    <span className={`inline-flex whitespace-nowrap rounded-full px-2.5 py-1 text-[11px] font-semibold ${cls}`}>
      {status.replaceAll("_", " ")}
    </span>
  );
}

export default function ResultsTable({ records, maxRows = 100 }: Props) {
  const shown = records.slice(0, maxRows);
  const truncated = records.length > maxRows;

  if (records.length === 0) {
    return (
      <div className="rounded-xl2 border border-dashed border-ink-100 bg-white px-6 py-14 text-center">
        <p className="font-display text-sm font-semibold text-ink-500">No records were imported.</p>
        <p className="mt-1 text-xs text-ink-300">Every row was skipped — check the skipped list below.</p>
      </div>
    );
  }

  return (
    <div className="rounded-xl2 border border-ink-100 bg-white shadow-panel overflow-hidden">
      <div className="max-h-[520px] overflow-auto scrollbar-thin">
        <table className="w-full border-collapse text-sm">
          <thead className="sticky top-0 z-10">
            <tr>
              <th className="sticky left-0 z-20 border-b border-ink-100 bg-ink-100 px-3 py-2.5 text-left font-display text-xs font-semibold uppercase tracking-wide text-ink-500">
                #
              </th>
              {CRM_FIELDS.map((f) => (
                <th
                  key={f}
                  className="whitespace-nowrap border-b border-ink-100 bg-ink-100 px-4 py-2.5 text-left font-display text-xs font-semibold uppercase tracking-wide text-ink-500"
                >
                  {CRM_FIELD_LABELS[f]}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {shown.map((rec, i) => (
              <tr key={i} className="odd:bg-white even:bg-ink-100/40 hover:bg-ember-50/50">
                <td className="sticky left-0 z-10 border-b border-ink-100 bg-inherit px-3 py-2 font-mono text-xs text-ink-300">
                  {i + 1}
                </td>
                {CRM_FIELDS.map((f) => (
                  <td key={f} className="whitespace-nowrap border-b border-ink-100 px-4 py-2 font-mono text-xs text-ink-700">
                    {f === "crm_status" ? (
                      <StatusBadge status={rec[f]} />
                    ) : rec[f] ? (
                      rec[f]
                    ) : (
                      <span className="text-ink-300">—</span>
                    )}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {truncated && (
        <div className="border-t border-ink-100 bg-ink-100/50 px-5 py-2.5 text-center text-xs text-ink-500">
          Showing first {maxRows} of {records.length} imported records.
        </div>
      )}
    </div>
  );
}
