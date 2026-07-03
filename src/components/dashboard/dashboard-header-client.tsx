"use client";

import { usePathname } from "next/navigation";
import { NAV_ITEMS } from "./nav-config";
import { PageHeader } from "./page-header";

export function DashboardHeaderClient({
  dateLabel,
  health,
  attentionCount,
  pendingDecisions,
}: {
  dateLabel: string;
  health: string;
  attentionCount: string;
  pendingDecisions: string;
}) {
  const pathname = usePathname();
  const item = NAV_ITEMS.find((n) => n.href === pathname) ?? NAV_ITEMS[0];
  return (
    <PageHeader
      title={item.title}
      titleEn={item.tEn}
      dateLabel={dateLabel}
      health={health}
      attentionCount={attentionCount}
      pendingDecisions={pendingDecisions}
    />
  );
}
