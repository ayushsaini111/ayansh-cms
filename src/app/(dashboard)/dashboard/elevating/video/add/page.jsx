"use client";
import React, { useState, useRef } from "react";
import { useRouter } from "next/navigation";
import { uploadFile } from "@/utils/uploadFile";
import { compressVideo } from "@/utils/compressVideo";
import { Upload, X, Film, CheckCircle2, Loader2, ArrowLeft, ChevronRight } from "lucide-react";

const MAX_COUNT = 10;
const TEN_MB = 10 * 1024 * 1024;

function formatMB(bytes) {
  return (bytes / (1024 * 1024)).toFixed(1) + " MB";
}

export default function AddVideoPage() {
  const router = useRouter();
  const inputRef = useRef(null);
  const [videos, setVideos] = useState([]);
  const [queue, setQueue] = useState([]);
  const [isDragging, setIsDragging] = useState(false);

  const addToQueue = (files) => {
    const remaining = MAX_COUNT - videos.length - queue.length;
    const valid = Array.from(files).slice(0, remaining).filter(f => f.type.startsWith("video/"));
    const items = valid.map(f => ({
      id: crypto.randomUUID(),
      file: f,
      preview: URL.createObjectURL(f),
      status: "idle",
      progress: 0,
      compressed: false,
      originalSize: f.size,
      finalSize: f.size,
      error: null,
    }));
    setQueue(prev => [...prev, ...items]);
  };

  const update = (id, patch) => setQueue(prev => prev.map(q => q.id === id ? { ...q, ...patch } : q));

  const removeFromQueue = (id) => {
    setQueue(prev => {
      const item = prev.find(q => q.id === id);
      if (item?.preview) URL.revokeObjectURL(item.preview);
      return prev.filter(q => q.id !== id);
    });
  };

  const uploadOne = async (item) => {
    let fileToUpload = item.file;

    if (item.file.size > TEN_MB) {
      update(item.id, { status: "compressing", progress: 0 });
      try {
        fileToUpload = await compressVideo(item.file, ({ stage, pct }) => {
          if (stage === "compressing") update(item.id, { progress: pct });
        });
        if (fileToUpload.size === 0) throw new Error("Compression gave empty file");
        update(item.id, { compressed: true, finalSize: fileToUpload.size });
      } catch (err) {
        update(item.id, { status: "error", error: err.message });
        return;
      }
    }

    update(item.id, { status: "uploading", progress: 0 });
    try {
      const res = await uploadFile(fileToUpload);
      await fetch("/api/videos", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ video: res.url, public_id: res.public_id }),
      });
      setVideos(prev => [...prev, res.url]);
      update(item.id, { status: "done", progress: 100 });
      setTimeout(() => removeFromQueue(item.id), 1500);
    } catch (err) {
      update(item.id, { status: "error", error: err.message || "Upload failed" });
    }
  };

  const uploadAll = async () => {
    const idle = queue.filter(q => q.status === "idle" || q.status === "error");
    for (const item of idle) await uploadOne(item);
    // navigate after all done
    setTimeout(() => router.push("/dashboard/elevating/video"), 800);
  };

  const idleCount = queue.filter(q => q.status === "idle").length;
  const allDone = queue.length > 0 && queue.every(q => q.status === "done");

  return (
    <section className="min-h-screen rounded-r24 bg-background p-s24 md:p-s40">
      <div className="max-w-4xl mx-auto space-y-s32">

        {/* HEADER */}
        <div className="flex items-center gap-s16">
          <button
            onClick={() => router.push("/dashboard/elevating/video")}
            className="w-10 h-10 rounded-r16 border border-secondary-main flex items-center justify-center hover:bg-secondary-main transition-colors"
          >
            <ArrowLeft size={18} className="text-secondary" />
          </button>
          <div>
            <p className="caption text-secondary uppercase tracking-widest">Media</p>
            <h1 className="heading-h4 text-main">Upload Videos</h1>
          </div>
        </div>

        
        {/* DROP ZONE */}
        {(videos.length + queue.length) < MAX_COUNT && (
          <div
            className={`border-2 border-dashed rounded-r24 p-s48 text-center cursor-pointer transition-all ${
              isDragging ? "border-primary-main bg-primary-light" : "border-secondary-main hover:border-primary-main hover:bg-primary-light/30"
            }`}
            onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={(e) => { e.preventDefault(); setIsDragging(false); addToQueue(e.dataTransfer.files); }}
            onClick={() => inputRef.current?.click()}
          >
            <input ref={inputRef} type="file" accept="video/*" multiple className="hidden"
              onChange={(e) => { addToQueue(e.target.files); e.target.value = ""; }} />
            <div className="flex flex-col items-center gap-s16">
              <div className="w-16 h-16 rounded-r24 bg-primary-light flex items-center justify-center">
                <Upload size={28} className="text-primary-main" />
              </div>
              <div>
                <p className="heading-h6 text-main">Drop videos here</p>
                <p className="body-default text-secondary mt-1">MP4, MOV, AVI, WebM · Videos over 10 MB auto-compressed</p>
              </div>
            </div>
          </div>
        )}

        {/* QUEUE */}
        {queue.length > 0 && (
          <div className="space-y-s16">
            <div className="flex justify-between items-center">
              <h2 className="heading-h6 text-main">Queue ({queue.length})</h2>
              {idleCount > 0 && (
                <button onClick={uploadAll}
                  className="flex items-center gap-s8 bg-primary-main cursor-pointer text-white px-s24 py-s8 rounded-r16 body-default font-medium hover:opacity-90 transition-opacity">
                  Upload All <ChevronRight size={16} />
                </button>
              )}
            </div>

            {queue.map(item => (
              <div key={item.id} className="bg-secondary-main rounded-r24 p-s16 flex gap-s16 items-start">
                <video src={item.preview} className="w-40 h-32 object-cover rounded-r16 flex-shrink-0 bg-foreground" />
                <div className="flex-1 min-w-0">
                  <div className="flex justify-between gap-s8">
                    <p className="body-default font-medium text-main truncate">{item.file.name}</p>
                    {item.status !== "done"
                      ? <button onClick={() => removeFromQueue(item.id)} className="text-secondary hover:text-red-500 flex-shrink-0 transition-colors"><X size={15} /></button>
                      : <CheckCircle2 size={16} className="text-primary-main flex-shrink-0" />}
                  </div>
                  <p className="caption text-secondary mt-1">
                    {item.compressed
                      ? `${formatMB(item.originalSize)} → ${formatMB(item.finalSize)} compressed`
                      : formatMB(item.originalSize)}
                    {item.file.size > TEN_MB && !item.compressed && item.status === "idle" &&
                      <span className="ml-2 text-amber-600">· will compress</span>}
                  </p>

                  {(item.status === "compressing" || item.status === "uploading") && (
                    <div className="mt-s8 h-1.5 bg-background rounded-full overflow-hidden">
                      <div className="h-full rounded-full transition-all duration-300"
                        style={{
                          width: `${item.progress}%`,
                          background: item.status === "compressing" ? "#f59e0b" : "var(--primary-main)"
                        }} />
                    </div>
                  )}

                  <div className="flex items-center gap-s8 mt-s32">
                    {/* Status badge */}
                    {item.status === "idle" && <span className="caption px-s8 py-1 rounded-full bg-background text-secondary">Ready</span>}
                    {item.status === "compressing" && <span className="caption px-s8 py-1 rounded-full bg-amber-100 text-amber-700">Compressing {item.progress}%</span>}
                    {item.status === "uploading" && <span className="caption px-s8 py-1 rounded-full bg-primary-light text-primary-main">Uploading</span>}
                    {item.status === "done" && <span className="caption px-s8 py-1 rounded-full bg-primary-light text-primary-main">Done ✓</span>}
                    {item.status === "error" && <span className="caption px-s8 py-1 rounded-full bg-red-100 text-red-600">{item.error}</span>}

                    {(item.status === "idle" || item.status === "error") && (
                      <button onClick={() => uploadOne(item)} className="caption text-primary-main font-medium hover:underline">Upload</button>
                    )}
                    {(item.status === "compressing" || item.status === "uploading") && (
                      <Loader2 size={13} className="animate-spin text-secondary" />
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* NAVIGATE after done */}
        {allDone && (
          <div className="text-center">
            <button onClick={() => router.push("/dashboard/elevating/video")}
              className="bg-primary-main text-white px-s40 py-s16 rounded-r24 heading-h6 hover:opacity-90 transition-opacity">
              Done — View All Videos →
            </button>
          </div>
        )}

        {/* EMPTY STATE */}
        {videos.length === 0 && queue.length === 0 && (
          <div className="text-center py-s40 text-secondary flex flex-col items-center gap-s8">
            <Film size={36} className="text-secondary-main" />
            <p className="body-default">Select videos above to get started</p>
          </div>
        )}
      </div>
    </section>
  );
}