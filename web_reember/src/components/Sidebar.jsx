"use client";
import Link from "next/link";
import Image from "next/image";
import images from "@/constants/images";
import icons from "@/constants/icons";
import { usePathname, useRouter } from "next/navigation";

const links = [
  {
    href: "/dashboard",
    label: "Dashboard",
    icon: { active: icons.dashboardActive, inactive: icons.dashboard },
  },
  {
    href: "/video-capturing",
    label: "Video Capturing",
    icon: { active: icons.cameraActive, inactive: icons.camera },
  },
  {
    href: "/catalog",
    label: "Catalog",
    icon: { active: icons.catalogActive, inactive: icons.catalog },
  },
  {
    href: "/account-settings",
    label: "Settings",
    icon: { active: icons.settingsActive, inactive: icons.settings },
  },
];

export default function Sidebar() {
  const router = useRouter();
  const pathname = usePathname();

  const handleLogout = async () => {
    try {
      const res = await fetch("/api/auth/logout", { method: "POST" });
      if (!res.ok) throw new Error("Logout failed");
      router.push("/sign-in");
    } catch (err) {
      console.error(err);
    }
  };
  return (
    <>
      <aside className="hidden md:flex fixed top-0 left-0 h-full w-64 bg-white border-r border-gray-100 flex-col">
        <div className="px-5 py-5 border-b border-gray-100">
          <div className="w-[180px] sm:w-[160px] relative">
            <Image src={images.logo} alt="Logo" width={200} height={104} className="object-contain" />
          </div>
        </div>

        <nav className="flex flex-col gap-4 p-4 flex-1">
          {links.map((link) => {
            const isActive = pathname === link.href;
            return (
              <Link key={link.href} href={link.href} className={`flex items-center gap-2 px-3 py-2 rounded-lg transition-colors ${isActive ? "bg-white text-[#90533E]" : "text-[#B4918D] hover:bg-gray-100"}`}>
                <Image src={isActive ? link.icon.active : link.icon.inactive} alt={`${link.label} icon`}
                  width={24} height={24} />
                <span className={`font-pmedium ${isActive ? "text-[#90533E]" : ""}`}>
                  {link.label}
                </span>
              </Link>
            );
          })}
        </nav>

        <div className="px-3 py-4 border-t border-gray-100">
          <button
            onClick={handleLogout}
            className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-pmedium text-red-400 hover:bg-red-50 transition w-full text-left">
            <span>←</span>
            Sign Out
          </button>
        </div>
      </aside>

      <nav className="fixed w-full bottom-0 left-0 right-0 bg-white border-t border-gray-100 flex md:hidden justify-around px-2 py-2 shadow-md">
        {links.map((link) => {
          const isActive = pathname === link.href;
          return (
            <Link key={link.href} href={link.href}
              className="flex flex-col items-center justify-center px-2 py-2 transition-colors">

              <Image src={isActive ? link.icon.active : link.icon.inactive} alt={`${link.label} icon`} width={24} height={24} />

              <span className={`mt-1 text-xs text-isecondary font-pregular ${isActive ? "text-[#90533E]" : "text-[#B4918D]"}`}>
                {link.href === "/video-capturing" ? "Videos" : link.label}
              </span>
            </Link>
          );
        })}
      </nav>
    </>
  );
}