type Step = { id: number; label: string };

const STEPS: Step[] = [
  { id: 1, label: "Upload" },
  { id: 2, label: "Preview" },
  { id: 3, label: "Confirm" },
  { id: 4, label: "Import" },
];

type StepperProps = {
  current: number;
  onStepClick?: (step: number) => void;
};

export default function Stepper({
  current,
  onStepClick,
}: StepperProps) {
  return (
    <ol className="flex items-center gap-2 sm:gap-3">
      {STEPS.map((step, idx) => {
        const state =
          step.id < current
            ? "done"
            : step.id === current
            ? "active"
            : "upcoming";

        return (
          <li key={step.id} className="flex items-center gap-2 sm:gap-3">
            <button
              type="button"
              onClick={() => onStepClick?.(step.id)}
              className="flex items-center gap-2 cursor-pointer"
            >
              <span
                className={[
                  "flex h-7 w-7 shrink-0 items-center justify-center rounded-full font-display text-xs font-bold transition-colors",
                  state === "done" && "bg-mint-500 text-white",
                  state === "active" && "bg-ember-500 text-white",
                  state === "upcoming" && "bg-ink-100 text-ink-300",
                ]
                  .filter(Boolean)
                  .join(" ")}
              >
                {state === "done" ? (
                  <svg
                    width="13"
                    height="13"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="3"
                  >
                    <path d="M20 6L9 17l-5-5" />
                  </svg>
                ) : (
                  step.id
                )}
              </span>

              <span
                className={[
                  "hidden text-sm font-medium sm:inline",
                  state === "upcoming"
                    ? "text-ink-300"
                    : "text-ink-900",
                ].join(" ")}
              >
                {step.label}
              </span>
            </button>

            {idx < STEPS.length - 1 && (
              <span className="h-px w-4 bg-ink-100 sm:w-8" />
            )}
          </li>
        );
      })}
    </ol>
  );
}