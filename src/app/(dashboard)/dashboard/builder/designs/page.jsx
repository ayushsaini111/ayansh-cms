"use client";
import React, { useEffect, useState, useMemo, useCallback } from "react";
import { useRouter } from "next/navigation";
import {
  Trash2, Pencil,
  Image as ImageIcon, Paintbrush, Building2,
  ArrowLeft,
} from "lucide-react";
import Button from "@/components/ui/Button";
import ConfirmDeleteModal from "@/components/ui/ConfirmDeleteModal";

const TABS = [
  { key: "all", label: "All" },
  { key: "interior", label: "Interior" },
  { key: "exterior", label: "Exterior" },
];

export default function DesignsPage() {
  const router = useRouter();

  const [designs, setDesigns] = useState([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState("all");

  // delete
  const [deleteId, setDeleteId] = useState(null);
  const [delLoading, setDelLoading] = useState(false);

  // edit category
  const [editDesign, setEditDesign] = useState(null);
  const [editCategory, setEditCategory] = useState("");
  const [editLoading, setEditLoading] = useState(false);

  const fetchDesigns = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/designs");
      const d = await res.json();
      setDesigns(Array.isArray(d) ? d : []);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchDesigns();
  }, [fetchDesigns]);

  const counts = useMemo(() => {
    const c = { all: designs.length, interior: 0, exterior: 0 };
    designs.forEach((d) => {
      if (c[d.category] !== undefined) c[d.category]++;
    });
    return c;
  }, [designs]);

  const filtered = useMemo(() => {
    if (tab === "all") return designs;
    return designs.filter((d) => d.category === tab);
  }, [designs, tab]);

  /* ── Edit category ── */
  const openEdit = useCallback((design) => {
    setEditDesign(design);
    setEditCategory(design.category);
  }, []);

  const handleEditSave = useCallback(async () => {
    if (!editDesign || editCategory === editDesign.category) {
      setEditDesign(null);
      return;
    }
    setEditLoading(true);
    // optimistic
    setDesigns((p) =>
      p.map((d) =>
        d._id === editDesign._id ? { ...d, category: editCategory } : d
      )
    );
    try {
      await fetch("/api/designs", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: editDesign._id, category: editCategory }),
      });
    } catch {
      fetchDesigns();
    } finally {
      setEditLoading(false);
      setEditDesign(null);
    }
  }, [editDesign, editCategory, fetchDesigns]);

  /* ── Delete ── */
  const handleDelete = useCallback(async () => {
    setDelLoading(true);
    setDesigns((p) => p.filter((d) => d._id !== deleteId));
    try {
      await fetch("/api/designs", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: deleteId }),
      });
    } catch {
      fetchDesigns();
    } finally {
      setDelLoading(false);
      setDeleteId(null);
    }
  }, [deleteId, fetchDesigns]);

  return (
    <section className="min-h-screen bg-background rounded-r24 px-3 py-4 sm:px-6 sm:py-8 md:px-s40 md:py-s40">
      <div className="max-w-[1100px] mx-auto space-y-4 sm:space-y-6 md:space-y-s32">
        {/* ══ HEADER ══ */}
        <div className="flex flex-col  sm:flex-row sm:items-end sm:justify-between">
           <button onClick={() => router.push("/dashboard/builder")}
            className="flex items-center gap-2 text-sm text-secondary hover:text-main transition-colors mb-5">
            <ArrowLeft size={14} /> Back
          </button>
          <Button
            onClick={() => router.push("/dashboard/builder/designs/add")}
            className="rounded-r16 px-5 py-2.5 w-full sm:w-auto text-center"
          >
            + Upload Design
          </Button>
        </div>

        {/* ══ TABS ══ */}
        <div className="flex gap-1 sm:gap-1.5 p-1 bg-gray-100/80 rounded-r8 sm:rounded-r16 w-full sm:w-fit">
          {TABS.map((t) => (
            <button
              key={t.key}
              onClick={() => setTab(t.key)}
              className={`flex-1 sm:flex-none px-3 sm:px-4 py-2 rounded-r8 text-[11px] sm:text-xs font-medium transition-all whitespace-nowrap ${
                tab === t.key
                  ? "bg-white text-main shadow-sm"
                  : "text-secondary hover:text-main"
              }`}
            >
              {t.label}
              <span className="ml-1 opacity-50">({counts[t.key]})</span>
            </button>
          ))}
        </div>

        {/* ══ LOADING ══ */}
        {loading && (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div
                key={i}
                className="aspect-square bg-gray-100 rounded-r16 sm:rounded-r24 animate-pulse"
              />
            ))}
          </div>
        )}

        {/* ══ EMPTY ══ */}
        {!loading && filtered.length === 0 && (
          <div className="text-center py-12 sm:py-16">
            <div className="w-14 h-14 rounded-full bg-gray-50 flex items-center justify-center mx-auto mb-3">
              <ImageIcon size={24} className="text-gray-300" />
            </div>
            <p className="heading-h6 text-main mb-1">No designs</p>
            <p className="caption text-secondary mb-4">
              Upload your first design image
            </p>
            <Button
              onClick={() => router.push("/dashboard/builder/designs/add")}
            >
              Upload Design
            </Button>
          </div>
        )}

        {/* ══ GRID ══ */}
        {!loading && filtered.length > 0 && (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
            {filtered.map((design) => (
              <div
                key={design._id}
                className="group relative rounded-r16 sm:rounded-r24 overflow-hidden bg-gray-100 aspect-square"
              >
                {/* Image */}
                <img
                  src={design.image}
                  alt={design.category}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />

                {/* Overlay on hover */}
                <div className="absolute inset-0 bg-black/0 group-hover:bg-black/40 transition-colors duration-300" />

                {/* Category badge */}
                <span
                  className={`absolute top-2 left-2 sm:top-3 sm:left-3 text-[9px] sm:text-[10px] px-2 py-0.5 sm:py-1 rounded-r8 font-semibold capitalize ${
                    design.category === "interior"
                      ? "bg-violet-100 text-violet-700"
                      : "bg-sky-100 text-sky-700"
                  }`}
                >
                  {design.category === "interior" ? (
                    <span className="flex items-center gap-1">
                      <Paintbrush size={9} className="hidden sm:block" />
                      Interior
                    </span>
                  ) : (
                    <span className="flex items-center gap-1">
                      <Building2 size={9} className="hidden sm:block" />
                      Exterior
                    </span>
                  )}
                </span>

                {/* Actions — visible on hover */}
             <div className="absolute bottom-0 left-0 right-0 p-2 sm:p-3 flex items-center justify-end gap-2 
  opacity-100 xl:opacity-0 xl:group-hover:opacity-100 
  translate-y-0 sm:translate-y-2 sm:group-hover:translate-y-0 
  transition-all duration-300">
                  {/* Edit */}
                  <button
                    onClick={() => openEdit(design)}
                    className="w-7 h-7 sm:w-8 sm:h-8 flex items-center justify-center rounded-r8 bg-white/90 backdrop-blur-sm hover:bg-blue-50 transition-colors"
                  >
                    <Pencil size={12} className="text-blue-600" />
                  </button>

                  {/* Delete */}
                  <button
                    onClick={() => setDeleteId(design._id)}
                    className="w-7 h-7 sm:w-8 sm:h-8 flex items-center justify-center rounded-r8 bg-white/90 backdrop-blur-sm hover:bg-red-50 transition-colors"
                  >
                    <Trash2 size={12} className="text-red-500" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {!loading && filtered.length > 0 && (
          <p className="text-center text-[10px] sm:caption text-secondary/50">
            {filtered.length} designs
          </p>
        )}
      </div>

      {/* ══ EDIT CATEGORY MODAL ══ */}
      {editDesign && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm px-4">
          <div className="bg-white rounded-r16 sm:rounded-r24 w-full max-w-sm p-5 sm:p-6 space-y-4 sm:space-y-5 shadow-xl">
            <h3 className="heading-h5 text-main">Edit Category</h3>

            <div className="grid grid-cols-2 gap-2.5 sm:gap-3">
              {/* Interior */}
              <label
                className={`relative flex flex-col items-center gap-2 p-4 rounded-r16 border-2 cursor-pointer transition-all ${
                  editCategory === "interior"
                    ? "border-violet-500 bg-violet-50/50 ring-2 ring-violet-500/20"
                    : "border-gray-200 hover:border-gray-300 bg-white"
                }`}
              >
                <input
                  type="radio"
                  name="editCat"
                  value="interior"
                  checked={editCategory === "interior"}
                  onChange={() => setEditCategory("interior")}
                  className="sr-only"
                />
                <div
                  className={`w-10 h-10 rounded-full flex items-center justify-center ${
                    editCategory === "interior"
                      ? "bg-violet-100"
                      : "bg-gray-100"
                  }`}
                >
                  <Paintbrush
                    size={18}
                    className={
                      editCategory === "interior"
                        ? "text-violet-600"
                        : "text-gray-400"
                    }
                  />
                </div>
                <p
                  className={`text-sm font-semibold ${
                    editCategory === "interior"
                      ? "text-violet-700"
                      : "text-main"
                  }`}
                >
                  Interior
                </p>
              </label>

              {/* Exterior */}
              <label
                className={`relative flex flex-col items-center gap-2 p-4 rounded-r16 border-2 cursor-pointer transition-all ${
                  editCategory === "exterior"
                    ? "border-sky-500 bg-sky-50/50 ring-2 ring-sky-500/20"
                    : "border-gray-200 hover:border-gray-300 bg-white"
                }`}
              >
                <input
                  type="radio"
                  name="editCat"
                  value="exterior"
                  checked={editCategory === "exterior"}
                  onChange={() => setEditCategory("exterior")}
                  className="sr-only"
                />
                <div
                  className={`w-10 h-10 rounded-full flex items-center justify-center ${
                    editCategory === "exterior" ? "bg-sky-100" : "bg-gray-100"
                  }`}
                >
                  <Building2
                    size={18}
                    className={
                      editCategory === "exterior"
                        ? "text-sky-600"
                        : "text-gray-400"
                    }
                  />
                </div>
                <p
                  className={`text-sm font-semibold ${
                    editCategory === "exterior" ? "text-sky-700" : "text-main"
                  }`}
                >
                  Exterior
                </p>
              </label>
            </div>

            <div className="flex justify-end gap-2 pt-1">
              <button
                onClick={() => setEditDesign(null)}
                className="px-4 py-2 rounded-r8 border border-gray-200 text-sm text-secondary hover:bg-gray-50 transition-colors"
              >
                Cancel
              </button>
              <Button
                onClick={handleEditSave}
                isLoading={editLoading}
                className="rounded-r8 px-5 py-2"
              >
                Save
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* ══ DELETE MODAL ══ */}
      <ConfirmDeleteModal
        isOpen={!!deleteId}
        onClose={() => setDeleteId(null)}
        onConfirm={handleDelete}
        loading={delLoading}
        title="Delete Design"
        message="This design will be permanently removed."
      />
    </section>
  );
}