"use client";
import { usePathname } from "next/navigation";
import Image from "next/image";
import icons from "@/constants/icons";


const titles = {
  "/dashboard": "[store name]", // TODO: get from account info
  "/catalog": "Catalog",
  "/video-capturing": " ",
  "/account-settings": "Settings",

};

export default function TopBar({ title }) {
  const pathname = usePathname();
  const displayTitle = title ?? titles[pathname] ?? "App";

  return (
    <header className="h-20 bg-white border-b border-gray-100 px-4 sm:px-8 flex items-center justify-between">

      <div className="hidden md:flex w-full items-center justify-between">
        <h2 className="text-lg font-psemibold text-gray-800">{displayTitle}</h2>
        <div className="flex items-center gap-4">
          <button className="p-2 rounded-full bg-gray-100 cursor-pointer">
            <Image src={icons.bell} alt="Notifications" width={20} height={20} />
          </button>
          <button className="p-2 rounded-full bg-gray-100 cursor-pointer">
            <Image src={icons.dotsMenu} alt="Dots menu" width={20} height={20} />
          </button>
        </div>
      </div>

      <div className="flex md:hidden w-full items-center justify-between">
        <button className="p-2 rounded-full bg-gray-100">
          <Image src={icons.bell} alt="Notifications" width={20} height={20} />
        </button>
        <h2 className="text-lg font-psemibold text-gray-800 text-center flex-1">
          {displayTitle}
        </h2>
        <button className="p-2 rounded-full bg-gray-100">
          <Image src={icons.dotsMenu} alt="Dots menu" width={20} height={20} />
        </button>
      </div>

    </header>
  );
}