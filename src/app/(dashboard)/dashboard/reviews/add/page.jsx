"use client";
import React, { useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { uploadFile } from "@/utils/uploadFile";
import { ArrowLeft, Star, Loader2, Upload, X } from "lucide-react";
import Image from "next/image";
import Button from "@/components/ui/Button";

const inputCls =
  "w-full border border-gray-200 rounded-r16 px-4 py-3.5 text-sm bg-white placeholder:text-gray-400 focus:ring-2 focus:ring-primary-main/20 focus:border-primary-main outline-none transition-all";

const labelCls = "text-sm font-medium text-main mb-1.5 block";

export default function AddReviewPage() {
  const router = useRouter();
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [rating, setRating] = useState(5);
  const [hoverRating, setHoverRating] = useState(0);
  const [showOnFrontend, setShowOnFrontend] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm();

  const handleImageChange = useCallback((e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setImageFile(file);
    setImagePreview(URL.createObjectURL(file));
  }, []);

  const removeImage = useCallback(() => {
    setImageFile(null);
    setImagePreview(null);
  }, []);

  const onSubmit = async (data) => {
    if (!imageFile) return alert("Profile image is required");

    try {
      setSubmitting(true);
      const uploaded = await uploadFile(imageFile);

      const res = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: data.name.trim(),
          designation: data.designation.trim(),
          reviewText: data.reviewText.trim(),
          profileImage: uploaded.url,
          rating,
          showOnFrontend,
        }),
      });

      if (!res.ok) throw new Error("Failed");
      router.push("/dashboard/reviews");
    } catch (err) {
      console.error(err);
      alert("Something went wrong");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="min-h-screen bg-background px-4 py-6 sm:px-6 sm:py-8 md:px-s40 md:py-s40">
      <div className="max-w-2xl mx-auto">
        <button
          onClick={() => router.back()}
          className="flex items-center gap-2 text-sm text-secondary hover:text-main transition-colors mb-6"
        >
          <ArrowLeft size={14} /> Back
        </button>

        <h1 className="heading-h2 text-main mb-s32">Add Review</h1>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-s24">
          {/* ── Profile Image ── */}
          <div className="bg-white rounded-r24 border border-gray-100 p-s24">
            <label className={labelCls}>Profile Image *</label>

            {imagePreview ? (
              <div className="relative w-24 h-24 rounded-full overflow-hidden border-2 border-primary-main/20">
                <Image
                  src={imagePreview}
                  alt="Preview"
                  fill
                  className="object-cover"
                />
                <button
                  type="button"
                  onClick={removeImage}
                  className="absolute -top-1 -right-1 w-6 h-6 bg-red-500 text-white rounded-full flex items-center justify-center"
                >
                  <X size={12} />
                </button>
              </div>
            ) : (
              <label className="flex flex-col items-center justify-center w-24 h-24 rounded-full border-2 border-dashed border-gray-300 cursor-pointer hover:border-primary-main/40 transition-colors bg-gray-50">
                <Upload size={18} className="text-gray-400 mb-1" />
                <span className="text-[10px] text-gray-400">Upload</span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageChange}
                  className="hidden"
                />
              </label>
            )}
          </div>

          {/* ── Details ── */}
          <div className="bg-white rounded-r24 border border-gray-100 p-s24 space-y-s16">
            <div>
              <label className={labelCls}>Full Name *</label>
              <input
                {...register("name", {
                  required: "Name is required",
                  minLength: { value: 2, message: "Min 2 characters" },
                })}
                className={inputCls}
                placeholder="John Doe"
              />
              {errors.name && (
                <p className="text-red-500 text-xs mt-1">
                  {errors.name.message}
                </p>
              )}
            </div>

            <div>
              <label className={labelCls}>Designation *</label>
              <input
                {...register("designation", {
                  required: "Designation is required",
                })}
                className={inputCls}
                placeholder="CEO, Acme Corp"
              />
              {errors.designation && (
                <p className="text-red-500 text-xs mt-1">
                  {errors.designation.message}
                </p>
              )}
            </div>
          </div>

          {/* ── Rating ── */}
          <div className="bg-white rounded-r24 border border-gray-100 p-s24">
            <label className={labelCls}>Rating</label>
            <div className="flex items-center gap-1 mt-1">
              {[1, 2, 3, 4, 5].map((i) => (
                <button
                  key={i}
                  type="button"
                  onMouseEnter={() => setHoverRating(i)}
                  onMouseLeave={() => setHoverRating(0)}
                  onClick={() => setRating(i)}
                  className="p-1 transition-transform hover:scale-110"
                >
                  <Star
                    size={24}
                    className={
                      i <= (hoverRating || rating)
                        ? "text-amber-400 fill-amber-400"
                        : "text-gray-200"
                    }
                  />
                </button>
              ))}
              <span className="ml-2 caption text-secondary">{rating}/5</span>
            </div>
          </div>

          {/* ── Review Text ── */}
          <div className="bg-white rounded-r24 border border-gray-100 p-s24">
            <label className={labelCls}>Review Text *</label>
            <textarea
              {...register("reviewText", {
                required: "Review text is required",
                minLength: { value: 10, message: "Min 10 characters" },
                maxLength: { value: 500, message: "Max 500 characters" },
              })}
              rows={4}
              className={`${inputCls} resize-none`}
              placeholder="Write the testimonial..."
            />
            {errors.reviewText && (
              <p className="text-red-500 text-xs mt-1">
                {errors.reviewText.message}
              </p>
            )}
          </div>

          {/* ── Visibility ── */}
          <div className="bg-white rounded-r24 border border-gray-100 p-s24">
            <label className={labelCls}>Visibility</label>
            <div className="flex items-center gap-3 mt-1">
              <button
                type="button"
                onClick={() => setShowOnFrontend((v) => !v)}
                className={`relative w-11 h-6 rounded-full transition-colors ${
                  showOnFrontend ? "bg-primary-main" : "bg-gray-300"
                }`}
              >
                <span
                  className={`absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full shadow-sm transition-transform ${
                    showOnFrontend ? "translate-x-5" : ""
                  }`}
                />
              </button>
              <span className="text-sm text-secondary">
                {showOnFrontend ? "Visible on website" : "Hidden"}
              </span>
            </div>
          </div>

          {/* ── Submit ── */}
          <div className="flex justify-end gap-3">
            <button
              type="button"
              onClick={() => router.back()}
              className="px-6 py-3 rounded-r16 border border-gray-200 text-sm text-secondary hover:bg-gray-50"
            >
              Cancel
            </button>
            <Button type="submit" isLoading={submitting} className="px-8 py-3 rounded-r16">
              {submitting ? "Adding..." : "Add Review"}
            </Button>
          </div>
        </form>
      </div>
    </section>
  );
}