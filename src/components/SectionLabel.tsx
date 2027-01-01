interface SectionLabelProps {
  label: string;
  darkText?: boolean;
  rightText?: string;
}

export function SectionLabel({ label, darkText = false, rightText }: SectionLabelProps) {
  return (
    <div className="flex w-full items-center gap-4">
      <div className="flex shrink-0 items-center gap-2.5">
        <span className="h-1 w-1 rounded-full bg-[#84afe5]" />
        <span
          className={`font-space-mono text-[11px] uppercase tracking-[0.2em] ${
            darkText ? 'text-[#07080c]' : 'text-[#f4f4f2]'
          }`}
        >
          {label}
        </span>
      </div>
      <div
        className={`h-[1px] flex-1 ${
          darkText ? 'bg-[#07080c]/15' : 'bg-[#f4f4f2]/15'
        }`}
      />
      {rightText && (
        <span
          className={`font-space-mono shrink-0 text-[11px] uppercase tracking-[0.2em] ${
            darkText ? 'text-[#07080c]/60' : 'text-[#9a9ca3]'
          }`}
        >
          {rightText}
        </span>
      )}
    </div>
  );
}
