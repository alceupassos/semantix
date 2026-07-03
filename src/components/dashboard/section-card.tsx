export function SectionCard({
  title,
  subtitle,
  children,
  className,
}: {
  title: string;
  subtitle?: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={`rounded-xl border border-border bg-[#12141F] p-4 ${className ?? ""}`}>
      <div className="flex items-baseline justify-between gap-2">
        <div className="font-sans text-[13px] font-semibold text-white">{title}</div>
        {subtitle && <div className="font-mono text-[10px] text-muted-foreground">{subtitle}</div>}
      </div>
      <div className="mt-1.5">{children}</div>
    </div>
  );
}
