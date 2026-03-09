"use client";

import TopBarSecondary from "@/components/TopBarSecondary";
import Sidebar from "@/components/Sidebar";
import { TopBarMenuProvider } from "@/context/TopBarMenuContext";

export default function ProductLayout({ children }) {
  return (
    <div className="flex">
      <TopBarMenuProvider>

        <div className="hidden md:block">
          <Sidebar />
        </div>

        <div className="flex flex-col flex-1 md:ml-64 min-w-0">
          <TopBarSecondary />
          <main className="flex-1 px-4 md:px-8 pt-4 pb-24 md:pb-8">
            {children}
          </main>
        </div>

      </TopBarMenuProvider>
    </div>
  );
}