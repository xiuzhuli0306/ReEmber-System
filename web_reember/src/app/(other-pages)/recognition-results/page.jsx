"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import icons from "@/constants/icons";

const detectedItems = [
    { id: "001", name: "Item 1", stockBefore: 12, increased: 5 },
    { id: "002", name: "Item 2", stockBefore: 30, increased: 2 },
    { id: "003", name: "Item 3", stockBefore: 8, increased: 10 },
    { id: "004", name: "Item 4", stockBefore: 45, increased: 1 },
    { id: "005", name: "Item 5", stockBefore: 20, increased: 7 },
    { id: "006", name: "Item 6", stockBefore: 3, increased: 15 },
];

const BATCH_ID = "12344";


export default function RecognitionResults() {
    const router = useRouter();
    const [selected, setSelected] = useState(null);

    return (

        <div className="flex flex-col gap-8 w-full min-w-0 mx-auto mt-5 px-4">

            <div className="flex flex-col gap-3">
                <div className="flex gap-4 items-center">

                    <button type="button"
                        onClick={() => router.push("/video-capturing")}
                        className="flex items-center gap-2 text-secondbrown font-pmedium text-sm hover:opacity-70 transition bg-gray-100 cursor-pointer px-3 py-1 rounded-full w-fit">
                        <span className="text-lg">←</span>
                    </button>

                    <h2 className="text-m font-pbold text-secondbrown tracking-wide">
                        Detected Items
                    </h2>
                </div>

                <p className="text-xs font-isecondary text-secondbrown">
                    Batch ID: <span className="font-psemibold">{BATCH_ID}</span>
                </p>
            </div>

            <div className="bg-white rounded-2xl shadow-sm">
                <div className="overflow-auto">
                    <table className="min-w-full text-sm">
                        <thead className="bg-gray-50 border-b border-gray-300 sticky top-0 z-10">
                            <tr>
                                {["ID#", "Name", "Stock Before", "Increased"].map((h) => (
                                    <th key={h}
                                        className="text-left px-5 py-3 font-psemibold text-secondbrown text-xs tracking-wide">
                                        {h}
                                    </th>
                                ))}
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-300">
                            {detectedItems.map((item) => (
                                <tr key={item.id}
                                    onClick={() => setSelected(item.id)}
                                    className={`cursor-pointer transition text-secondbrown ${selected === item.id ? "bg-primary/5" : "hover:bg-gray-50"}`}>
                                    <td className="px-5 py-3 font-isecondary text-xs w-16">#{item.id}</td>
                                    <td className="px-5 py-3 font-pmedium">{item.name}</td>
                                    <td className="px-5 py-3 font-isecondary text-xs">{item.stockBefore}</td>
                                    <td className="px-5 py-3">
                                        <span className="inline-flex items-center gap-1 text-xs font-isecondary text-green-600 bg-green-50 px-2 py-0.5 rounded-full">
                                            +{item.increased}
                                        </span>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            <div className="h-px bg-gray-300 w-full" />

            <div className="flex flex-col gap-5">
                <button type="button"
                    onClick={() => router.push("/video-capturing")}
                    className="w-full rounded-xl min-h-[54px] flex justify-center items-center gap-2 bg-primary cursor-pointer transition-opacity duration-200 hover:opacity-90 active:bg-primary/90">
                    <span className="text-white font-pmedium text-sm">Approve</span>
                </button>

                <div className="flex gap-4">
                    <button type="button"
                        onClick={() => router.push("/video-capturing")}
                        className="w-full rounded-xl min-h-[54px] flex justify-center items-center gap-2 bg-white border-2 border-gray-300 cursor-pointer transition-opacity duration-200 hover:opacity-90">
                        <span className="text-secondbrown font-pmedium text-sm">Cancel</span>
                    </button>

                    <button type="button"
                        onClick={() => {
                            router.push("/edit-results");
                        }}

                        className="w-full rounded-xl min-h-[54px] flex justify-center items-center gap-2 bg-secondary cursor-pointer transition-opacity duration-200 hover:opacity-90 active:bg-secondary/90">
                        <span className="text-white font-pmedium text-sm">Edit</span>
                    </button>
                </div>
            </div>

        </div>

    );
}