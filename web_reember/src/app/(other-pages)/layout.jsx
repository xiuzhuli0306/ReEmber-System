"use client";

import { useRouter } from "next/navigation";


export default function OthersLayout({ children }) {
  const router = useRouter();

  return (
    <div className="flex min-h-screen bg-gray-50">
      <div className="flex flex-col flex-1 min-w-0">
        <main className="flex-1 px-4 pt-4 pb-24 md:pb-8">
          {children}
        </main>
      </div>
    </div>
  );
}