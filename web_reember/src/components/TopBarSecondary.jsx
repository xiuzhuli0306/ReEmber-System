"use client";
import { useState, useRef, useEffect } from "react";
import { usePathname } from "next/navigation";
import Image from "next/image";
import icons from "@/constants/icons";
import { useTopBarMenu } from "@/context/TopBarMenuContext";

const titles = {
    "/dashboard": "[store name]", // TODO: get from account info
    "/catalog": "Catalog",
    "/catalog/[id]": "Item Details",
    "/video-capturing": " ",
    "/account-settings": "Settings",
    "/catalog/add-new-product": "Create New Product",
};

export default function TopBar() {
    const pathname = usePathname();
    let displayTitle = " ";
    if (pathname === "/dashboard") displayTitle = titles["/dashboard"];
    else if (pathname === "/catalog") displayTitle = titles["/catalog"];
    else if (pathname.startsWith("/catalog/")) displayTitle = titles["/catalog/[id]"];
    else if (pathname === "/video-capturing") displayTitle = titles["/video-capturing"];
    else if (pathname === "/account-settings") displayTitle = titles["/account-settings"];
    else if (pathname === "/catalog/add-new-product") displayTitle = titles["/catalog/add-new-product"];

    const { menuItems } = useTopBarMenu();
    const [open, setOpen] = useState(false);
    const ref = useRef(null);

    useEffect(() => {
        function handleClick(e) {
            if (ref.current && !ref.current.contains(e.target)) setOpen(false);
        }
        document.addEventListener("mousedown", handleClick);
        return () => document.removeEventListener("mousedown", handleClick);
    }, []);

    const DotsButton = () => (
        <div className="relative" ref={ref}>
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
                            {item.icon ? (
                                <Image src={item.icon} alt="" width={18} height={18} />
                            ) : null}
                            <span>{item.label}</span>
                        </button>
                    ))}
                </div>
            )}
        </div>
    );

    const goBack = () => window.history.back();

    return (
        <header className="h-20 bg-white border-b border-gray-100 px-4 sm:px-8 flex items-center justify-between">
            <div className="hidden md:flex w-full items-center justify-between">
                <h2 className="text-lg font-psemibold text-primary">{displayTitle}</h2>
                <div className="flex items-center gap-4">
                    <div className="flex items-center justify-between">
                        <button className="inline-flex h-10 w-10 items-center justify-center p-2 rounded-full bg-gray-100 cursor-pointer" onClick={goBack}>
                            <span className="text-gray-800 text-lg">←</span>
                        </button>
                    </div>
                    <DotsButton />
                </div>
            </div>

            <div className="flex md:hidden w-full items-center justify-between">
                <div className="flex items-center justify-between">
                    <button className="inline-flex h-10 w-10 items-center justify-center p-2 rounded-full bg-gray-100" onClick={goBack}>
                        <span className="text-gray-800 text-lg">←</span>
                    </button>
                </div>
                <h2 className="text-lg font-psemibold text-primary text-pblack text-center flex-1">
                    {displayTitle}
                </h2>
                <DotsButton />
            </div>
        </header>
    );
}