type Props = {
  totalInputRows: number;
  totalImported: number;
  totalSkipped: number;
};

export default function StatsCards({ totalInputRows, totalImported, totalSkipped }: Props) {
  const items = [
    { label: "Source Rows", value: totalInputRows, tone: "ink" as const },
    { label: "Imported", value: totalImported, tone: "mint" as const },
    { label: "Skipped", value: totalSkipped, tone: "ember" as const },
  ];

  const toneClasses = {
    ink: "text-ink-900",
    mint: "text-mint-500",
    ember: "text-ember-600",
  };

  return (
    <div className="grid grid-cols-3 gap-3 sm:gap-4">
      {items.map((item) => (
        <div key={item.label} className="rounded-xl2 border border-ink-100 bg-white px-4 py-4 shadow-panel sm:px-6 sm:py-5">
          <p className="text-xs font-medium uppercase tracking-wide text-ink-300">{item.label}</p>
          <p className={`mt-1 font-display text-2xl font-bold sm:text-3xl ${toneClasses[item.tone]}`}>
            {item.value.toLocaleString()}
          </p>
        </div>
      ))}
    </div>
  );
}
