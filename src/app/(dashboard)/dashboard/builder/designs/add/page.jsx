"use client";
import React, { useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { uploadFile } from "@/utils/uploadFile";
import {
  ArrowLeft, X, Paintbrush, Building2,
  CheckCircle2, ImagePlus,
} from "lucide-react";
import Image from "next/image";
import Button from "@/components/ui/Button";

export default function AddDesignPage() {
  const router = useRouter();

  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [category, setCategory] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const handleImageChange = useCallback((e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setImageFile(file);
    setImagePreview(URL.createObjectURL(file));
    setError("");
  }, []);

  const handleDrop = useCallback((e) => {
    e.preventDefault();
    const file = e.dataTransfer.files?.[0];
    if (!file || !file.type.startsWith("image/")) return;
    setImageFile(file);
    setImagePreview(URL.createObjectURL(file));
    setError("");
  }, []);

  const removeImage = useCallback(() => {
    setImageFile(null);
    setImagePreview(null);
  }, []);

  const onSubmit = async () => {
    if (!imageFile) {
      setError("Please upload an image");
      return;
    }
    if (!category) {
      setError("Please select a category");
      return;
    }

    try {
      setSubmitting(true);
      setError("");

      const uploaded = await uploadFile(imageFile);

      const res = await fetch("/api/designs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          image: uploaded.url,
          category,
        }),
      });

      if (!res.ok) throw new Error("Failed");
      router.push("/dashboard/builder/designs");
    } catch (err) {
      console.error(err);
      setError("Something went wrong. Try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="min-h-screen bg-background rounded-r24 px-3 py-4 sm:px-6 sm:py-8 md:px-s40 md:py-s40">
      <div className="max-w-xl mx-auto">
        <button
          onClick={() => router.back()}
          className="flex items-center gap-2 text-sm text-secondary hover:text-main transition-colors mb-5 sm:mb-6"
        >
          <ArrowLeft size={14} /> Back
        </button>

        <h1 className="heading-h3 sm:heading-h2 text-main mb-6 sm:mb-s32">
          Upload Design
        </h1>

        <div className="space-y-4 sm:space-y-s24">
          {/* ── IMAGE UPLOAD ── */}
          <div className="bg-white rounded-r16 sm:rounded-r24 border border-gray-100 p-4 sm:p-s24">
            <p className="text-sm font-medium text-main mb-3 sm:mb-4">
              Design Image *
            </p>

            {imagePreview ? (
              <div className="relative rounded-r16 overflow-hidden aspect-[4/3] bg-gray-100">
                <Image
                  src={imagePreview}
                  alt="Preview"
                  fill
                  className="object-cover"
                />
                <button
                  onClick={removeImage}
                  className="absolute top-2 right-2 sm:top-3 sm:right-3 w-8 h-8 bg-white/90 backdrop-blur-sm rounded-full flex items-center justify-center hover:bg-red-50 transition-colors"
                >
                  <X size={14} className="text-red-500" />
                </button>
                <div className="absolute bottom-2 left-2 sm:bottom-3 sm:left-3 flex items-center gap-1.5 px-2.5 py-1 bg-white/90 backdrop-blur-sm rounded-r8">
                  <CheckCircle2 size={12} className="text-emerald-600" />
                  <span className="text-[10px] sm:text-xs font-medium text-main">
                    Ready
                  </span>
                </div>
              </div>
            ) : (
              <label
                onDrop={handleDrop}
                onDragOver={(e) => e.preventDefault()}
                className="flex flex-col items-center justify-center aspect-[4/3] rounded-r16 border-2 border-dashed border-gray-200 cursor-pointer hover:border-primary-main/40 hover:bg-primary-main/[0.02] transition-all"
              >
                <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-full bg-gray-50 flex items-center justify-center mb-3 sm:mb-4">
                  <ImagePlus size={22} className="text-gray-400" />
                </div>
                <p className="text-sm font-medium text-main mb-1">
                  Drop image here or click to upload
                </p>
                <p className="text-[10px] sm:caption text-secondary">
                  JPG, PNG, WebP — max 10MB
                </p>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageChange}
                  className="hidden"
                />
              </label>
            )}
          </div>

          {/* ── CATEGORY ── */}
          <div className="bg-white rounded-r16 sm:rounded-r24 border border-gray-100 p-4 sm:p-s24">
            <p className="text-sm font-medium text-main mb-3 sm:mb-4">
              Category *
            </p>

            <div className="grid grid-cols-2 gap-2.5 sm:gap-3">
              <label
                className={`relative flex flex-col items-center gap-2 sm:gap-3 p-4 sm:p-6 rounded-r16 border-2 cursor-pointer transition-all duration-200 ${
                  category === "interior"
                    ? "border-violet-500 bg-violet-50/50 ring-2 ring-violet-500/20"
                    : "border-gray-200 hover:border-gray-300 bg-white"
                }`}
              >
                <input
                  type="radio"
                  name="category"
                  value="interior"
                  checked={category === "interior"}
                  onChange={(e) => {
                    setCategory(e.target.value);
                    setError("");
                  }}
                  className="sr-only"
                />
                <div
                  className={`w-12 h-12 sm:w-14 sm:h-14 rounded-full flex items-center justify-center ${
                    category === "interior" ? "bg-violet-100" : "bg-gray-100"
                  }`}
                >
                  <Paintbrush
                    size={20}
                    className={
                      category === "interior"
                        ? "text-violet-600"
                        : "text-gray-400"
                    }
                  />
                </div>
                <div className="text-center">
                  <p
                    className={`text-sm font-semibold ${
                      category === "interior" ? "text-violet-700" : "text-main"
                    }`}
                  >
                    Interior
                  </p>
                  <p className="text-[10px] sm:caption text-secondary mt-0.5">
                    Indoor designs
                  </p>
                </div>
                <div
                  className={`absolute top-2.5 right-2.5 sm:top-3 sm:right-3 w-4 h-4 sm:w-5 sm:h-5 rounded-full border-2 flex items-center justify-center ${
                    category === "interior"
                      ? "border-violet-500"
                      : "border-gray-300"
                  }`}
                >
                  {category === "interior" && (
                    <div className="w-2 h-2 sm:w-2.5 sm:h-2.5 rounded-full bg-violet-500" />
                  )}
                </div>
              </label>

              <label
                className={`relative flex flex-col items-center gap-2 sm:gap-3 p-4 sm:p-6 rounded-r16 border-2 cursor-pointer transition-all duration-200 ${
                  category === "exterior"
                    ? "border-sky-500 bg-sky-50/50 ring-2 ring-sky-500/20"
                    : "border-gray-200 hover:border-gray-300 bg-white"
                }`}
              >
                <input
                  type="radio"
                  name="category"
                  value="exterior"
                  checked={category === "exterior"}
                  onChange={(e) => {
                    setCategory(e.target.value);
                    setError("");
                  }}
                  className="sr-only"
                />
                <div
                  className={`w-12 h-12 sm:w-14 sm:h-14 rounded-full flex items-center justify-center ${
                    category === "exterior" ? "bg-sky-100" : "bg-gray-100"
                  }`}
                >
                  <Building2
                    size={20}
                    className={
                      category === "exterior"
                        ? "text-sky-600"
                        : "text-gray-400"
                    }
                  />
                </div>
                <div className="text-center">
                  <p
                    className={`text-sm font-semibold ${
                      category === "exterior" ? "text-sky-700" : "text-main"
                    }`}
                  >
                    Exterior
                  </p>
                  <p className="text-[10px] sm:caption text-secondary mt-0.5">
                    Outdoor designs
                  </p>
                </div>
                <div
                  className={`absolute top-2.5 right-2.5 sm:top-3 sm:right-3 w-4 h-4 sm:w-5 sm:h-5 rounded-full border-2 flex items-center justify-center ${
                    category === "exterior"
                      ? "border-sky-500"
                      : "border-gray-300"
                  }`}
                >
                  {category === "exterior" && (
                    <div className="w-2 h-2 sm:w-2.5 sm:h-2.5 rounded-full bg-sky-500" />
                  )}
                </div>
              </label>
            </div>
          </div>

          {/* ── ERROR ── */}
          {error && (
            <p className="text-sm text-red-500 bg-red-50 px-4 py-2.5 rounded-r8 border border-red-100">
              {error}
            </p>
          )}

          {/* ── ACTIONS ── */}
          <div className="flex flex-col-reverse sm:flex-row justify-end gap-2 sm:gap-3">
            <button
              onClick={() => router.back()}
              className="px-6 py-3 rounded-r16 border border-gray-200 text-sm text-secondary hover:bg-gray-50 transition-colors text-center"
            >
              Cancel
            </button>
            <Button onClick={onSubmit} isLoading={submitting}>
              {submitting ? "Uploading..." : "Upload Design"}
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}