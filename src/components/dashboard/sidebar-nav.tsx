"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut } from "next-auth/react";
import { NAV_ITEMS } from "./nav-config";
import { Button } from "@/components/ui/button";

export function SidebarNav() {
  const pathname = usePathname();

  return (
    <div className="sticky top-0 flex h-screen w-56 flex-none flex-col border-r border-[#1C1F2E] bg-[#07080D]">
      <div className="px-5 pb-4 pt-[22px]">
        <div className="font-sans text-base font-extrabold tracking-tight text-white">SEMANTIX</div>
        <div className="mt-[3px] font-mono text-[9.5px] font-medium tracking-[0.14em] text-[#7C3AED]">
          COCKPIT · INTEGRAÇÃO
        </div>
        <div className="mt-0.5 font-mono text-[9px] tracking-[0.06em] text-[#6B7089]">
          ATOS SOUTH AMERICA · D-64/100
        </div>
      </div>

      <div className="flex flex-col overflow-y-auto">
        {NAV_ITEMS.map((item) => {
          const active = pathname === item.href;
          return (
            <Link
              key={item.slug}
              href={item.href}
              className="flex flex-col gap-px py-2 pl-5 pr-5"
              style={{
                background: active ? "rgba(124,58,237,.14)" : "transparent",
                borderLeft: `2px solid ${active ? "#7C3AED" : "transparent"}`,
              }}
            >
              <span
                className="font-sans text-xs"
                style={{ fontWeight: active ? 600 : 400, color: active ? "#fff" : "#9CA3B8" }}
              >
                {item.label}
              </span>
              <span className="font-sans text-[8.5px] text-[#4B5063]">{item.en}</span>
            </Link>
          );
        })}
      </div>

      <div className="mt-auto flex flex-col gap-3 border-t border-[#1C1F2E] px-5 py-3.5">
        <div>
          <div className="font-mono text-[9px] font-medium tracking-[0.1em] text-[#6B7089]">
            AGENTE DE IA
          </div>
          <div className="mt-[3px] font-sans text-[11.5px] font-semibold text-[#C4B5FD]">
            Strategy Partners
          </div>
          <div className="mt-1 flex items-center gap-1.5">
            <span className="h-1.5 w-1.5 rounded-full bg-[#34D399]" />
            <span className="font-sans text-[10px] text-[#6B7089]">Operacional · Deep search ativa</span>
          </div>
        </div>
        <div className="flex gap-2">
          <Link href="/agentes" className="font-sans text-[10.5px] text-muted-foreground hover:text-white">
            Constelação →
          </Link>
        </div>
        <Button variant="outline" size="sm" className="h-7 text-xs" onClick={() => signOut({ callbackUrl: "/login" })}>
          Sair
        </Button>
      </div>
    </div>
  );
}
