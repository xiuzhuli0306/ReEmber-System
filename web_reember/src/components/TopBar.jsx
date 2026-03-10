"use client";
import { useState, useRef, useEffect } from "react";
import { usePathname } from "next/navigation";
import Image from "next/image";
import icons from "@/constants/icons";
import { useTopBarMenu } from "@/context/TopBarMenuContext";

const titles = {
  "/dashboard": "[store name]",
  "/catalog": "Catalog",
  "/catalog/[id]": "Item Details",
  "/video-capturing": " ",
  "/account-settings": "Settings",
  "/catalog/new": "Create New Product",
};


function DotsButton({ menuItems, open, setOpen, refEl }) {
  return (
    <div className="relative" ref={refEl}>
      <button
        onClick={() => setOpen((v) => !v)}
        className="p-2 rounded-full bg-gray-100 cursor-pointer"
      >
        <Image src={icons.dotsMenu} alt="Dots menu" width={20} height={20} />
      </button>

      {open && menuItems.length > 0 && (
        <div className="absolute right-0 top-11 z-50 bg-white rounded-2xl shadow-lg border border-gray-100 py-1 min-w-[180px]">
          {menuItems.map((item, i) => (
            <button
              key={i}
              onClick={() => {
                item.onPress?.();
                setOpen(false);
              }}
              className={`w-full flex items-center gap-3 text-left px-4 py-2.5 text-sm font-isecondary transition hover:bg-gray-50
              ${item.danger ? "text-red-500" : "text-secondbrown"}`}
            >
              {item.icon && (
                <Image src={item.icon} alt="" width={18} height={18} />
              )}
              <span>{item.label}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

export default function TopBar() {
  const pathname = usePathname();
  let displayTitle = " ";
  if (pathname === "/dashboard") displayTitle = titles["/dashboard"];
  else if (pathname === "/catalog") displayTitle = titles["/catalog"];
  else if (pathname.startsWith("/catalog/")) displayTitle = titles["/catalog/[id]"];
  else if (pathname === "/video-capturing") displayTitle = titles["/video-capturing"];
  else if (pathname === "/account-settings") displayTitle = titles["/account-settings"];
  else if (pathname === "/catalog/new") displayTitle = titles["/catalog/newt"];

  const { menuItems } = useTopBarMenu();
  const [open, setOpen] = useState(false);
  const refDesktop = useRef(null);
  const refMobile = useRef(null);

  useEffect(() => {
    function handleClick(e) {
      if (
        (refDesktop.current && refDesktop.current.contains(e.target)) ||
        (refMobile.current && refMobile.current.contains(e.target))
      ) {
        return; 
      }
      setOpen(false); 
    }

    document.addEventListener("click", handleClick);
    return () => document.removeEventListener("click", handleClick);
  }, []);

  return (
    <header className="h-20 bg-white border-b border-gray-100 px-4 sm:px-8 flex items-center justify-between">
      <div className="hidden md:flex w-full items-center justify-between">
        <h2 className="text-lg font-medium text-primary">{displayTitle}</h2>
        <div className="flex items-center gap-4">
          <button className="p-2 rounded-full bg-gray-100 cursor-pointer">
            <Image src={icons.bell} alt="Notifications" width={20} height={20} />
          </button>
          <DotsButton
            menuItems={menuItems}
            open={open}
            setOpen={setOpen}
            refEl={refDesktop}
          />
        </div>
      </div>

      <div className="flex md:hidden w-full items-center justify-between">
        <button className="p-2 rounded-full bg-gray-100">
          <Image src={icons.bell} alt="Notifications" width={20} height={20} />
        </button>
        <h2 className="text-lg font-medium text-primary text-pblack text-center flex-1">
          {displayTitle}
        </h2>
        <DotsButton
          menuItems={menuItems}
          open={open}
          setOpen={setOpen}
          refEl={refMobile}
        />
      </div>
    </header>
  );
}
