export interface Column<T> {
  header: string;
  width?: string; // e.g. "1.1fr"
  render: (row: T) => React.ReactNode;
}

export function SimpleTable<T extends { id: string }>({
  columns,
  rows,
}: {
  columns: Column<T>[];
  rows: T[];
}) {
  const template = columns.map((c) => c.width ?? "1fr").join(" ");
  return (
    <div>
      <div
        className="grid gap-2 border-b border-border pb-2 font-mono text-[9.5px] tracking-wide text-muted-foreground"
        style={{ gridTemplateColumns: template }}
      >
        {columns.map((c) => (
          <span key={c.header}>{c.header}</span>
        ))}
      </div>
      {rows.map((row) => (
        <div
          key={row.id}
          className="grid items-center gap-2 border-b border-[#1C1F2E] py-2.5"
          style={{ gridTemplateColumns: template }}
        >
          {columns.map((c) => (
            <span key={c.header}>{c.render(row)}</span>
          ))}
        </div>
      ))}
    </div>
  );
}
