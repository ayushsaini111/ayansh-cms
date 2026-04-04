"use client";

import React, { useState, useEffect, useCallback, useRef } from "react";
import {
  Upload, X, Image as ImageIcon, Film, CheckCircle2,
  Replace, Clock, ArrowLeft, Sparkles, Play, Pause,
  FileImage, FileVideo,
} from "lucide-react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { uploadFile } from "@/utils/uploadFile";
import Button from "@/components/ui/Button";

export default function HeroPage() {
  const router = useRouter();

  const [hero, setHero] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // New file state
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [fileType, setFileType] = useState(null); // "image" | "video"

  // Video player ref
  const videoRef = useRef(null);
  const [isPlaying, setIsPlaying] = useState(false);

  const isEditing = !!hero;

  /* ── Fetch existing hero ── */
  useEffect(() => {
    (async () => {
      try {
        const res = await fetch("/api/hero");
        const data = await res.json();
        if (data && data.media) {
          setHero(data);
        }
      } catch (err) {
        console.error("Failed to fetch hero:", err);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  /* ── Handle file selection ── */
  const handleFileChange = useCallback((e) => {
    const selected = e.target.files?.[0];
    if (!selected) return;
    processFile(selected);
  }, []);

  const handleDrop = useCallback((e) => {
    e.preventDefault();
    const selected = e.dataTransfer.files?.[0];
    if (!selected) return;
    processFile(selected);
  }, []);

  const processFile = (selected) => {
    const isVideo = selected.type.startsWith("video/");
    const isImage = selected.type.startsWith("image/");

    if (!isVideo && !isImage) {
      setError("Please upload an image or video file");
      return;
    }

    // Size check: 10MB for image, 100MB for video
    const maxSize = isVideo ? 100 * 1024 * 1024 : 10 * 1024 * 1024;
    if (selected.size > maxSize) {
      setError(`File too large. Max ${isVideo ? "100MB" : "10MB"}`);
      return;
    }

    setFile(selected);
    setFileType(isVideo ? "video" : "image");
    setPreview(URL.createObjectURL(selected));
    setError("");
    setSuccess("");
  };

  const removeFile = useCallback(() => {
    if (preview) URL.revokeObjectURL(preview);
    setFile(null);
    setPreview(null);
    setFileType(null);
    setError("");
  }, [preview]);

  /* ── Submit ── */
  const onSubmit = async () => {
    if (!file) {
      setError("Please select an image or video");
      return;
    }

    setSubmitting(true);
    setError("");
    setSuccess("");

    try {
      const uploaded = await uploadFile(file);

      const method = isEditing ? "PUT" : "POST";
      const res = await fetch("/api/hero", {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          media: uploaded.url,
          mediaType: fileType,
        }),
      });

      if (!res.ok) throw new Error("Failed to save");

      const saved = await res.json();
      setHero(saved);
      removeFile();
      setSuccess(isEditing ? "Hero updated successfully!" : "Hero created successfully!");

      // Auto-clear success
      setTimeout(() => setSuccess(""), 4000);
    } catch (err) {
      console.error(err);
      setError("Something went wrong. Try again.");
    } finally {
      setSubmitting(false);
    }
  };

  /* ── Video play/pause ── */
  const toggleVideo = () => {
    if (!videoRef.current) return;
    if (isPlaying) {
      videoRef.current.pause();
    } else {
      videoRef.current.play().catch(() => {});
    }
    setIsPlaying(!isPlaying);
  };

  const fmtDate = (d) =>
    d
      ? new Date(d).toLocaleDateString("en-IN", {
          day: "numeric",
          month: "short",
          year: "numeric",
          hour: "2-digit",
          minute: "2-digit",
        })
      : "—";

  /* ═══════════ LOADING ═══════════ */
  if (loading) {
    return (
      <section className="min-h-screen bg-background px-3 py-4 sm:px-6 sm:py-8 md:px-s40 md:py-s40">
        <div className="max-w-2xl mx-auto space-y-6">
          <div className="h-8 w-48 bg-gray-100 rounded-r8 animate-pulse" />
          <div className="h-4 w-64 bg-gray-50 rounded-r8 animate-pulse" />
          <div className="aspect-video bg-gray-100 rounded-r24 animate-pulse" />
          <div className="h-12 w-full bg-gray-100 rounded-r16 animate-pulse" />
        </div>
      </section>
    );
  }

  return (
    <section className="min-h-screen bg-background px-3 py-4 sm:px-6 sm:py-8 md:px-s40 md:py-s40">
      <div className="max-w-2xl mx-auto space-y-6 sm:space-y-8">
        {/* ── Back ── */}
        <button
          onClick={() => router.back()}
          className="flex items-center gap-2 text-sm text-secondary hover:text-main transition-colors"
        >
          <ArrowLeft size={14} /> Back
        </button>

        {/* ── Header ── */}
        <div>
          <div className="flex items-center gap-2.5 mb-2">
            <div className="w-10 h-10 rounded-r16 bg-gradient-to-br from-primary-main to-primary-main/80 flex items-center justify-center shadow-sm">
              <Sparkles size={18} className="text-white" />
            </div>
            <div>
              <h1 className="heading-h3 sm:heading-h2 text-main">Hero Section</h1>
              <p className="caption text-secondary">
                {isEditing ? "Replace the hero media anytime" : "Upload your hero flyer or video"}
              </p>
            </div>
          </div>
        </div>

        {/* ── Current Hero Preview ── */}
        {hero && !file && (
          <div className="bg-white rounded-r24 border border-gray-100 overflow-hidden shadow-sm">
            {/* Status bar */}
            <div className="flex items-center justify-between px-4 sm:px-6 py-3 border-b border-gray-50 bg-gray-50/50">
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                <span className="caption font-semibold text-emerald-600">
                  Live on website
                </span>
              </div>

              <div className="flex items-center gap-3">
                <span
                  className={`caption px-2 py-0.5 rounded-full font-medium ${
                    hero.mediaType === "video"
                      ? "bg-violet-50 text-violet-600"
                      : "bg-blue-50 text-blue-600"
                  }`}
                >
                  {hero.mediaType === "video" ? (
                    <span className="flex items-center gap-1">
                      <Film size={10} /> Video
                    </span>
                  ) : (
                    <span className="flex items-center gap-1">
                      <FileImage size={10} /> Image
                    </span>
                  )}
                </span>

                <span className="caption text-secondary flex items-center gap-1">
                  <Clock size={10} />
                  {fmtDate(hero.updatedAt)}
                </span>
              </div>
            </div>

            {/* Media */}
            <div className="relative aspect-video bg-gray-900">
              {hero.mediaType === "video" ? (
                <>
                  <video
                    ref={videoRef}
                    src={hero.media}
                    className="w-full h-full object-cover"
                    muted
                    playsInline
                    loop
                    preload="metadata"
                    onPlay={() => setIsPlaying(true)}
                    onPause={() => setIsPlaying(false)}
                  />
                  {/* Play / Pause overlay */}
                  <button
                    onClick={toggleVideo}
                    className="absolute inset-0 flex items-center justify-center bg-black/0 hover:bg-black/20 transition-colors group"
                  >
                    <div className="w-14 h-14 rounded-full bg-white/90 backdrop-blur-sm flex items-center justify-center shadow-lg opacity-0 group-hover:opacity-100 transition-opacity">
                      {isPlaying ? (
                        <Pause size={20} className="text-main" />
                      ) : (
                        <Play size={20} className="text-main ml-0.5" />
                      )}
                    </div>
                  </button>
                </>
              ) : (
                <img
                  src={hero.media}
                  alt="Hero"
                  className="w-full h-full object-cover"
                />
              )}
            </div>
          </div>
        )}

        {/* ── Upload / Replace Area ── */}
        <div className="bg-white rounded-r24 border border-gray-100 p-4 sm:p-6 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <p className="text-sm font-semibold text-main flex items-center gap-2">
              {isEditing ? (
                <>
                  <Replace size={16} className="text-primary-main" />
                  Replace Media
                </>
              ) : (
                <>
                  <Upload size={16} className="text-primary-main" />
                  Upload Media
                </>
              )}
            </p>

            {file && (
              <span
                className={`caption px-2 py-0.5 rounded-full font-medium ${
                  fileType === "video"
                    ? "bg-violet-50 text-violet-600"
                    : "bg-blue-50 text-blue-600"
                }`}
              >
                {fileType === "video" ? (
                  <span className="flex items-center gap-1">
                    <FileVideo size={10} /> Video
                  </span>
                ) : (
                  <span className="flex items-center gap-1">
                    <FileImage size={10} /> Image
                  </span>
                )}
              </span>
            )}
          </div>

          {/* Preview of new file */}
          {preview ? (
            <div className="relative rounded-r16 overflow-hidden bg-gray-900">
              {fileType === "video" ? (
                <div className="relative aspect-video">
                  <video
                    src={preview}
                    className="w-full h-full object-cover"
                    muted
                    playsInline
                    preload="metadata"
                    controls
                  />
                </div>
              ) : (
                <div className="relative aspect-video">
                  <Image
                    src={preview}
                    alt="Preview"
                    fill
                    className="object-cover"
                  />
                </div>
              )}

              {/* Remove button */}
              <button
                onClick={removeFile}
                className="absolute top-3 right-3 w-8 h-8 bg-white/90 backdrop-blur-sm rounded-full flex items-center justify-center hover:bg-red-50 transition-colors shadow-sm"
              >
                <X size={14} className="text-red-500" />
              </button>

              {/* Ready badge */}
              <div className="absolute bottom-3 left-3 flex items-center gap-1.5 px-3 py-1.5 bg-white/90 backdrop-blur-sm rounded-r8 shadow-sm">
                <CheckCircle2 size={14} className="text-emerald-600" />
                <span className="text-xs font-medium text-main">
                  Ready to {isEditing ? "replace" : "upload"}
                </span>
              </div>
            </div>
          ) : (
            /* Drop zone */
            <label
              onDrop={handleDrop}
              onDragOver={(e) => e.preventDefault()}
              className="flex flex-col items-center justify-center aspect-video rounded-r16 border-2 border-dashed border-gray-200 cursor-pointer hover:border-primary-main/40 hover:bg-primary-main/[0.02] transition-all"
            >
              <div className="w-16 h-16 rounded-full bg-gray-50 flex items-center justify-center mb-4">
                <div className="relative">
                  <ImageIcon size={22} className="text-gray-400" />
                  <Film
                    size={14}
                    className="text-gray-300 absolute -bottom-1 -right-2"
                  />
                </div>
              </div>

              <p className="text-sm font-medium text-main mb-1">
                {isEditing
                  ? "Drop new file here or click to browse"
                  : "Drop image or video here"}
              </p>

              <p className="text-[10px] sm:caption text-secondary mb-4">
                Image (JPG, PNG, WebP — max 10MB) or Video (MP4, WebM — max
                100MB)
              </p>

              {/* Format hints */}
              <div className="flex items-center gap-2">
                <span className="caption px-2.5 py-1 rounded-full bg-blue-50 text-blue-500 font-medium flex items-center gap-1">
                  <FileImage size={10} /> Image
                </span>
                <span className="caption text-secondary">or</span>
                <span className="caption px-2.5 py-1 rounded-full bg-violet-50 text-violet-500 font-medium flex items-center gap-1">
                  <FileVideo size={10} /> Video
                </span>
              </div>

              <input
                type="file"
                accept="image/*,video/*"
                onChange={handleFileChange}
                className="hidden"
              />
            </label>
          )}
        </div>

        {/* ── Error ── */}
        {error && (
          <p className="text-sm text-red-500 bg-red-50 px-4 py-2.5 rounded-r8 border border-red-100">
            {error}
          </p>
        )}

        {/* ── Success ── */}
        {success && (
          <div className="flex items-center gap-2 px-4 py-2.5 bg-emerald-50 border border-emerald-100 rounded-r8">
            <CheckCircle2 size={14} className="text-emerald-600 shrink-0" />
            <p className="text-sm text-emerald-700 font-medium">{success}</p>
          </div>
        )}

        {/* ── Submit ── */}
        {file && (
          <div className="flex flex-col-reverse sm:flex-row justify-end gap-2 sm:gap-3">
            <button
              onClick={removeFile}
              className="px-6 py-3 rounded-r16 border border-gray-200 text-sm text-secondary hover:bg-gray-50 transition-colors text-center"
            >
              Cancel
            </button>
            <Button onClick={onSubmit} isLoading={submitting}>
              {submitting
                ? "Uploading..."
                : isEditing
                ? "Replace Hero"
                : "Set Hero"}
            </Button>
          </div>
        )}

        {/* ── Info card (when no new file is selected) ── */}
        {!file && hero && (
          <div className="bg-gray-50/50 rounded-r16 border border-gray-100 p-4 sm:p-5">
            <p className="text-sm font-medium text-main mb-2">How it works</p>
            <ul className="space-y-2">
              {[
                "Upload a new image or video to replace the current hero",
                "The change will reflect on your website immediately",
                "Both flyer images and promotional videos are supported",
                "Previous media is replaced — only one hero at a time",
              ].map((text, i) => (
                <li
                  key={i}
                  className="flex items-start gap-2 caption text-secondary"
                >
                  <CheckCircle2
                    size={12}
                    className="text-primary-main shrink-0 mt-0.5"
                  />
                  {text}
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </section>
  );
}