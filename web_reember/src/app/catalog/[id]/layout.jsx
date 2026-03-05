"use client";

import TopBarSecondary from "@/components/TopBarSecondary";
import { TopBarMenuProvider } from "@/context/TopBarMenuContext";

export default function ProductLayout({ children }) {
  return (
    <TopBarMenuProvider>
      <div className="flex flex-col flex-1 min-h-screen bg-white">
        <TopBarSecondary />
        <main className="flex-1 px-8 pt-4 pb-24 md:pb-8">{children}</main>
      </div>
    </TopBarMenuProvider>
  );
}