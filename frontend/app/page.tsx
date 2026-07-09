"use client";

import { useCallback, useState } from "react";
import Papa from "papaparse";
import { jsPDF } from "jspdf";
import FileUpload from "@/components/FileUpload";
import CsvPreviewTable from "@/components/CsvPreviewTable";
import ResultsTable from "@/components/ResultsTable";
import StatsCards from "@/components/StatsCards";
import SkippedList from "@/components/SkippedList";
import Stepper from "@/components/Stepper";
import { importCsv } from "@/lib/api";
import { CRM_FIELDS, CRM_FIELD_LABELS } from "@/lib/types";
import type { ImportResponse, RawCsvPreview } from "@/lib/types";

type Stage = "upload" | "preview" | "importing" | "result" | "error";

export default function Home() {
  const [stage, setStage] = useState<Stage>("upload");
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<RawCsvPreview | null>(null);
  const [result, setResult] = useState<ImportResponse | null>(null);
  const [uploadPct, setUploadPct] = useState(0);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [showImportOptions, setShowImportOptions] = useState(false);

  const handleFileSelected = useCallback((f: File) => {
    setFile(f);
    setErrorMsg(null);

    // Client-side parse for an instant preview. No AI happens here (Step 2).
    Papa.parse(f, {
      header: true,
      skipEmptyLines: true,
      complete: (res) => {
        const headers = res.meta.fields || [];
        const rows = res.data as Record<string, string>[];
        setPreview({ headers, rows, fileName: f.name, fileSizeBytes: f.size });
        setStage("preview");
      },
      error: (err) => {
        setErrorMsg(`Could not read that CSV: ${err.message}`);
        setStage("error");
      },
    });
  }, []);

  const handleConfirmImport = useCallback(async () => {
    if (!file) return;
    setStage("importing");
    setUploadPct(0);
    setErrorMsg(null);
    try {
      const res = await importCsv(file, setUploadPct);
      setResult(res);
      setStage("result");
    } catch (err: any) {
      setErrorMsg(err.message || "Something went wrong during import.");
      setStage("error");
    }
  }, [file]);

  const handleReset = useCallback(() => {
    setFile(null);
    setPreview(null);
    setResult(null);
    setUploadPct(0);
    setErrorMsg(null);
    setShowImportOptions(false);
    setStage("upload");
  }, []);

  const handleStepClick = useCallback(
    (step: number) => {
      setShowImportOptions(false);
      if (step === 4 && result) {
        setStage("result");
        setShowImportOptions(true);
        return;
      }

      if (step === 1) {
        setStage("upload");
      } else if (step === 2 && preview) {
        setStage("preview");
      } else if (step === 4 && result) {
        setStage("result");
      }
    },
    [preview, result]
  );

  const downloadCsv = useCallback((records: ImportResponse["records"]) => {
    if (!records.length) return;

    const headers = ["#", ...CRM_FIELDS.map((field) => CRM_FIELD_LABELS[field])];
    const rows = records.map((record, index) => [
      String(index + 1),
      ...CRM_FIELDS.map((field) => record[field] || ""),
    ]);
    const csvLines = [headers.join(","), ...rows.map((row) => row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(","))];
    const blob = new Blob([csvLines.join("\n")], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `groweasy-import-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }, []);

  const downloadPdf = useCallback((result: ImportResponse) => {
    try {
      const doc = new jsPDF({ unit: "pt", format: "letter" });
      doc.setFontSize(16);
      doc.text("GrowEasy Import Report", 40, 40);
      doc.setFontSize(10);
      doc.text(`Source columns: ${result.sourceHeaders.length}`, 40, 64);
      doc.text(`Imported rows: ${result.totalImported}`, 40, 78);
      doc.text(`Skipped rows: ${result.totalSkipped}`, 40, 92);
      doc.text(`Generated: ${new Date().toLocaleString()}`, 40, 110);

      const tableTop = 132;
      const rowHeight = 16;
      const maxRows = 18;
      const shown = result.records.slice(0, maxRows);
      const tableHeaders = ["#", ...CRM_FIELDS.map((field) => CRM_FIELD_LABELS[field])];
      let y = tableTop;

      doc.setFontSize(8);
      doc.text(tableHeaders.join(" | "), 40, y);
      y += rowHeight;

      shown.forEach((record, index) => {
        const row = [String(index + 1), ...CRM_FIELDS.map((field) => record[field] || "-")];
        doc.text(row.join(" | "), 40, y);
        y += rowHeight;
        if (y > 740) {
          doc.addPage();
          y = 40;
        }
      });

      if (result.records.length > maxRows) {
        doc.text(`...and ${result.records.length - maxRows} more imported rows`, 40, y + 6);
      }

      doc.save(`groweasy-import-report-${new Date().toISOString().slice(0, 10)}.pdf`);
    } catch (err: any) {
      setErrorMsg(`Could not generate PDF: ${err.message || "unexpected error"}`);
      setStage("error");
    }
  }, []);

  const stepNumber = { upload: 1, preview: 2, importing: 3, result: 4, error: stage === "error" && preview ? 3 : 1 }[stage];

  return (
    <main className="min-h-screen">
      <header className="border-b border-ink-100 bg-white/80 backdrop-blur sticky top-0 z-30">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 py-4 sm:px-8">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-ember-500 font-display text-sm font-bold text-white">
              G
            </div>
            <div>
              <p className="font-display text-sm font-bold leading-none text-ink-900">GrowEasy</p>
              <p className="text-[11px] leading-none text-ink-300 mt-0.5">AI Lead Importer</p>
            </div>
          </div>
          <Stepper current={stepNumber as number} onStepClick={handleStepClick} />
        </div>
      </header>

      <div className="mx-auto max-w-6xl px-5 py-10 sm:px-8 sm:py-14">
        {stage === "upload" && (
          <section className="mx-auto max-w-2xl">
            <div className="mb-8 text-center">
              <h1 className="font-display text-3xl font-bold text-ink-900 sm:text-4xl">
                Any CSV in. Clean leads out.
              </h1>
              <p className="mx-auto mt-3 max-w-md text-sm text-ink-500 sm:text-base">
                Facebook exports, Google Ads exports, Excel sheets, agency reports — upload whatever
                you've got. AI maps it into GrowEasy CRM format automatically.
              </p>
            </div>
            <FileUpload onFileSelected={handleFileSelected} />
          </section>
        )}

        {stage === "preview" && preview && (
          <section className="space-y-6">
            <div className="flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <h2 className="font-display text-2xl font-bold text-ink-900">Preview your data</h2>
                <p className="mt-1 text-sm text-ink-500">
                  This is exactly what's in your file — nothing has been sent anywhere yet.
                </p>
              </div>
              <button
                onClick={handleReset}
                className="w-fit text-sm font-medium text-ink-500 underline underline-offset-2 hover:text-ink-900"
              >
                Choose a different file
              </button>
            </div>

            <CsvPreviewTable preview={preview} />

            <div className="flex flex-col-reverse items-stretch gap-3 sm:flex-row sm:items-center sm:justify-end">
              <button
                onClick={handleReset}
                className="rounded-lg border border-ink-100 px-5 py-2.5 text-sm font-semibold text-ink-500 transition-colors hover:bg-ink-100"
              >
                Cancel
              </button>
              <button
                onClick={handleConfirmImport}
                className="rounded-lg bg-ember-500 px-6 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-ember-600 active:bg-ember-700"
              >
                Confirm &amp; import {preview.rows.length} rows
              </button>
            </div>
          </section>
        )}

        {stage === "importing" && (
          <section className="mx-auto flex max-w-lg flex-col items-center gap-5 py-20 text-center">
            <div className="relative flex h-16 w-16 items-center justify-center">
              <div className="absolute h-16 w-16 animate-spin rounded-full border-4 border-ink-100 border-t-ember-500" />
              <span className="font-display text-xs font-bold text-ember-600">{uploadPct}%</span>
            </div>
            <div>
              <p className="font-display text-lg font-semibold text-ink-900">
                {uploadPct < 100 ? "Uploading your file…" : "AI is mapping your leads…"}
              </p>
              <p className="mt-1 text-sm text-ink-500">
                Rows are being batched and sent to the AI model to map into CRM format. This can take
                a moment for larger files.
              </p>
            </div>
          </section>
        )}

        {stage === "error" && (
          <section className="mx-auto max-w-lg rounded-xl2 border border-red-200 bg-red-50 px-6 py-8 text-center">
            <p className="font-display text-base font-semibold text-red-700">Import failed</p>
            <p className="mt-2 text-sm text-red-600">{errorMsg}</p>
            <button
              onClick={handleReset}
              className="mt-5 rounded-lg bg-red-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-red-700"
            >
              Start over
            </button>
          </section>
        )}

        {stage === "result" && result && (
          <section className="space-y-6">
            <div className="flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <h2 className="font-display text-2xl font-bold text-ink-900">Import complete</h2>
                <p className="mt-1 text-sm text-ink-500">
                  Mapped from {result.sourceHeaders.length} source columns into GrowEasy CRM format.
                </p>
              </div>
              <button
                onClick={handleReset}
                className="w-fit rounded-lg border border-ink-100 px-4 py-2 text-sm font-semibold text-ink-500 hover:bg-ink-100"
              >
                Import another file
              </button>
            </div>

            {showImportOptions ? (
              <div className="rounded-2xl border border-ink-100 bg-white p-4 shadow-sm">
                <p className="text-sm font-semibold text-ink-900">Choose download option for Import</p>
                <div className="mt-3 grid gap-3 sm:grid-cols-2">
                  <button
                    onClick={() => downloadCsv(result.records)}
                    className="rounded-lg border border-ink-100 bg-white px-5 py-2.5 text-sm font-semibold text-ink-900 transition hover:bg-ink-50"
                  >
                    Download results as CSV
                  </button>
                  <button
                    onClick={() => downloadPdf(result)}
                    className="rounded-lg border border-ink-100 bg-ink-950 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-ink-800"
                  >
                    Download report as PDF
                  </button>
                </div>
              </div>
            ) : (
              <div className="rounded-2xl border border-ink-100 bg-ink-50 p-4 text-sm text-ink-700">
                Click the <span className="font-semibold">Import</span> step in the stepper to choose a download option.
              </div>
            )}

            <StatsCards
              totalInputRows={result.totalInputRows}
              totalImported={result.totalImported}
              totalSkipped={result.totalSkipped}
            />

            <ResultsTable records={result.records} />

            <SkippedList skipped={result.skipped} />
          </section>
        )}
      </div>
    </main>
  );
}
