"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

const initialItems = [
    { id: "001", name: "Item 1", stockBefore: 12, increased: 5 },
    { id: "002", name: "Item 2", stockBefore: 30, increased: 2 },
    { id: "003", name: "Item 3", stockBefore: 8, increased: 10 },
    { id: "004", name: "Item 4", stockBefore: 45, increased: 1 },
    { id: "005", name: "Item 5", stockBefore: 20, increased: 7 },
    { id: "006", name: "Item 6", stockBefore: 3, increased: 15 },
];

const BATCH_ID = "12344";

export default function EditResults() {
    const router = useRouter();
    const [items, setItems] = useState(initialItems);
    const [editing, setEditing] = useState(null);

    const handleCellClick = (id, field) => {
        setEditing({ id, field });
    };

    const handleChange = (id, field, value) => {
        setItems((prev) =>
            prev.map((item) =>
                item.id === id ? { ...item, [field]: value } : item
            )
        );
    };

    const handleBlur = () => setEditing(null);

    const handleKeyDown = (e) => {
        if (e.key === "Enter" || e.key === "Escape") setEditing(null);
    };

    const isEditing = (id, field) =>
        editing?.id === id && editing?.field === field;

    const editableFields = ["name", "stockBefore", "increased"];

    const EditableCell = ({ id, field, value, numeric }) => {
        const active = isEditing(id, field);
        return (
            <td className="px-5 py-3 cursor-pointer"
                onClick={() => handleCellClick(id, field)}>
                {active ? (
                    <input
                        autoFocus
                        type={numeric ? "number" : "text"}
                        value={value}
                        onChange={(e) =>
                            handleChange(id, field, numeric ? Number(e.target.value) : e.target.value)
                        }
                        onBlur={handleBlur}
                        onKeyDown={handleKeyDown}
                        className="w-full bg-white border border-primary rounded-lg px-2 py-1 text-sm font-isecondary text-secondbrown focus:outline-none focus:ring-2 focus:ring-primary/30"
                    />
                ) : (
                    <span className={`block text-sm font-isecondary text-secondbrown rounded-lg px-2 py-1 transition
            hover:bg-primary/5 border border-transparent hover:border-primary/20`}>
                        {field === "increased" ? `+${value}` : value}
                    </span>
                )}
            </td>
        );
    };

    return (
        <div className="flex flex-col gap-8 w-full min-w-0 mx-auto mt-5 px-4">

            <div className="flex flex-col gap-3">
                <div className="flex gap-4 items-center">
                    <button type="button"
                        onClick={() => router.push("/recognition-results")}
                        className="flex items-center gap-2 text-secondbrown font-pmedium text-sm hover:opacity-70 transition bg-gray-100 cursor-pointer px-3 py-1 rounded-full w-fit">
                        <span className="text-lg">←</span>
                    </button>
                    <h2 className="text-m font-pbold text-secondbrown tracking-wide">
                        Edit Results
                    </h2>
                </div>
                <p className="text-xs font-isecondary text-secondbrown">
                    Batch ID: <span className="font-psemibold">{BATCH_ID}</span>
                </p>
                <p className="text-xs font-isecondary text-gray-400">
                    Tap name or increased value cells to edit its value
                </p>
            </div>

            <div className="bg-white rounded-2xl shadow-sm">
                <div className="overflow-auto">
                    <table className="min-w-full text-sm">
                        <thead className="bg-gray-50 border-b border-gray-300 sticky top-0 z-10">
                            <tr>
                                {["ID#", "Name", "Stock Before", "Increased"].map((h) => (
                                    <th key={h} className="text-left px-5 py-3 font-psemibold text-secondbrown text-xs tracking-wide">
                                        <span className={h === "Name" || h === "Increased" ? "border-b border-dashed border-secondbrown/40" : ""}>
                                            {h}
                                        </span>
                                    </th>
                                ))}
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-300">
                            {items.map((item) => (
                                <tr key={item.id} className="text-secondbrown hover:bg-gray-50 transition">
                                    <td className="px-5 py-3 font-isecondary text-xs text-secondbrown w-16">
                                        #{item.id}
                                    </td>

                                    <EditableCell id={item.id} field="name" value={item.name} numeric={false} />
                                    <td className="px-5 py-3 font-isecondary text-xs text-secondbrown">
                                        {item.stockBefore}
                                    </td>
                                    <EditableCell id={item.id} field="increased" value={item.increased} numeric={true} />
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            <div className="h-px bg-gray-300 w-full" />

            <div className="flex gap-4">
                <button type="button"
                    onClick={() => router.push("/recognition-results")}
                    className="w-full rounded-xl min-h-[54px] flex justify-center items-center bg-white border-2 border-gray-300 cursor-pointer transition-opacity duration-200 hover:opacity-90">
                    <span className="text-secondbrown font-pmedium text-sm">Cancel</span>
                </button>

                <button
                    type="button"
                    onClick={() => {
                        console.log("saved", items);
                        router.push("/recognition-results");
                    }}
                    className="w-full rounded-xl min-h-[54px] flex justify-center items-center bg-primary cursor-pointer transition-opacity duration-200 hover:opacity-90"
                >
                    <span className="text-white font-pmedium text-sm">Save</span>
                </button>
            </div>

        </div>
    );
}