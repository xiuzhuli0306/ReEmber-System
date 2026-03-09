"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { getSession } from "@/lib/fakeAuth";
import Sidebar from "@/components/Sidebar";
import TopBar from "@/components/TopBar";
import { TopBarMenuProvider } from "@/context/TopBarMenuContext";

export default function MainLayout({ children }) {
  const router = useRouter();

  useEffect(() => {
    if (!getSession()) router.replace("/sign-in");
  }, []);

  return (
    <TopBarMenuProvider>

      <div className="flex min-h-screen bg-gray-50">

        <Sidebar />

        <div className="flex flex-col flex-1 md:ml-64 min-w-0">
          <TopBar />
          <main className="flex-1 px-8 pt-4 pb-24 md:pb-8">
            {children}
          </main>
        </div>
      </div >

    </TopBarMenuProvider>

  );
}