"use client";

import React, { useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import icons from "@/constants/icons";

function Card({ children, className = "" }) {
  return (
    <section className={["w-full rounded-2xl bg-white p-6", className].join(" ")}>
      {children}
    </section>
  );
}

function ImageUpload({ imageUrls, setImageUrls }) {
  const handleFiles = (e) => {
    const files = Array.from(e.target.files);
    const newUrls = files.map((f) => URL.createObjectURL(f));
    setImageUrls([...imageUrls, ...newUrls]);
  };

  return (
    <div className="flex gap-4 flex-wrap">
      {imageUrls.map((url, i) => (
        <div key={i} className="relative h-28 w-28 rounded-2xl overflow-hidden ring-1 ring-gray-300">
          <img src={url} alt="" className="h-full w-full object-cover" />
        </div>
      ))}
      <label className="flex h-28 w-28 cursor-pointer items-center justify-center rounded-2xl ring-1 ring-gray-300 bg-gray-50 text-gray-400 hover:bg-gray-100">
        <input type="file" multiple accept="image/*" className="hidden" onChange={handleFiles} />
        <Image src={icons.image} alt="Upload" width={22} height={22} />
      </label>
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

export default function NewProductPage() {
  const router = useRouter();

  const [name, setName] = useState("");
  const [barcode, setBarcode] = useState("");
  // TODO: create barcode convertion to int
  const [brand, setBrand] = useState("");
  const [category, setCategory] = useState("");
  const [packSize, setPackSize] = useState("");
  const [imageUrls, setImageUrls] = useState([]);
  const [toast, setToast] = useState("");

  const handleSubmit = async () => {
    if (!name || !barcode) {
      setToast("Please fill in all required fields");
      return;
    }

    // const formData = new FormData();
    // formData.append("name", name);
    // formData.append("barcode", barcode);
    // formData.append("brand", brand);
    // formData.append("category", category);
    // formData.append("pack_size", packSize);

    // imageUrls.forEach((url, i) => {
    //   formData.append(`images[${i}]`, url);
    // });

    try {
      // const res = await fetch("http://localhost:8000/api/products", {
      //   method: "POST",
      //   body: formData,
      // });

      const res = await fetch("http://localhost:8000/api/products/", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          name,
          barcode,
          brand,
          category,
          pack_size: packSize,
          notes: ""
        })
      });


      if (!res.ok) throw new Error("Failed to create product");

      const newProduct = await res.json();
      const newProductId = newProduct.id;

      setToast("Product created successfully");
      setName(""); setBarcode(""); setBrand(""); setCategory(""); setPackSize(""); setImageUrls([]);

      router.push(`/catalog/${newProductId}`);

    } catch (err) {
      setToast(err.message);
    }
  };

  return (
    <div className="flex flex-col gap-8 max-w-2xl mx-auto">
      <Toast message={toast} onClose={() => setToast("")} />

      <Card>
        <div className="text-xl font-semibold text-primary mb-4">Create New Product</div>

        <div className="flex flex-col gap-4">
          <input
            type="text"
            placeholder="Product Name"
            className="w-full rounded-xl border border-gray-300 px-4 py-2"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
          <input
            type="text"
            placeholder="Barcode"
            className="w-full rounded-xl border border-gray-300 px-4 py-2"
            value={barcode}
            onChange={(e) => setBarcode(e.target.value)}
          />
          <input
            type="text"
            placeholder="Brand"
            className="w-full rounded-xl border border-gray-300 px-4 py-2"
            value={brand}
            onChange={(e) => setBrand(e.target.value)}
          />
          <input
            type="text"
            placeholder="Category"
            className="w-full rounded-xl border border-gray-300 px-4 py-2"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
          />
          <input
            type="text"
            placeholder="Pack Size"
            className="w-full rounded-xl border border-gray-300 px-4 py-2"
            value={packSize}
            onChange={(e) => setPackSize(e.target.value)}
          />
        </div>

        <div className="mt-6">
          <div className="text-sm font-medium text-gray-600 mb-2">Reference Images</div>
          <ImageUpload imageUrls={imageUrls} setImageUrls={setImageUrls} />
        </div>

        <button
          onClick={handleSubmit}
          className="mt-6 w-full rounded-xl bg-primary py-3 text-white font-semibold hover:opacity-90 transition"
        >
          Save Product
        </button>
      </Card>
    </div>
  );
}