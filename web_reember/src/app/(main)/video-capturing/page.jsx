"use client";

import { useState, useRef, useEffect } from "react";
import Image from "next/image";
import icons from "@/constants/icons";
import { useMenuItems } from "@/hooks/useMenuItems";
import { useRouter } from "next/navigation";


// dummy data
const recentVideos = [
  { id: "001", name: "name1", thumbnail: null },
  { id: "002", name: "name2", thumbnail: null },
  { id: "003", name: "name3", thumbnail: null },
  { id: "004", name: "name4", thumbnail: null },
  { id: "005", name: "name5", thumbnail: null },
];



export default function VideoCapturing() {
  const router = useRouter();
  const [selected, setSelected] = useState(null);

  // TODO: add same to other pages, and later replace with actions
  useMenuItems([
    { label: "Edit", onPress: () => console.log("edit") },
    { label: "Flag/Note", onPress: () => console.log("flag") },
    { label: "Duplicate", onPress: () => console.log("duplicate") },
    { label: "Share", onPress: () => console.log("share") },
    { label: "Delete", onPress: () => console.log("delete"), danger: true },
  ]);


  return (
    <div className="flex flex-col gap-8 max-w-2xl mx-auto">
      <div>
        <h1 className="text-2xl text-primary font-pblack">Recent History</h1>
      </div>
      <div className="flex flex-col gap-3">
        <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
          <div className="max-h-[260px] overflow-y-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 border-b border-gray-300">
                <tr>
                  {["ID", "Preview", "Name"].map((h) => (
                    <th key={h} className="text-left px-5 py-3 font-psemibold text-secondbrown text-xs  tracking-wide">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-300">
                {recentVideos.map((video) => (
                  <tr key={video.id}
                    onClick={() => setSelected(video.id)}
                    className={`cursor-pointer transition text-secondbrown ${selected === video.id ? "bg-primary/5" : "hover:bg-gray-50"
                      }`}>

                    <td className="px-5 py-3 font-isecondary text-xs w-16">
                      #{video.id}
                    </td>

                    <td className="px-5 py-3 w-20">
                      <div className="w-14 h-10 rounded-lg bg-gray-100 overflow-hidden flex items-center justify-center">
                        {video.thumbnail ? (
                          <Image src={video.thumbnail} alt={video.name} width={56} height={40} className="object-cover w-full h-full" />
                        ) : (
                          <span className="text-gray-300 text-lg">▶</span>
                        )}
                      </div>
                    </td>

                    <td className="px-5 py-3 font-pmedium">
                      {video.name}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <div className="h-px bg-gray-300 w-full" />


      <div className="flex flex-col gap-5">        
        <button type="button"
          onClick={() => {}}
          className="w-full rounded-xl min-h-[62px] flex justify-center items-center gap-2 bg-primary cursor-pointer transition-opacity duration-200 hover:opacity-90 active:bg-primary/90">
          <Image src={icons.cameraWhite} alt="camera" width={22} height={22} />
          <span className="text-white font-pmedium text-sm">Record Video / Take Photo</span>
        </button>

        <button type="button"
          onClick={() => { }}
          className="w-full rounded-xl min-h-[62px] flex justify-center items-center gap-2 bg-secondary cursor-pointer transition-opacity duration-200 hover:opacity-90 active:bg-secondary/90">

          <Image src={icons.image} alt="gallery" width={22} height={22} />
          <span className="text-white font-pmedium text-sm">Upload from Gallery</span>
        </button>
      </div>

    </div >
  );
}