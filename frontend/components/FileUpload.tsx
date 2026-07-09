"use client";

import { useCallback, useRef, useState } from "react";

type Props = {
  onFileSelected: (file: File) => void;
  disabled?: boolean;
};

export default function FileUpload({ onFileSelected, disabled }: Props) {
  const [isDragging, setIsDragging] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const validateAndEmit = useCallback(
    (file: File | undefined) => {
      if (!file) return;
      if (!file.name.toLowerCase().endsWith(".csv")) {
        setError("Only .csv files are supported.");
        return;
      }
      if (file.size > 5 * 1024 * 1024) {
        setError("File is larger than 5MB.");
        return;
      }
      setError(null);
      onFileSelected(file);
    },
    [onFileSelected]
  );

  return (
    <div className="w-full">
      <div
        onDragOver={(e) => {
          e.preventDefault();
          if (!disabled) setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setIsDragging(false);
          if (disabled) return;
          validateAndEmit(e.dataTransfer.files?.[0]);
        }}
        onClick={() => !disabled && inputRef.current?.click()}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if ((e.key === "Enter" || e.key === " ") && !disabled) inputRef.current?.click();
        }}
        aria-disabled={disabled}
        className={[
          "group relative flex flex-col items-center justify-center gap-3 rounded-xl2 border-2 border-dashed px-8 py-14 text-center transition-all duration-200 cursor-pointer",
          disabled ? "opacity-50 cursor-not-allowed" : "hover:border-ember-400 hover:bg-ember-50/40",
          isDragging ? "border-ember-500 bg-ember-50 scale-[1.01]" : "border-ink-100 bg-white",
        ].join(" ")}
      >
        <input
          ref={inputRef}
          type="file"
          accept=".csv,text/csv"
          className="hidden"
          disabled={disabled}
          onChange={(e) => validateAndEmit(e.target.files?.[0])}
        />

        <div
          className={[
            "flex h-14 w-14 items-center justify-center rounded-full transition-colors",
            isDragging ? "bg-ember-500 text-white" : "bg-ink-100 text-ink-500 group-hover:bg-ember-100 group-hover:text-ember-600",
          ].join(" ")}
        >
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M12 16V4M12 4l-4 4M12 4l4 4" />
            <path d="M4 16v2a2 2 0 002 2h12a2 2 0 002-2v-2" />
          </svg>
        </div>

        <div>
          <p className="font-display text-base font-semibold text-ink-900">
            Drop your CSV file here
          </p>
          <p className="mt-1 text-sm text-ink-500">
            or <span className="font-medium text-ember-600 underline underline-offset-2">browse files</span> from your device
          </p>
        </div>

        <p className="text-xs text-ink-300">Any column layout · up to 5MB · .csv only</p>
      </div>

      {error && (
        <p className="mt-3 text-sm text-red-600" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
