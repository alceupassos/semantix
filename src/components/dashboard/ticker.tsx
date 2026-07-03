interface TickerItem {
  text: string;
  color?: string;
}

export function Ticker({ items }: { items: TickerItem[] }) {
  const renderItems = (keyPrefix: string) =>
    items.map((item, i) => (
      <span key={`${keyPrefix}-${i}`} className="font-mono text-[11px] font-medium text-[#9CA3B8]" style={{ paddingLeft: i === 0 ? 28 : 0 }}>
        {item.color ? <span style={{ color: item.color }}>{item.text}</span> : item.text}
        {i < items.length - 1 && <span>&nbsp;·&nbsp;</span>}
      </span>
    ));

  return (
    <div className="flex h-[34px] flex-none items-center overflow-hidden whitespace-nowrap border-b border-[#1C1F2E] bg-[#07080D]">
      <div className="z-10 flex h-[34px] flex-none items-center bg-[#7C3AED] px-3 font-mono text-[10px] font-semibold tracking-[0.08em] text-white">
        LIVE
      </div>
      <div className="inline-flex animate-[tick_50s_linear_infinite] gap-0">
        {renderItems("a")}
        {renderItems("b")}
      </div>
    </div>
  );
}
