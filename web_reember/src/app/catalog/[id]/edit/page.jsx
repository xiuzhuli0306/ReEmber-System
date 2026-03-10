"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import icons from "@/constants/icons";

export default function EditProductPage({ params }) {
  const { id } = params; 
  const router = useRouter();

  const [name, setName] = useState("");
  const [barcode, setBarcode] = useState("");
  const [brand, setBrand] = useState("");
  const [category, setCategory] = useState("");
  const [packSize, setPackSize] = useState("");
  const [toast, setToast] = useState("");

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        const res = await fetch(`http://localhost:8000/api/products/${id}`);
        if (!res.ok) throw new Error("Failed to fetch product");

        const data = await res.json();
        const product = data.rows?.[0];
        if (!product) throw new Error("No product found");

        setName(product.name);
        setBarcode(product.barcode);
        setBrand(product.brand);
        setCategory(product.category);
        setPackSize(product.pack_size);
      } catch (err) {
        setToast(err.message);
      }
    };
    fetchProduct();
  }, [id]);

  const handleSubmit = async () => {
    try {
      const res = await fetch(`http://localhost:8000/api/products/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, barcode, brand, category, pack_size: packSize }),
      });
      if (!res.ok) throw new Error("Failed to update product");
      setToast("Product updated successfully!");
    } catch (err) {
      setToast(err.message);
    }
  };

//   TODO: for now doesn't work
  return (
    <div className="flex flex-col gap-6 max-w-2xl mx-auto">
      <div className="text-xl font-semibold text-primary">Edit Product</div>
      <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Name" className="border p-2 rounded" />
      <input value={barcode} onChange={(e) => setBarcode(e.target.value)} placeholder="Barcode" className="border p-2 rounded" />
      <input value={brand} onChange={(e) => setBrand(e.target.value)} placeholder="Brand" className="border p-2 rounded" />
      <input value={category} onChange={(e) => setCategory(e.target.value)} placeholder="Category" className="border p-2 rounded" />
      <input value={packSize} onChange={(e) => setPackSize(e.target.value)} placeholder="Pack Size" className="border p-2 rounded" />

      <button onClick={handleSubmit} className="bg-primary text-white py-2 rounded">
        Save Changes
      </button>

      {toast && (
        <div className="mt-2 text-sm text-white bg-gray-800 px-3 py-1 rounded">
          {toast}
        </div>
      )}
    </div>
  );
}