"use client";
import React, { useEffect, useState, useRef } from "react";
import { useRouter, useParams } from "next/navigation";
import { ArrowLeft, Upload, Loader2, CheckCircle2, Film } from "lucide-react";
import { uploadFile } from "@/utils/uploadFile";
import { compressVideo } from "@/utils/compressVideo";

const TEN_MB = 10 * 1024 * 1024;

function formatMB(bytes) {
  return (bytes / (1024 * 1024)).toFixed(1) + " MB";
}

export default function EditVideoPage() {
  const router = useRouter();
  const { id } = useParams();
  const inputRef = useRef(null);

  const [item, setItem] = useState(null);     // existing DB record
  const [loading, setLoading] = useState(true);
  const [newFile, setNewFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [status, setStatus] = useState("idle"); // idle | compressing | uploading | done
  const [progress, setProgress] = useState(0);
  const [compressedSize, setCompressedSize] = useState(null);

  /* ── Fetch existing record ── */
  useEffect(() => {
    const load = async () => {
      try {
        const res = await fetch("/api/videos");
        const all = await res.json();
        const found = all.find(v => v._id === id);
        setItem(found || null);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [id]);

  const handleFileSelect = (file) => {
    if (!file) return;
    setNewFile(file);
    if (preview) URL.revokeObjectURL(preview);
    setPreview(URL.createObjectURL(file));
    setStatus("idle");
    setCompressedSize(null);
  };

  const handleSave = async () => {
    if (!newFile || !item) return;
    let fileToUpload = newFile;

    // Compress if > 10 MB
    if (newFile.size > TEN_MB) {
      setStatus("compressing");
      setProgress(0);
      try {
        fileToUpload = await compressVideo(newFile, ({ stage, pct }) => {
          if (stage === "compressing") setProgress(pct);
        });
        setCompressedSize(fileToUpload.size);
      } catch (err) {
        alert("Compression failed: " + err.message);
        setStatus("idle");
        return;
      }
    }

    setStatus("uploading");
    try {
      const res = await uploadFile(fileToUpload);

      await fetch("/api/videos", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: item._id,
          url: res.url,
          public_id: res.public_id,
          old_public_id: item.public_id, // ← delete old from Cloudinary
        }),
      });

      setStatus("done");
      setTimeout(() => router.push("/dashboard/elevating/video"), 1200);
    } catch (err) {
      alert("Upload failed: " + err.message);
      setStatus("idle");
    }
  };

  const busy = status === "compressing" || status === "uploading";

 

  if (!item) {
    return (
      <div className="min-h-screen bg-background flex flex-col items-center justify-center gap-s16">
        <Film size={40} className="text-secondary" />
        <p className="heading-h5 text-secondary">Video not found</p>
        <button onClick={() => router.push("/dashboard/elevating/video")}
          className="bg-primary-main text-white px-s24 py-s16 rounded-r16 body-default font-medium">
          Back to Videos
        </button>
      </div>
    );
  }

  return (
    <section className="min-h-screen bg-background p-s24 md:p-s40 rounded-r24">
      <div className="max-w-3xl mx-auto space-y-s32">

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
            <h1 className="heading-h4 text-main">Edit Video</h1>
          </div>
        </div>

        {/* CURRENT VIDEO */}
        <div className="space-y-s8">
          <p className="caption text-secondary uppercase tracking-widest">Current Video</p>
          <div className="rounded-r24 overflow-hidden bg-secondary-main">
            <video
              src={item.url}
              controls
              preload="metadata"
              className="w-full h-56 object-cover"
            />
          </div>
          <p className="caption text-secondary">
            Uploaded {new Date(item.createdAt).toLocaleDateString("en-IN", {
              day: "numeric", month: "long", year: "numeric",
            })}
          </p>
        </div>

        {/* NEW VIDEO PICKER */}
        <div className="space-y-s8">
          <p className="caption text-secondary uppercase tracking-widest">Replace With</p>

          {!preview ? (
            <label
              className="flex flex-col items-center justify-center h-48 rounded-r24 border-2 border-dashed border-secondary-main hover:border-primary-main hover:bg-primary-light/20 cursor-pointer transition-all"
              onClick={() => inputRef.current?.click()}
            >
              <input
                ref={inputRef}
                type="file"
                accept="video/*"
                className="hidden"
                onChange={(e) => handleFileSelect(e.target.files[0])}
              />
              <Upload size={28} className="text-secondary mb-s8" />
              <p className="body-default text-secondary font-medium">Click to select new video</p>
              <p className="caption text-secondary mt-1">Videos over 10 MB auto-compressed</p>
            </label>
          ) : (
            <div className="space-y-s8">
              <div className="rounded-r24 overflow-hidden bg-secondary-main relative">
                <video src={preview} controls className="w-full h-48 object-cover" />
              </div>

              {/* File info */}
              <div className="flex items-center justify-between px-s8">
                <div>
                  <p className="body-default text-main font-medium">{newFile.name}</p>
                  <p className="caption text-secondary">
                    {formatMB(newFile.size)}
                    {newFile.size > TEN_MB && status === "idle" && (
                      <span className="ml-2 text-amber-600">· will be compressed</span>
                    )}
                    {compressedSize && (
                      <span className="ml-2 text-primary-main">
                        → {formatMB(compressedSize)} after compression
                      </span>
                    )}
                  </p>
                </div>
                {status === "idle" && (
                  <button
                    onClick={() => { setNewFile(null); setPreview(null); setCompressedSize(null); }}
                    className="caption text-secondary hover:text-red-500 transition-colors"
                  >
                    Change
                  </button>
                )}
              </div>
            </div>
          )}
        </div>

        {/* PROGRESS */}
        {(status === "compressing" || status === "uploading") && (
          <div className="space-y-s8 p-s16 bg-secondary-main rounded-r16">
            <div className="flex justify-between">
              <p className="body-default font-medium text-main">
                {status === "compressing" ? `Compressing… ${progress}%` : "Uploading to cloud…"}
              </p>
              <Loader2 size={16} className="animate-spin text-primary-main" />
            </div>
            <div className="h-2 bg-background rounded-full overflow-hidden">
              <div
                className="h-full rounded-full transition-all duration-300"
                style={{
                  width: status === "compressing" ? `${progress}%` : "100%",
                  background: status === "compressing" ? "#f59e0b" : "var(--primary-main)",
                  animation: status === "uploading" ? "pulse 1.5s ease-in-out infinite" : "none",
                }}
              />
            </div>
            {status === "compressing" && (
              <p className="caption text-secondary">
                Playing video through browser compressor — takes ~1× video duration
              </p>
            )}
          </div>
        )}

        {/* DONE */}
        {status === "done" && (
          <div className="flex items-center gap-s8 p-s16 bg-primary-light rounded-r16">
            <CheckCircle2 size={20} className="text-primary-main" />
            <p className="body-default text-primary-main font-medium">Replaced successfully! Redirecting…</p>
          </div>
        )}

        {/* ACTIONS */}
        <div className="flex gap-s16 pt-s8">
          <button
            onClick={() => router.push("/dashboard/elevating/video")}
            disabled={busy}
            className="flex-1 py-s16 rounded-r16 border border-secondary-main body-default text-secondary hover:bg-secondary-main transition-colors disabled:opacity-40"
          >
            Cancel
          </button>
          <button
            onClick={handleSave}
            disabled={!newFile || busy || status === "done"}
            className="flex-1 py-s16 rounded-r16 bg-primary-main text-white body-default font-medium hover:opacity-90 transition-opacity disabled:opacity-40 disabled:cursor-not-allowed"
          >
            {status === "compressing" ? "Compressing…"
              : status === "uploading" ? "Uploading…"
              : status === "done" ? "Done ✓"
              : "Save Changes"}
          </button>
        </div>

        {/* COMPRESSION NOTE */}
        {newFile && newFile.size > TEN_MB && status === "idle" && (
          <p className="caption text-secondary text-center pb-s8">
            ⚡ Browser compression runs at realtime speed — a 2-min video takes ~2 min.
            For faster uploads, trim your video before selecting.
          </p>
        )}
      </div>
    </section>
  );
}