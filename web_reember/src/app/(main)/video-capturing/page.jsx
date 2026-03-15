"use client";

import { useMemo, useRef, useState } from "react";
import Image from "next/image";
import icons from "@/constants/icons";
import { useMenuItems } from "@/hooks/useMenuItems";
import { useRouter } from "next/navigation";

const initialRecentVideos = [
  { id: "001", name: "Video 1", thumbnail: null, type: "upload" },
  { id: "002", name: "Video 2", thumbnail: null, type: "record" },
  { id: "003", name: "Video 3", thumbnail: null, type: "upload" },
  { id: "004", name: "Video 4", thumbnail: null, type: "record" },
];

function ProcessingOverlay({ stage }) {
  const stageText = {
    uploading: "Uploading media...",
    analyzing: "Analyzing detected items...",
    completed: "Processing completed",
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/20 flex items-center justify-center px-6">
      <div className="w-full max-w-sm bg-white rounded-3xl shadow-xl p-8 flex flex-col items-center gap-4">
        <div className="w-14 h-14 rounded-full border-4 border-primary/20 border-t-primary animate-spin" />
        <div className="text-center">
          <h3 className="text-lg font-pbold text-secondbrown">Processing</h3>
          <p className="text-sm text-gray-500 mt-2">{stageText[stage]}</p>
        </div>
      </div>
    </div>
  );
}

export default function VideoCapturing() {
  const router = useRouter();
  const fileInputRef = useRef(null);

  const [selected, setSelected] = useState(null);
  const [recentVideos, setRecentVideos] = useState(initialRecentVideos);
  const [isProcessing, setIsProcessing] = useState(false);
  const [processingStage, setProcessingStage] = useState("uploading");

  useMenuItems([
    { label: "Edit", icon: icons.editIcon, onPress: () => console.log("edit") },
    { label: "Flag/Note", icon: icons.flagIcon, onPress: () => console.log("flag") },
    { label: "Duplicate", icon: icons.duplicateIcon, onPress: () => console.log("duplicate") },
    { label: "Share", icon: icons.shareIcon, onPress: () => console.log("share") },
    { label: "Delete", icon: icons.deleteIcon, onPress: () => console.log("delete"), danger: true },
  ]);

  const selectedVideo = useMemo(
    () => recentVideos.find((video) => video.id === selected),
    [recentVideos, selected]
  );

  const simulateProcessing = () => {
    setIsProcessing(true);
    setProcessingStage("uploading");

    setTimeout(() => {
      setProcessingStage("analyzing");
    }, 1000);

    setTimeout(() => {
      setProcessingStage("completed");
    }, 2200);

    setTimeout(() => {
      setIsProcessing(false);
      router.push("/recognition-results");
    }, 2800);
  };

  const handleOpenGallery = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const nextId = String(recentVideos.length + 1).padStart(3, "0");

    setRecentVideos((prev) => [
      {
        id: nextId,
        name: file.name,
        thumbnail: null,
        type: "upload",
      },
      ...prev,
    ]);

    simulateProcessing();
    e.target.value = "";
  };

  return (
    <>
      {isProcessing && <ProcessingOverlay stage={processingStage} />}

      <div className="flex flex-col gap-8 max-w-2xl mx-auto">
        <div>
          <h1 className="text-2xl text-primary font-pblack">Recent History</h1>
          <p className="text-sm text-gray-500 mt-2">
            Review previous video jobs or start a new stock update process.
          </p>
        </div>

        <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
          <div className="max-h-[320px] overflow-y-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 border-b border-gray-300">
                <tr>
                  {["ID", "Preview", "Name"].map((h) => (
                    <th
                      key={h}
                      className="text-left px-5 py-3 font-psemibold text-secondbrown text-xs tracking-wide"
                    >
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>

              <tbody className="divide-y divide-gray-300">
                {recentVideos.map((video) => (
                  <tr
                    key={video.id}
                    onClick={() => setSelected(video.id)}
                    className={`cursor-pointer transition text-secondbrown ${
                      selected === video.id ? "bg-primary/5" : "hover:bg-gray-50"
                    }`}
                  >
                    <td className="px-5 py-3 font-isecondary text-xs w-16">
                      #{video.id}
                    </td>

                    <td className="px-5 py-3 w-20">
                      <div className="w-14 h-10 rounded-lg bg-gray-100 overflow-hidden flex items-center justify-center">
                        {video.thumbnail ? (
                          <Image
                            src={video.thumbnail}
                            alt={video.name}
                            width={56}
                            height={40}
                            className="object-cover w-full h-full"
                          />
                        ) : (
                          <span className="text-gray-400 text-lg">▶</span>
                        )}
                      </div>
                    </td>

                    <td className="px-5 py-3 font-pmedium">{video.name}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {selectedVideo && (
          <div className="rounded-2xl border border-primary/15 bg-primary/5 px-4 py-3">
            <p className="text-sm text-secondbrown">
              Selected job:{" "}
              <span className="font-psemibold">{selectedVideo.name}</span>
            </p>
          </div>
        )}

        <div className="h-px bg-gray-300 w-full" />

        <div className="flex flex-col gap-5">
          <button
            type="button"
            onClick={() => router.push("/camera-capture")}
            className="w-full rounded-xl min-h-[62px] flex justify-center items-center gap-2 bg-primary cursor-pointer transition-opacity duration-200 hover:opacity-90 active:bg-primary/90"
          >
            <Image src={icons.cameraWhite} alt="camera" width={22} height={22} />
            <span className="text-white font-pmedium text-sm">
              Record Video / Take Photo
            </span>
          </button>

          <button
            type="button"
            onClick={handleOpenGallery}
            className="w-full rounded-xl min-h-[62px] flex justify-center items-center gap-2 bg-secondary cursor-pointer transition-opacity duration-200 hover:opacity-90 active:bg-secondary/90"
          >
            <Image src={icons.image} alt="gallery" width={22} height={22} />
            <span className="text-white font-pmedium text-sm">
              Upload from Gallery
            </span>
          </button>

          <input
            ref={fileInputRef}
            type="file"
            accept="video/*,image/*"
            className="hidden"
            onChange={handleFileChange}
          />
        </div>
      </div>
    </>
  );
}