"use client";
import React, { useEffect, useState, useMemo, useCallback } from "react";
import { useRouter } from "next/navigation";
import {
  Star, Eye, EyeOff, Trash2, Pencil, Loader2,
  User, MoreVertical, Quote, Plus,
} from "lucide-react";
import Button from "@/components/ui/Button";
import ConfirmDeleteModal from "@/components/ui/ConfirmDeleteModal";

export default function ReviewsPage() {
  const router = useRouter();

  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [menuOpen, setMenuOpen] = useState(null);
  const [deleteId, setDeleteId] = useState(null);
  const [delLoading, setDelLoading] = useState(false);
  const [togglingId, setTogglingId] = useState(null);

  const fetchReviews = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/reviews");
      const d = await res.json();
      setReviews(Array.isArray(d) ? d : []);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchReviews();
  }, [fetchReviews]);

  useEffect(() => {
    const handler = (e) => {
      if (!e.target.closest("[data-menu]")) setMenuOpen(null);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const counts = useMemo(
    () => ({
      total: reviews.length,
      live: reviews.filter((r) => r.showOnFrontend).length,
    }),
    [reviews]
  );

  const toggleVisibility = useCallback(
    async (review) => {
      const next = !review.showOnFrontend;
      setTogglingId(review._id);
      setReviews((p) =>
        p.map((r) =>
          r._id === review._id ? { ...r, showOnFrontend: next } : r
        )
      );
      try {
        await fetch("/api/reviews", {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ id: review._id, showOnFrontend: next }),
        });
      } catch {
        fetchReviews();
      } finally {
        setTogglingId(null);
      }
    },
    [fetchReviews]
  );

  const handleDelete = useCallback(async () => {
    setDelLoading(true);
    setReviews((p) => p.filter((r) => r._id !== deleteId));
    try {
      await fetch("/api/reviews", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: deleteId }),
      });
    } catch {
      fetchReviews();
    } finally {
      setDelLoading(false);
      setDeleteId(null);
    }
  }, [deleteId, fetchReviews]);

  return (
    <section className="min-h-screen bg-background px-4 py-6 sm:px-6 sm:py-8 md:px-s40 md:py-s40">
      <div className="max-w-[1000px] mx-auto space-y-6 md:space-y-s32">
        {/* ══ HEADER ══ */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="heading-h2 text-main">Reviews</h1>
            <p className="body-default text-secondary mt-1">
              {counts.live} of {counts.total} visible on website
            </p>
          </div>

          <Button
            onClick={() => router.push("/dashboard/reviews/add")}
            className="rounded-r16 px-5 py-2.5 sm:px-6 sm:py-4 w-full sm:w-auto text-center"
          >
            + Add Review
          </Button>
        </div>

        {/* ══ LOADING ══ */}
        {loading && (
          <div className="space-y-3">
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className="bg-white border border-gray-100 rounded-r24 p-5 animate-pulse flex gap-4"
              >
                <div className="w-14 h-14 rounded-full bg-gray-100 shrink-0" />
                <div className="flex-1 space-y-3">
                  <div className="h-4 bg-gray-100 rounded w-1/3" />
                  <div className="h-3 bg-gray-50 rounded w-1/2" />
                  <div className="h-3 bg-gray-50 rounded w-3/4" />
                </div>
              </div>
            ))}
          </div>
        )}

        {/* ══ EMPTY ══ */}
        {!loading && reviews.length === 0 && (
          <div className="text-center py-16">
            <div className="w-14 h-14 rounded-full bg-gray-50 flex items-center justify-center mx-auto mb-3">
              <Quote size={24} className="text-gray-300" />
            </div>
            <p className="heading-h6 text-main mb-1">No reviews yet</p>
            <p className="caption text-secondary mb-4">
              Add your first testimonial
            </p>
            <Button onClick={() => router.push("/dashboard/reviews/add")}>
              Add Review
            </Button>
          </div>
        )}

        {/* ══ CARDS ══ */}
        {!loading &&
          reviews.map((review) => (
            <div
              key={review._id}
              className={`bg-white border rounded-r24 overflow-hidden transition-all hover:shadow-[0_4px_20px_rgba(0,0,0,0.04)] ${
                review.showOnFrontend
                  ? "border-primary-main/20"
                  : "border-gray-100"
              }`}
            >
              <div className="p-4 sm:p-5">
                <div className="flex gap-3 sm:gap-4">
                  {/* Profile Image */}
                  <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-full overflow-hidden bg-gray-100 shrink-0">
                    <img
                      src={review.profileImage}
                      alt={review.name}
                      className="w-full h-full object-cover"
                    />
                  </div>

                  {/* Content */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="flex items-center gap-2 flex-wrap mb-0.5">
                          <h3 className="text-sm sm:text-base font-semibold text-main">
                            {review.name}
                          </h3>

                          {/* Visibility badge */}
                          <span
                            className={`text-[10px] px-2 py-0.5 rounded-full font-semibold border shrink-0 ${
                              review.showOnFrontend
                                ? "bg-emerald-50 text-emerald-600 border-emerald-200"
                                : "bg-gray-100 text-gray-500 border-gray-200"
                            }`}
                          >
                            {review.showOnFrontend ? "Live" : "Hidden"}
                          </span>
                        </div>

                        <p className="caption text-secondary">
                          {review.designation}
                        </p>

                        {/* Stars */}
                        <div className="flex items-center gap-0.5 mt-1.5 mb-2">
                          {Array.from({ length: 5 }).map((_, i) => (
                            <Star
                              key={i}
                              size={13}
                              className={
                                i < review.rating
                                  ? "text-amber-400 fill-amber-400"
                                  : "text-gray-200"
                              }
                            />
                          ))}
                        </div>
                      </div>

                      {/* Menu */}
                      <div className="relative">
                        <button
                          data-menu
                          onClick={() =>
                            setMenuOpen(
                              menuOpen === review._id ? null : review._id
                            )
                          }
                          className="p-2 rounded-r8 hover:bg-gray-100 transition-colors"
                        >
                          <MoreVertical size={16} className="text-gray-400" />
                        </button>

                        {menuOpen === review._id && (
                          <div
                            data-menu
                            className="absolute right-0 top-10 w-36 bg-white border border-gray-100 rounded-r16 shadow-[0_8px_30px_rgba(0,0,0,0.08)] z-20 overflow-hidden"
                          >
                            <button
                              onClick={() => {
                                setMenuOpen(null);
                                router.push(
                                  `/dashboard/reviews/edit/${review._id}`
                                );
                              }}
                              className="w-full px-4 py-2.5 text-sm text-left hover:bg-gray-50 flex items-center gap-2 text-main"
                            >
                              <Pencil size={13} /> Edit
                            </button>
                            <button
                              onClick={() => {
                                setMenuOpen(null);
                                setDeleteId(review._id);
                              }}
                              className="w-full px-4 py-2.5 text-sm text-left hover:bg-red-50 text-red-600 flex items-center gap-2"
                            >
                              <Trash2 size={13} /> Delete
                            </button>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Review text */}
                    <p className="body-default text-secondary leading-relaxed line-clamp-3">
                      "{review.reviewText}"
                    </p>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex items-center gap-2 mt-3 pt-3 border-t border-gray-50">
                  <button
                    onClick={() => toggleVisibility(review)}
                    disabled={togglingId === review._id}
                    className={`flex-1 sm:flex-none flex items-center justify-center gap-1.5 px-4 py-2 rounded-r8 caption font-semibold transition-all disabled:opacity-50 ${
                      review.showOnFrontend
                        ? "bg-primary-light/20 text-primary-main"
                        : "bg-gray-100 text-gray-500"
                    }`}
                  >
                    {togglingId === review._id ? (
                      <Loader2 size={12} className="animate-spin" />
                    ) : review.showOnFrontend ? (
                      <>
                        <Eye size={12} /> Live
                      </>
                    ) : (
                      <>
                        <EyeOff size={12} /> Hidden
                      </>
                    )}
                  </button>

                  <button
                    onClick={() =>
                      router.push(`/dashboard/reviews/edit/${review._id}`)
                    }
                    className="flex-1 sm:flex-none flex items-center justify-center gap-1.5 px-4 py-2 rounded-r8 caption font-semibold bg-gray-100 text-secondary hover:bg-gray-200 transition-all"
                  >
                    <Pencil size={12} /> Edit
                  </button>

                  <button
                    onClick={() => setDeleteId(review._id)}
                    className="w-9 h-9 flex items-center justify-center rounded-r8 border border-gray-100 hover:bg-red-50 hover:border-red-200 transition-all shrink-0 ml-auto"
                  >
                    <Trash2 size={13} className="text-gray-400" />
                  </button>
                </div>
              </div>
            </div>
          ))}
      </div>

      <ConfirmDeleteModal
        isOpen={!!deleteId}
        onClose={() => setDeleteId(null)}
        onConfirm={handleDelete}
        loading={delLoading}
        title="Delete Review"
        message="This review will be permanently removed."
      />
    </section>
  );
}