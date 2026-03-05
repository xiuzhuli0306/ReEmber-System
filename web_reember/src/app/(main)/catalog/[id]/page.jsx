"use client";

import React, { use, useEffect, useState } from "react";
import Image from "next/image";
import icons from "@/constants/icons";
import { useTopBarMenu } from "@/context/TopBarMenuContext";

function Card({ children, className = "" }) {
  return (
    <section
      className={[
        "w-full rounded-2xl bg-white shadow-sm ring-1 ring-black/5",
        className,
      ].join(" ")}
    >
      {children}
    </section>
  );
}

function IconBoxLarge({ imageUrl }) {
  if (imageUrl) {
    return (
      <div className="h-28 w-28 overflow-hidden rounded-2xl ring-1 ring-gray-300">
        <img
          src={imageUrl}
          alt=""
          className="h-full w-full object-cover"
          onError={(e) => {
            e.currentTarget.style.display = "none";
          }}
        />
      </div>
    );
  }
  return (
    <div className="flex h-28 w-28 items-center justify-center rounded-2xl ring-1 ring-gray-300">
      <Image src={icons.image} alt="" width={22} height={22} />
    </div>
  );
}

function Toast({ message, onClose }) {
  if (!message) return null;
  return (
    <div className="fixed bottom-6 left-1/2 z-50 -translate-x-1/2 rounded-full bg-gray-900 px-4 py-2 text-sm text-white shadow-lg">
      <div className="flex items-center gap-3">
        <span>{message}</span>
        <button onClick={onClose} className="text-white/80 hover:text-white">
          ✕
        </button>
      </div>
    </div>
  );
}

function getFakeItem(id) {
  return {
    id,
    name: `Item ${id}`,
    sku: `SKU-${String(id).padStart(3, "0")}`,
    quantity: 65,
    lastChange: "+10",
    details: "Unit Price, Category, Brand, Some other details",
    imageUrl: "",
    history: [
      { date: "date", delta: "+10" },
      { date: "date", delta: "+10" },
      { date: "date", delta: "+10" },
      { date: "date", delta: "+10" },
    ],
  };
}

export default function CatalogItemPage({ params }) {
  const { id } = use(params);
  const USE_MOCK = true;

  const { setMenuItems } = useTopBarMenu();

  const [status, setStatus] = useState("loading");
  const [item, setItem] = useState(null);
  const [toast, setToast] = useState("");

  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        setStatus("loading");
        if (USE_MOCK) {
          const fake = getFakeItem(id);
          if (!alive) return;
          setItem(fake);
          setStatus("ready");
          return;
        }
        if (!alive) return;
        setItem(null);
        setStatus("ready");
      } catch {
        if (!alive) return;
        setStatus("error");
      }
    })();
    return () => {
      alive = false;
    };
  }, [id, USE_MOCK]);

  // ✅ TopBar dots menu (with your new icons)
  useEffect(() => {
    setMenuItems([
      { label: "Edit", icon: icons.editIcon, onPress: () => setToast("Edit (UI only)") },
      { label: "Flag/Note", icon: icons.flagIcon, onPress: () => setToast("Flag/Note (UI only)") },
      { label: "Duplicate", icon: icons.duplicateIcon, onPress: () => setToast("Duplicate (UI only)") },
      { label: "Share", icon: icons.shareIcon, onPress: () => setToast("Share (UI only)") },
      { label: "Delete", icon: icons.deleteIcon, danger: true, onPress: () => setToast("Delete (UI only)") },
    ]);
    return () => setMenuItems([]);
  }, [setMenuItems]);

  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => setToast(""), 2200);
    return () => window.clearTimeout(t);
  }, [toast]);

  const goBack = () => window.history.back();

  return (
    <div className="w-full max-w-md px-4 pb-10 pt-4">
      <Toast message={toast} onClose={() => setToast("")} />

      <div className="relative mb-4 flex items-center justify-between">
        <button
          className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-white ring-1 ring-black/10"
          onClick={goBack}
          aria-label="Back"
        >
          <span className="text-gray-800 text-lg">←</span>
        </button>

        <div className="text-lg font-semibold text-primary">Item Details</div>

        {/* no extra dots here – TopBar provides the dots */}
        <div className="w-10" />
      </div>

      <Card className="p-4">
        {status === "loading" && (
          <div className="text-sm text-gray-600">Loading...</div>
        )}
        {status === "error" && (
          <div className="text-sm text-gray-600">Failed to load item.</div>
        )}

        {status === "ready" && item && (
          <>
            <div className="text-xs text-gray-400">Id {item.id}</div>

            <div className="mt-4 flex gap-4">
              <IconBoxLarge imageUrl={item.imageUrl} />

              <div className="flex-1">
                <div className="text-xl font-semibold text-primary">
                  {item.name}
                </div>

                <div className="mt-2 text-sm text-gray-700">
                  <div>SKU: {item.sku || "—"}</div>
                  <div>Quantity: {item.quantity ?? "—"}</div>
                  <div>Last changes: {item.lastChange ?? "—"}</div>
                </div>

                <div className="mt-4 text-sm text-gray-600">{item.details}</div>
              </div>
            </div>

            <div className="mt-6 text-base font-semibold text-primary">
              Recent History
            </div>

            <div className="mt-2 divide-y divide-gray-200">
              {(item.history || []).map((h, idx) => (
                <div
                  key={idx}
                  className="flex items-center justify-between py-3 text-sm"
                >
                  <div className="text-gray-700">{idx + 1}</div>
                  <div className="flex-1 px-4 text-gray-600">{h.date}</div>
                  <div className="font-semibold text-green-600">{h.delta}</div>
                </div>
              ))}
            </div>
          </>
        )}
      </Card>
    </div>
  );
}