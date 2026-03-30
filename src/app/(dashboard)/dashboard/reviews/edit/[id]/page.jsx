"use client";
import React, { useEffect, useState, useCallback } from "react";
import { useParams, useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { uploadFile } from "@/utils/uploadFile";
import { ArrowLeft, Star, X, Upload } from "lucide-react";
import Image from "next/image";
import Button from "@/components/ui/Button";

const inputCls =
  "w-full border border-gray-200 rounded-r16 px-4 py-3.5 text-sm bg-white placeholder:text-gray-400 focus:ring-2 focus:ring-primary-main/20 focus:border-primary-main outline-none transition-all";

const labelCls = "text-sm font-medium text-main mb-1.5 block";

export default function EditReviewPage() {
  const { id } = useParams();
  const router = useRouter();

  const [existing, setExisting] = useState(null);
  const [fetching, setFetching] = useState(true);
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [rating, setRating] = useState(5);
  const [hoverRating, setHoverRating] = useState(0);
  const [showOnFrontend, setShowOnFrontend] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm();

  useEffect(() => {
    (async () => {
      try {
        const res = await fetch(`/api/reviews?id=${id}`);
        const data = await res.json();
        if (!res.ok) throw new Error(data.error);

        setExisting(data);
        setRating(data.rating || 5);
        setShowOnFrontend(data.showOnFrontend || false);
        setImagePreview(data.profileImage);

        reset({
          name: data.name ?? "",
          designation: data.designation ?? "",
          reviewText: data.reviewText ?? "",
        });
      } catch (e) {
        console.error(e);
      } finally {
        setFetching(false);
      }
    })();
  }, [id, reset]);

  const handleImageChange = useCallback((e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setImageFile(file);
    setImagePreview(URL.createObjectURL(file));
  }, []);

  const onSubmit = async (data) => {
    try {
      setSubmitting(true);

      let profileImage = existing?.profileImage;
      if (imageFile) {
        const uploaded = await uploadFile(imageFile);
        profileImage = uploaded.url;
      }

      const res = await fetch("/api/reviews", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id,
          name: data.name.trim(),
          designation: data.designation.trim(),
          reviewText: data.reviewText.trim(),
          profileImage,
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

  if (fetching) {
    return (
      <section className="min-h-screen bg-background px-4 py-6 md:px-s40 md:py-s40">
        <div className="max-w-2xl mx-auto space-y-s24">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="bg-white rounded-r24 border border-gray-100 p-s24 animate-pulse"
            >
              <div className="h-5 w-1/4 bg-gray-100 rounded mb-4" />
              <div className="h-12 bg-gray-100 rounded-r16" />
            </div>
          ))}
        </div>
      </section>
    );
  }

  return (
    <section className="min-h-screen bg-background px-4 py-6 sm:px-6 sm:py-8 md:px-s40 md:py-s40">
      <div className="max-w-2xl mx-auto">
        <button
          onClick={() => router.back()}
          className="flex items-center gap-2 text-sm text-secondary hover:text-main transition-colors mb-6"
        >
          <ArrowLeft size={14} /> Back
        </button>

        <h1 className="heading-h2 text-main mb-s32">Edit Review</h1>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-s24">
          {/* ── Profile Image ── */}
          <div className="bg-white rounded-r24 border border-gray-100 p-s24">
            <label className={labelCls}>Profile Image</label>

            <div className="flex items-center gap-4">
              <div className="relative w-20 h-20 rounded-full overflow-hidden border-2 border-gray-200 bg-gray-100">
                {imagePreview ? (
                  <Image
                    src={imagePreview}
                    alt="Profile"
                    fill
                    className="object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center">
                    <Upload size={18} className="text-gray-400" />
                  </div>
                )}
              </div>

              <label className="px-4 py-2 rounded-r8 border border-gray-200 text-sm text-secondary hover:bg-gray-50 cursor-pointer transition-colors">
                Change Image
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageChange}
                  className="hidden"
                />
              </label>
            </div>
          </div>

          {/* ── Details ── */}
          <div className="bg-white rounded-r24 border border-gray-100 p-s24 space-y-s16">
            <div>
              <label className={labelCls}>Full Name *</label>
              <input
                {...register("name", { required: "Required" })}
                className={inputCls}
              />
              {errors.name && (
                <p className="text-red-500 text-xs mt-1">{errors.name.message}</p>
              )}
            </div>

            <div>
              <label className={labelCls}>Designation *</label>
              <input
                {...register("designation", { required: "Required" })}
                className={inputCls}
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
                required: "Required",
                minLength: { value: 10, message: "Min 10 characters" },
              })}
              rows={4}
              className={`${inputCls} resize-none`}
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
              {submitting ? "Updating..." : "Update Review"}
            </Button>
          </div>
        </form>
      </div>
    </section>
  );
}