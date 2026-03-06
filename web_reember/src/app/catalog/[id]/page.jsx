"use client";

import React, { use, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import icons from "@/constants/icons";
import { useTopBarMenu } from "@/context/TopBarMenuContext";

function Card({ children, className = "" }) {
  return (
    <section className={["w-full rounded-2xl bg-white", className].join(" ")}>
      {children}
    </section>
  );
}

function IconBoxLarge({ imageUrl }) {
  if (imageUrl) {
    return (
      <div className="h-28 w-28 overflow-hidden rounded-2xl ring-1 ring-gray-300">
        <img src={imageUrl} alt="" className="h-full w-full object-cover" onError={(e) => e.currentTarget.style.display = "none"} />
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
        <button onClick={onClose} className="text-white/80 hover:text-white">✕</button>
      </div>
    </div>
  );
}

export default function CatalogItemPage({ params }) {
  const { id } = use(params);
  const router = useRouter();
  const { setMenuItems } = useTopBarMenu();

  const [status, setStatus] = useState("loading");
  const [item, setItem] = useState(null);
  const [toast, setToast] = useState("");

  useEffect(() => {
    let alive = true;

    const fetchItem = async () => {
      try {
        setStatus("loading");
        const res = await fetch(`http://localhost:8000/api/products/${id}`);
        if (!res.ok) throw new Error("Failed to fetch");

        const data = await res.json();
        if (!alive) return;

        // TODO: replace placeholders after adding new columns to db
        const product = data.rows?.[0];
        if (!product) throw new Error("No product");

        const mapped = {
          id: product.id,
          name: product.name,
          sku: product.barcode,
          quantity: "-",   // placeholder
          lastChange: "-",   // placeholder
          details: `Brand: ${product.brand}, Category: ${product.category}, Pack size: ${product.pack_size}`,
          imageUrl: "",   // placeholder
          history: [],    // placeholder
        };

        setItem(mapped);
        setStatus("ready");
      } catch (err) {
        if (!alive) return;
        setStatus("error");
      }
    };

    fetchItem();
    return () => { alive = false; };
  }, [id]);

  const handleDelete = async () => {
    const confirmDelete = window.confirm("Are you sure you want to delete this product?");
    if (!confirmDelete) return;

    try {
      const res = await fetch(`http://localhost:8000/api/products/${id}/delete/`, {
        method: "DELETE",
      });

      if (!res.ok) throw new Error("Failed to delete product");

      setToast("Product deleted successfully!");
      router.push("/catalog"); 
    } catch (err) {
      setToast(err.message);
    }
  };


  useEffect(() => {
    setMenuItems([
      { label: "Edit", icon: icons.editIcon, onPress: () => router.push(`/catalog/${id}/edit`) },
      { label: "Flag/Note", icon: icons.flagIcon, onPress: () => setToast("Flag/Note (UI only)") },
      { label: "Duplicate", icon: icons.duplicateIcon, onPress: () => setToast("Duplicate (UI only)") },
      { label: "Share", icon: icons.shareIcon, onPress: () => setToast("Share (UI only)") },
      { label: "Delete", icon: icons.deleteIcon, danger: true, onPress: handleDelete },
    ]);

    return () => setMenuItems([]);
  }, [setMenuItems, id, router]);

  const goBack = () => window.history.back();

  return (
    <div className="flex flex-col gap-8 max-w-2xl mx-auto">
      <Toast message={toast} onClose={() => setToast("")} />

      <Card className="">
        {status === "loading" && <div className="text-sm text-gray-600">Loading...</div>}
        {status === "error" && <div className="text-sm text-gray-600">Failed to load item.</div>}

        {status === "ready" && item && (
          <>
            <div className="text-xs text-gray-400">Id {item.id}</div>
            <div className="mt-4 flex gap-4">
              <IconBoxLarge imageUrl={item.imageUrl} />
              <div className="flex-1">
                <div className="text-xl font-semibold text-primary">{item.name}</div>
                <div className="mt-2 text-sm text-gray-700">
                  <div>SKU: {item.sku}</div>
                  <div>Quantity: {item.quantity}</div>
                  <div>Last changes: {item.lastChange}</div>
                </div>
                <div className="mt-4 text-sm text-gray-600">{item.details}</div>
              </div>
            </div>

            <div className="mt-6 text-base font-semibold text-primary">Recent History</div>
            <div className="mt-2 divide-y divide-gray-200">
              {(item.history || []).map((h, idx) => (
                <div key={idx} className="flex items-center justify-between py-3 text-sm">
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
