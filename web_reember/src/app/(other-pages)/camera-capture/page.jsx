"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

function ProcessingOverlay({ stage }) {
  const stageText = {
    uploading: "Uploading capture...",
    analyzing: "Analyzing detected items...",
    completed: "Processing completed",
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/30 flex items-center justify-center px-6">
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

export default function CameraCapturePage() {
  const router = useRouter();

  const [isRecording, setIsRecording] = useState(false);
  const [recordingSeconds, setRecordingSeconds] = useState(0);
  const [isProcessing, setIsProcessing] = useState(false);
  const [processingStage, setProcessingStage] = useState("uploading");

  useEffect(() => {
    if (!isRecording) return;

    const timer = setInterval(() => {
      setRecordingSeconds((prev) => prev + 1);
    }, 1000);

    return () => clearInterval(timer);
  }, [isRecording]);

  const formatTime = (value) => {
    const mins = String(Math.floor(value / 60)).padStart(2, "0");
    const secs = String(value % 60).padStart(2, "0");
    return `${mins}:${secs}`;
  };

  const handleCapture = () => {
    if (!isRecording) {
      setIsRecording(true);
      return;
    }

    setIsRecording(false);
    setIsProcessing(true);
    setProcessingStage("uploading");

    setTimeout(() => {
      setProcessingStage("analyzing");
    }, 900);

    setTimeout(() => {
      setProcessingStage("completed");
    }, 2100);

    setTimeout(() => {
      setIsProcessing(false);
      router.push("/recognition-results");
    }, 2700);
  };

  return (
    <>
      {isProcessing && <ProcessingOverlay stage={processingStage} />}

      <div className="min-h-[calc(100vh-2rem)] flex flex-col">
        <div className="flex items-center justify-between mb-4">
          <button
            type="button"
            onClick={() => router.push("/video-capturing")}
            className="flex items-center gap-2 text-secondbrown font-pmedium text-sm hover:opacity-70 transition bg-gray-100 cursor-pointer px-3 py-2 rounded-full"
          >
            <span className="text-lg">←</span>
          </button>

          <div className="text-sm font-psemibold text-secondbrown">
            {isRecording ? `Recording ${formatTime(recordingSeconds)}` : "Ready to Capture"}
          </div>

          <div className="w-10" />
        </div>

        <div className="flex-1 flex items-center justify-center">
          <div className="w-full max-w-md aspect-[9/16] rounded-[32px] border-2 border-primary/30 bg-gradient-to-b from-gray-200 to-gray-300 flex items-center justify-center relative overflow-hidden">
            <div className="text-gray-500 text-sm font-pmedium">
              Camera Preview
            </div>

            {isRecording && (
              <div className="absolute top-4 left-4 inline-flex items-center gap-2 rounded-full bg-red-500 text-white px-3 py-1 text-xs font-psemibold">
                <span className="w-2.5 h-2.5 rounded-full bg-white animate-pulse" />
                REC
              </div>
            )}
          </div>
        </div>

        <div className="pt-6 pb-4 flex items-center justify-center gap-6">
          <button
            type="button"
            onClick={() => router.push("/video-capturing")}
            className="text-secondbrown text-sm font-pmedium"
          >
            Cancel
          </button>

          <button
            type="button"
            onClick={handleCapture}
            className={`w-20 h-20 rounded-full border-4 flex items-center justify-center transition ${
              isRecording
                ? "bg-red-500 border-red-200"
                : "bg-white border-primary/30"
            }`}
          >
            <span
              className={`block ${
                isRecording ? "w-7 h-7 rounded-md bg-white" : "w-12 h-12 rounded-full bg-primary"
              }`}
            />
          </button>

          <button
            type="button"
            onClick={() => setRecordingSeconds(0)}
            className="text-secondbrown text-sm font-pmedium"
          >
            Reset
          </button>
        </div>
      </div>
    </>
  );
}