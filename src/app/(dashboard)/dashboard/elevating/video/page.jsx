"use client";
import React, { useEffect, useState } from "react";
import ConfirmModal from "@/components/ConfirmModal";
import { ArrowLeft } from "lucide-react";
import { useRouter } from "next/navigation";
import { Plus, Trash2, Pencil, Film, Loader2 } from "lucide-react";

export default function VideoListPage() {
  const [showDeleteModal, setShowDeleteModal] = useState(false);
const [selectedItem, setSelectedItem] = useState(null);
  const router = useRouter();
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [deletingId, setDeletingId] = useState(null);

  const fetchData = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/videos");
      const d = await res.json();
      console.log("dd",d);
      
      // ✅ always set array even if response is unexpected
      setData(Array.isArray(d) ? d : []);
    } catch (e) {
      console.error("Fetch error:", e);
      setData([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchData(); }, []);

 const handleDelete = async () => {
  if (!selectedItem) return;

  setDeletingId(selectedItem._id);

  try {
    await fetch("/api/videos", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        id: selectedItem._id,
        public_id: selectedItem.public_id,
      }),
    });

    setData(prev => prev.filter(v => v._id !== selectedItem._id));
  } catch (e) {
    console.error(e);
  } finally {
    setDeletingId(null);
    setShowDeleteModal(false);
    setSelectedItem(null);
  }
};

  return (
    <section className="min-h-screen  mx-auto  bg-background p-s24 md:p-s40">
      <div className="max-w-4xl mx-auto">
              <button
           onClick={() => router.push("/dashboard/elevating")}
            className="
              flex items-center gap-s8
              py-s6
              rounded-r16
             
              hover:bg-secondary-light cursor-pointer
              transition
            "
          >
            <ArrowLeft size={20} />
            <span className="body-default ">Back</span>
          </button>
      <div className=" mx-auto space-y-s32">

        {/* HEADER */}
        <div className="flex justify-between items-start">
          <div>
            <p className="caption text-secondary uppercase tracking-widest">Media Library</p>
            <h1 className="heading-h3 text-main">Videos</h1>
            <p className="body-default text-secondary mt-1">{data.length} of 10 uploaded</p>
          </div>
          {data.length < 10 && (
            <button
              onClick={() => router.push("/dashboard/elevating/video/add")}
              className="flex items-center gap-s8 bg-primary-main text-white px-s24 py-s16 rounded-r16 body-default font-medium hover:opacity-90 transition-opacity"
            >
              <Plus size={18} /> Add Videos
            </button>
          )}
        </div>

        {/* SLOT BAR */}
        <div className="space-y-s8">
          <div className="h-1.5 bg-secondary-main rounded-full overflow-hidden">
            <div
              className="h-full bg-primary-main rounded-full transition-all duration-500"
              style={{ width: `${(data.length / 10) * 100}%` }}
            />
          </div>
          <p className="caption text-secondary">{10 - data.length} slots remaining</p>
        </div>

        {/* LOADING */}
     
        {/* EMPTY */}
        {!loading && data.length === 0 && (
          <div className="text-center py-s64 space-y-s16">
            <div className="w-20 h-20 rounded-r32 bg-secondary-main flex items-center justify-center mx-auto">
              <Film size={36} className="text-secondary" />
            </div>
            <p className="heading-h5 text-secondary">No videos yet</p>
            <button
              onClick={() => router.push("/dashboard/elevating/video/add")}
              className="bg-primary-main text-white px-s32 py-s16 rounded-r16 body-default font-medium hover:opacity-90 transition-opacity"
            >
              Upload your first video
            </button>
          </div>
        )}

        {/* GRID */}
        {!loading && data.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-s24">
            {data.map((item) => (
              <div
                key={item._id}
                className="group bg-secondary-main rounded-r24 overflow-hidden border-2 border-transparent hover:border-primary-main transition-all duration-200"
              >
                {/* ✅ item.url — matches your model */}
                <video
                  src={item.url}
                  controls
                  preload="metadata"
                  className="w-full h-100 object-cover bg-foreground"
                />
                <div className="p-s16 flex items-center justify-between">
                  <p className="caption text-secondary">
                    {new Date(item.createdAt).toLocaleDateString("en-IN", {
                      day: "numeric", month: "short", year: "numeric",
                    })}
                  </p>
                  <div className="flex items-center gap-s8">
                    <button
                      onClick={() => router.push(`/dashboard/elevating/video/edit/${item._id}`)}
                      className="w-9 h-9 rounded-r16 bg-background flex items-center justify-center hover:bg-primary-light transition-colors"
                      title="Edit"
                    >
                      <Pencil size={15} className="text-secondary" />
                    </button>
                    <button
                    onClick={() => {
  setSelectedItem(item);
  setShowDeleteModal(true);
}}
                      disabled={deletingId === item._id}
                      className="w-9 h-9 rounded-r16 bg-background flex items-center justify-center hover:bg-red-50 transition-colors disabled:opacity-50"
                      title="Delete"
                    >
                      {deletingId === item._id
                        ? <Loader2 size={15} className="animate-spin text-red-500" />
                        : <Trash2 size={15} className="text-red-500" />}
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
      </div>
      <ConfirmModal
  open={showDeleteModal}
  title="Delete Video?"
  description="This action cannot be undone."
  onCancel={() => {
    setShowDeleteModal(false);
    setSelectedItem(null);
  }}
  onConfirm={handleDelete}
  loading={deletingId === selectedItem?._id}
/>
    </section>
  );
}