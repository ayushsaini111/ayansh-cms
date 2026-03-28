"use client";
import { useRouter } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import React, { useEffect, useState, useRef } from "react";
import { useForm } from "react-hook-form";
import { uploadFile } from "@/utils/uploadFile";
import { compressVideo } from "@/utils/compressVideo";
import {
  ImageIcon, VideoIcon, Loader2, CheckCircle2,
  Plus, X, MapPin, Save
} from "lucide-react";

const TEN_MB = 10 * 1024 * 1024;

function formatMB(b) { return (b / 1024 / 1024).toFixed(1) + " MB"; }

export default function MapSectionPage() {
  const imgRef = useRef(null);
  const vidRef = useRef(null);
  const router = useRouter();

  /* ── form ── */
  const { register, handleSubmit, reset, watch, setValue, formState: { errors } } = useForm();
  const pointsValue = watch("points", "");

  /* ── state ── */
  const [existing, setExisting] = useState(null);
  const [pageLoading, setPageLoading] = useState(true);

  // image
  const [imgFile, setImgFile] = useState(null);
  const [imgPreview, setImgPreview] = useState(null);

  // video
  const [vidFile, setVidFile] = useState(null);
  const [vidPreview, setVidPreview] = useState(null);
  const [vidStatus, setVidStatus] = useState("idle"); // idle|compressing|uploading
  const [vidProgress, setVidProgress] = useState(0);
  const [vidCompressedSize, setVidCompressedSize] = useState(null);

  // save
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  /* ── fetch existing ── */
  useEffect(() => {
    (async () => {
      try {
        const res = await fetch("/api/map");
        const all = await res.json();
        const item = Array.isArray(all) ? all[0] : all;
        if (item) {
          setExisting(item);
          setImgPreview(item.image || null);
          setVidPreview(item.video || null);
          reset({
            title: item.title || "",
            price: item.price || "",
            location: item.location || "", // ✅ ADD THIS
            points: Array.isArray(item.points)
              ? item.points.join("\n")
              : "",
          });
        }
      } catch (e) { console.error(e); }
      finally { setPageLoading(false); }
    })();
  }, [reset]);

  /* ── image pick ── */
  const handleImgFile = (file) => {
    if (!file) return;
    setImgFile(file);
    if (imgPreview && imgPreview.startsWith("blob:")) URL.revokeObjectURL(imgPreview);
    setImgPreview(URL.createObjectURL(file));
  };

  /* ── video pick ── */
  const handleVidFile = (file) => {
    if (!file) return;
    setVidFile(file);
    if (vidPreview && vidPreview.startsWith("blob:")) URL.revokeObjectURL(vidPreview);
    setVidPreview(URL.createObjectURL(file));
    setVidStatus("idle");
    setVidCompressedSize(null);
  };

  /* ── submit ── */
  const onSubmit = async (data) => {
    setSaving(true);
    setSaved(false);

    try {
      // 1. Upload image if changed
      let imageUrl = existing?.image || "";
      if (imgFile) {
        const r = await uploadFile(imgFile);
        imageUrl = r.url;
      }

      // 2. Upload video if changed (with compression)
      let videoUrl = existing?.video || "";
      if (vidFile) {
        let fileToUpload = vidFile;

        if (vidFile.size > TEN_MB) {
          setVidStatus("compressing");
          setVidProgress(0);
          fileToUpload = await compressVideo(vidFile, ({ stage, pct }) => {
            if (stage === "compressing") setVidProgress(pct);
          });
          setVidCompressedSize(fileToUpload.size);
        }

        setVidStatus("uploading");
        const r = await uploadFile(fileToUpload);
        videoUrl = r.url;
        setVidStatus("idle");
      }

      // 3. Save to DB (upsert — create if none, update if exists)
      const body = {
        title: data.title,
        price: data.price,
        location: data.location, // ✅ ADD THIS
        image: imageUrl,
        video: videoUrl,
        points: data.points.split("\n").map(p => p.trim()).filter(Boolean),
      };
      console.log("🚀 FINAL BODY:", body);

      if (existing?._id) {
        await fetch("/api/map", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ id: existing._id, ...body }),
        });
      } else {
        const res = await fetch("/api/map", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(body),
        });
        const created = await res.json();
        setExisting(created);
      }

      setSaved(true);
      setImgFile(null);
      setVidFile(null);
      setTimeout(() => setSaved(false), 3000);
    } catch (err) {
      console.error(err);
      alert("Save failed: " + err.message);
    } finally {
      setSaving(false);
      setVidStatus("idle");
    }
  };

  /* ── points as array ── */
  const pointsList = (pointsValue || "")
    .split("\n")
    .map(p => p.trim())
    .filter(Boolean);

 

  return (
    <section className="min-h-screen p-s24 md:p-s40">
      {/* ── HEADER ── */}
       <button
      onClick={() => router.back()}
      className="
        flex items-center gap-s8
        py-s6
        rounded-r16
        border border-secondary-main
        hover:bg-secondary-light cursor-pointer
        transition
      "
    >
      <ArrowLeft size={20} />
      <span className="body-default ">Back</span>
    </button>
    <div className="flex items-center justify-between w-full pb-s32">
  {/* LEFT SIDE */}

  <div className="flex flex-col items-start gap-s16">

    {/* BACK BUTTON */}
   

    {/* TITLE */}
    <h1 className="heading-h3 text-main">
      Map Section
    </h1>

  </div>

  {/* RIGHT SIDE */}
  <div className="flex items-center gap-s8">
    <MapPin size={16} className="text-primary-main" />
    <p className="caption text-secondary uppercase tracking-widest">
      Section Editor
    </p>
  </div>

</div>
      <div className="max-w-6xl mx-auto space-y-s80">


        {/* ── LIVE PREVIEW ── */}
        <div className="bg-white rounded-r40 p-s24 shadow-sm">

          {/* TOP GRID */}
          <div className="grid md:grid-cols-3 gap-s24 items-stretch">

            {/* LEFT IMAGE */}
            <div className="md:col-span-2 relative rounded-r24 overflow-hidden h-full min-h-[300px]">

              {imgPreview ? (
                <img
                  src={imgPreview}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center bg-secondary-main">
                  <p className="caption text-secondary">No image</p>
                </div>
              )}

              {/* TITLE BADGE */}
              {watch("title") && (
                <div className=" absolute top-0 left-0 bg-primary-main text-white border-b-10 border-r-10 border-white px-s24 py-s16 rounded-br-r40 body-default ">
                  {watch("title")}
                </div>
              )}
            </div>

            {/* RIGHT INFO PANEL */}
            <div className="bg-primary-main text-white rounded-r24 p-s32 flex flex-col h-full">

              <h3 className="heading-h5 font-semibold mb-s16">
                Starting Price
              </h3>

              <p className="mb-s32 opacity-90">
                {watch("price") || "₹ Price"}
              </p>

              <ul className="space-y-s8 body-default opacity-90 flex-1">
                {pointsList.length > 0 ? (
                  pointsList.map((p, i) => (
                    <li key={i}>• {p}</li>
                  ))
                ) : (
                  <li className="opacity-40">Points will appear here</li>
                )}
              </ul>
            </div>

          </div>

          {/* LOCATION BAR */}
          <div className="mt-s32 bg-secondary-light rounded-r24 p-s24 flex flex-col md:flex-row justify-between gap-s16">

            <div>
              <h4 className="font-semibold text-main mb-1">
                Location
              </h4>
              <p className="text-secondary text-sm">
                {watch("location") || "Location here"}
              </p>
            </div>



          </div>

        </div>

        {/* ── EDIT FORM ── */}
        <form onSubmit={handleSubmit(onSubmit)} className="grid md:grid-cols-2 gap-s24">

          {/* LEFT COL */}
          <div className="space-y-s24">

            {/* IMAGE UPLOAD */}
            <div className="space-y-s8">

              <div
                className="relative rounded-r24 border-2 border-dashed border-secondary-main overflow-hidden cursor-pointer hover:border-primary-main transition-colors group"
                onClick={() => imgRef.current?.click()}
                onDrop={(e) => { e.preventDefault(); handleImgFile(e.dataTransfer.files[0]); }}
                onDragOver={(e) => e.preventDefault()}
              >
                <input ref={imgRef} type="file" accept="image/*" className="hidden"
                  onChange={(e) => handleImgFile(e.target.files[0])} />

                {imgPreview
                  ? <>
                    <img src={imgPreview} className="w-full h-full object-cover" />
                    <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                      <p className="body-default text-white font-medium">Click to change</p>
                    </div>
                  </>
                  : <div className="w-full h-full flex flex-col items-center justify-center gap-s8">
                    <ImageIcon size={28} className="text-secondary" />
                    <p className="body-default text-secondary">Drag & drop or click to upload</p>
                    <p className="caption text-secondary">JPG, PNG, WebP</p>
                  </div>}
              </div>
              {imgFile && (
                <p className="caption text-primary-main">
                  New image selected: {imgFile.name}
                </p>
              )}
            </div>

            {/* VIDEO UPLOAD */}
            <div className="space-y-s8">


              {vidPreview
                ? <div
                  className="
    relative
    rounded-r24
    overflow-hidden
    bg-secondary-main
    cursor-pointer
    group
  "
                  onClick={() => vidRef.current?.click()}
                >
                  <input
                    ref={vidRef}
                    type="file"
                    accept="video/*"
                    className="hidden"
                    onChange={(e) => handleVidFile(e.target.files[0])}
                  />

                  {vidPreview ? (
                    <>
                      <video
                        src={vidPreview}
                        controls
                        className="w-full h-70 object-cover"
                      />

                      {/* overlay like image */}
                      <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                        <p className="body-default text-white font-medium">
                          Click to change video
                        </p>
                      </div>


                    </>
                  ) : (
                    <div className="h-40 flex flex-col items-center justify-center gap-s8">
                      <VideoIcon size={28} className="text-secondary" />
                      <p className="body-default text-secondary">
                        Click to upload video
                      </p>
                    </div>
                  )}
                </div>
                : <div
                  className="rounded-r24 border-2 border-dashed border-secondary-main flex flex-col items-center justify-center gap-s8 cursor-pointer hover:border-primary-main transition-colors h-40"
                  onClick={() => vidRef.current?.click()}
                  onDrop={(e) => { e.preventDefault(); handleVidFile(e.dataTransfer.files[0]); }}
                  onDragOver={(e) => e.preventDefault()}
                >
                  <input ref={vidRef} type="file" accept="video/*" className="hidden"
                    onChange={(e) => handleVidFile(e.target.files[0])} />
                  <VideoIcon size={28} className="text-secondary" />
                  <p className="body-default text-secondary">Upload section video</p>
                  <p className="caption text-secondary">Videos over 10 MB auto-compressed</p>
                </div>}

              {/* video progress */}
              {(vidStatus === "compressing" || vidStatus === "uploading") && (
                <div className="space-y-s8 p-s16 bg-secondary-main rounded-r16">
                  <div className="flex justify-between items-center">
                    <p className="caption text-secondary">
                      {vidStatus === "compressing" ? `Compressing ${vidProgress}%` : "Uploading video…"}
                    </p>
                    <Loader2 size={13} className="animate-spin text-primary-main" />
                  </div>
                  <div className="h-1.5 bg-background rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-300"
                      style={{
                        width: vidStatus === "compressing" ? `${vidProgress}%` : "90%",
                        background: vidStatus === "compressing" ? "#f59e0b" : "var(--primary-main)",
                      }}
                    />
                  </div>
                </div>
              )}

              {!vidPreview && (
                <button
                  type="button"
                  onClick={() => vidRef.current?.click()}
                  className="flex items-center gap-s8 caption text-primary-main hover:underline"
                >
                  <Plus size={13} /> Add video
                </button>
              )}
            </div>
          </div>

          {/* RIGHT COL */}
          <div
            className="rounded-r24 p-s24 space-y-s24"
            style={{ background: "#14532d" }}
          >
            {/* TITLE */}
            <div className="space-y-s8">
              <label className="caption text-white/60 uppercase tracking-widest">Project Title</label>
              <input
                {...register("title", { required: "Title required" })}
                placeholder="e.g. Green Valley Residency"
                className="w-full bg-white/10 border border-white/20 rounded-r16 px-s16 py-s16 body-default text-white placeholder-white/30 outline-none focus:border-primary-main focus:bg-white/15 transition-all"
              />
              {errors.title && <p className="caption text-red-400">{errors.title.message}</p>}
            </div>

            {/* PRICE */}
            <div className="space-y-s8">
              <label className="caption text-white/60 uppercase tracking-widest">Starting Price</label>
              <input
                {...register("price", { required: "Price required" })}
                placeholder="e.g. ₹48 Lakhs onwards"
                className="w-full bg-white/10 border border-white/20 rounded-r16 px-s16 py-s16 body-default text-white placeholder-white/30 outline-none focus:border-primary-main focus:bg-white/15 transition-all"
              />
              {errors.price && <p className="caption text-red-400">{errors.price.message}</p>}
            </div>

            {/* POINTS */}
            <div className="space-y-s8">
              <label className="caption text-white/60 uppercase tracking-widest">
                Bullet Points <span className="normal-case opacity-60">(one per line)</span>
              </label>
              <textarea
                {...register("points", { required: "Add at least one point" })}
                rows={7}
                placeholder={"2 & 3 BHK premium apartments\n5 minutes from metro\n70% open green area"}
                className="w-full bg-white/10 border border-white/20 rounded-r16 px-s16 py-s16 body-default text-white placeholder-white/30 outline-none focus:border-primary-main focus:bg-white/15 transition-all resize-none"
              />
              {errors.points && <p className="caption text-red-400">{errors.points.message}</p>}
              <p className="caption text-white/40">{pointsList.length} point{pointsList.length !== 1 ? "s" : ""}</p>
              {/* LOCATION */}
              <div className="space-y-s8">
                <label className="caption text-white/60 uppercase tracking-widest">
                  Location
                </label>

                <input
                  {...register("location")}
                  placeholder="e.g. Lucknow, Gomti Nagar"
                  className="w-full bg-white/10 border border-white/20 rounded-r16 px-s16 py-s16 body-default text-white placeholder-white/30 outline-none focus:border-primary-main focus:bg-white/15 transition-all"
                />
              </div>
            </div>

            {/* SAVE */}
            <button
              type="submit"
              disabled={saving}
              className="w-full flex items-center justify-center gap-s8 bg-primary-main text-white py-s16 rounded-r16 body-default font-medium hover:opacity-90 transition-opacity disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {saving
                ? <><Loader2 size={16} className="animate-spin" /> Saving…</>
                : saved
                  ? <><CheckCircle2 size={16} /> Saved!</>
                  : <><Save size={16} /> Save Changes</>}
            </button>
          </div>
        </form>
      </div>
    </section>
  );
}