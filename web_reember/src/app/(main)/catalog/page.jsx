"use client";

import React, { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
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

function StatusPill({ status }) {
  const isLow = String(status).toLowerCase().includes("low");
  return (
    <span
      className={[
        "inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold",
        isLow
          ? "bg-primary text-white"
          : "bg-gray-100 text-gray-700 ring-1 ring-black/5",
      ].join(" ")}
    >
      {status}
    </span>
  );
}

function IconBox({ imageUrl }) {
  if (imageUrl) {
    return (
      <div className="h-10 w-10 overflow-hidden rounded-lg ring-1 ring-gray-300">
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
    <div className="flex h-10 w-10 items-center justify-center rounded-lg ring-1 ring-gray-300">
      <Image src={icons.image} alt="" width={18} height={18} />
    </div>
  );
}

function Corner({ pos }) {
  const common = "absolute h-6 w-6";
  const stroke = "border-[3px] border-gray-500";
  if (pos === "tl")
    return (
      <div
        className={`${common} left-0 top-0 ${stroke} border-b-0 border-r-0 rounded-tl-xl`}
      />
    );
  if (pos === "tr")
    return (
      <div
        className={`${common} right-0 top-0 ${stroke} border-b-0 border-l-0 rounded-tr-xl`}
      />
    );
  if (pos === "bl")
    return (
      <div
        className={`${common} left-0 bottom-0 ${stroke} border-t-0 border-r-0 rounded-bl-xl`}
      />
    );
  return (
    <div
      className={`${common} right-0 bottom-0 ${stroke} border-t-0 border-l-0 rounded-br-xl`}
    />
  );
}

function ScanModal({ open, onClose, onDetected }) {
  if (!open) return null;

  return (
    <>
      <button
        className="fixed inset-0 z-40 bg-black/10"
        onClick={onClose}
        aria-label="Close scan modal"
      />
      <div className="fixed left-1/2 top-1/2 z-50 w-[92vw] max-w-md -translate-x-1/2 -translate-y-1/2 rounded-2xl bg-white p-4 shadow-xl ring-1 ring-black/10">
        <div className="flex items-center justify-between">
          <div className="text-sm font-semibold text-primary">Scan</div>
          <button
            className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-gray-50 ring-1 ring-black/10"
            onClick={onClose}
            aria-label="Close"
          >
            <span className="text-gray-800 text-base">✕</span>
          </button>
        </div>

        <div className="mt-3 rounded-2xl bg-gray-100 p-4 ring-1 ring-black/5">
          <div className="relative mx-auto aspect-square w-60 max-w-full rounded-2xl bg-white/40">
            <Corner pos="tl" />
            <Corner pos="tr" />
            <Corner pos="bl" />
            <Corner pos="br" />
          </div>
          <div className="mt-3 text-center text-xs text-gray-600">
            Point your camera at a barcode
          </div>
        </div>

        <div className="mt-4 flex gap-2">
          <button
            className="flex-1 rounded-xl bg-gray-100 px-3 py-2 text-sm font-semibold text-gray-800 ring-1 ring-black/10"
            onClick={onClose}
          >
            Cancel
          </button>

          <button
            className="flex-1 rounded-xl bg-primary px-3 py-2 text-sm font-semibold text-white shadow-sm"
            onClick={() => {
              onDetected("SKU-001");
              onClose();
            }}
          >
            Simulate scan
          </button>
        </div>
      </div>
    </>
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

// function getFakeCatalogItems() {
//   return [
//     { id: 1, name: "Item 1", sku: "SKU-001", barcode: "111111", stockLevel: 50, notes: "Notes", status: "Low Stock", imageUrl: "" },
//     { id: 2, name: "Item 2", sku: "SKU-002", barcode: "222222", stockLevel: 50, notes: "Notes", status: "Normal", imageUrl: "" },
//     { id: 3, name: "Item 3", sku: "SKU-003", barcode: "333333", stockLevel: 50, notes: "Notes", status: "Low Stock", imageUrl: "" },
//     { id: 5, name: "Item 4", sku: "SKU-004", barcode: "444444", stockLevel: 50, notes: "Notes", status: "Low Stock", imageUrl: "" },
//     { id: 6, name: "Item 5", sku: "SKU-005", barcode: "555555", stockLevel: 50, notes: "Notes", status: "Normal", imageUrl: "" },
//     { id: 7, name: "Item 6", sku: "SKU-006", barcode: "666666", stockLevel: 50, notes: "Notes", status: "Normal", imageUrl: "" },
//     { id: 8, name: "Item 7", sku: "SKU-007", barcode: "777777", stockLevel: 50, notes: "Notes", status: "Normal", imageUrl: "" },
//   ];
// }

export default function CatalogPage() {
  // const USE_MOCK = true;
  // const API_URL = "http://localhost:8000/api/products";
  const API_URL = "http://localhost:8000/api/products/list/";
  const router = useRouter();
  const { setMenuItems } = useTopBarMenu();

  const [query, setQuery] = useState("");
  const [rows, setRows] = useState([]);
  const [status, setStatus] = useState("loading");
  const [scanOpen, setScanOpen] = useState(false);
  const [toast, setToast] = useState("");


  const [page, setPage] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const pageSize = 20;

  useEffect(() => {
    setPage(1);
  }, [query]);

  useEffect(() => {
    const controller = new AbortController();

    const fetchProducts = async () => {
      try {
        setStatus("loading");

        const res = await fetch(
          `${API_URL}?search=${encodeURIComponent(query)}&page=${page}&page_size=${pageSize}`,
          { signal: controller.signal }
        );

        if (!res.ok) throw new Error("Failed request");

        const data = await res.json();
        // setRows(data.results || []);
        setTotalCount(data.count || 0);
        console.log(data.count);


        const mapped = (data.results || []).map(p => ({
          id: p.id,
          name: p.name,
          sku: p.barcode,
          barcode: p.barcode,
          stockLevel: "-",
          notes: p.notes,
          status: "Normal",
          imageUrl: ""
        }));

        setRows(mapped);

        setStatus("ready");
      } catch (err) {
        if (err.name !== "AbortError") setStatus("error");
      }
    };

    fetchProducts();
    return () => controller.abort();
  }, [query, page]);

  useEffect(() => {
    setMenuItems([
      { label: "Add new", icon: icons.addIcon, onPress: () => router.push("/catalog/new") },
      // { label: "Edit", icon: icons.editIcon, onPress: () => setToast("Edit (UI only)") },
      { label: "Import", icon: icons.importIcon, onPress: () => setToast("Import (UI only)") },
      { label: "Export", icon: icons.exportIcon, onPress: () => setToast("Export (UI only)") },
      { label: "Share", icon: icons.shareIcon, onPress: () => setToast("Share (UI only)") },
      { label: "Settings", icon: icons.settings, onPress: () => (window.location.href = "/account-settings") },
    ]);
    return () => setMenuItems([]);
  }, [setMenuItems, router]);

  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => setToast(""), 2200);
    return () => window.clearTimeout(t);
  }, [toast]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return rows;
    return rows.filter((r) => {
      const hay = [r.id, r.name, r.sku, r.barcode, r.notes, r.status]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();
      return hay.includes(q);
    });
  }, [rows, query]);

  const totalPages = Math.ceil(totalCount / pageSize);
  console.log(totalPages);
  const goToItem = (id) => {
    router.push(`/catalog/${encodeURIComponent(id)}`);
  };

  return (
    <div className="flex flex-col gap-8 w-full max-w-5xl mx-auto">
      <Toast message={toast} onClose={() => setToast("")} />

      <div className="mb-4 flex items-center gap-3">
        <div className="flex flex-1 items-center gap-2 rounded-full bg-white px-4 py-2 ring-1 ring-black/10">
          <Image src={icons.searchIcon} alt="Search" width={18} height={18} />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="search SKU or scan barcode"
            className="w-full bg-transparent text-sm text-gray-800 placeholder:text-gray-400 focus:outline-none"
          />
        </div>

        <button
          type="button"
          className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-white ring-1 ring-black/10"
          title="Scan barcode"
          onClick={() => setScanOpen(true)}
          aria-label="Scan barcode"
        >
          <Image src={icons.scanIcon} alt="Scan" width={18} height={18} />
        </button>
      </div>

      <ScanModal
        open={scanOpen}
        onClose={() => setScanOpen(false)}
        onDetected={(barcodeOrSku) => setQuery(barcodeOrSku)}
      />

      <div className="w-full overflow-x-auto">
        <Card className="min-w-[720px]">
          <div className="grid grid-cols-[60px_64px_1.4fr_120px_1fr_140px] gap-2 border-b border-gray-200 px-4 py-3 text-xs font-semibold text-primary">
            <div>ID</div>
            <div></div>
            <div>Name</div>
            <div>Stock level</div>
            <div>Notes</div>
            <div className="text-right">Status</div>
          </div>

          {status === "loading" && (
            <div className="px-4 py-6 text-sm text-gray-600">Loading...</div>
          )}
          {status === "error" && (
            <div className="px-4 py-6 text-sm text-gray-600">
              Failed to load catalog.
            </div>
          )}
          {status === "ready" && filtered.length === 0 && (
            <div className="px-4 py-6 text-sm text-gray-600">No items.</div>
          )}

          {status === "ready" &&
            filtered.map((r) => (
              <button
                key={r.id}
                type="button"
                onClick={() => goToItem(r.id)}
                className="grid w-full grid-cols-[60px_64px_1.4fr_120px_1fr_140px] items-center gap-2 border-b border-gray-100 px-4 py-3 text-left text-sm hover:bg-gray-50 cursor-pointer"
              >
                <div className="text-gray-700">{r.id}</div>
                <div>
                  <IconBox imageUrl={r.imageUrl} />
                </div>
                <div className="font-medium text-gray-800">{r.name}</div>
                <div className="text-gray-700">{r.stockLevel}</div>
                <div className="truncate text-gray-600">{r.notes || "-"}</div>
                <div className="flex justify-end">
                  <StatusPill status={r.status || "Normal"} />
                </div>
              </button>
            ))}
        </Card>
      </div>

      {totalPages >= 1 && (
        <div className="flex justify-center gap-2 mt-4">
          <button
            disabled={page === 1}
            onClick={() => setPage(page - 1)}
            className="px-3 py-1 rounded bg-gray-100 disabled:opacity-40"
          >
            Prev
          </button>

          {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
            <button
              key={p}
              onClick={() => setPage(p)}
              className={`px-3 py-1 rounded ${page === p ? "bg-primary text-white" : "bg-gray-100"
                }`}
            >
              {p}
            </button>
          ))}

          <button
            disabled={page === totalPages}
            onClick={() => setPage(page + 1)}
            className="px-3 py-1 rounded bg-gray-100 disabled:opacity-40"
          >
            Next
          </button>
        </div>
      )}
      <div className="flex items-center text-sm text-gray-600 justify-center">
        Page {page} of {totalPages}
      </div>
    </div>

  );
}
