"use client";
import React, { useEffect, useState, useCallback } from "react";
import { useForm } from "react-hook-form";
import { useParams, useRouter } from "next/navigation";
import ImageUploadBox from "@/components/ui/ImageUploadBox";
import Button from "@/components/ui/Button";
import { uploadFile } from "@/utils/uploadFile";
import { ArrowLeft, Info } from "lucide-react";
import {
  PROPERTY_TYPES, FURNISHING_OPTIONS, FACING_OPTIONS,
  AMENITIES_LIST, STATUS_OPTIONS,
} from "@/constants/property";

const inputCls = "w-full border border-gray-200 rounded-r16 px-s16 py-3.5 text-sm bg-white placeholder:text-gray-400 focus:ring-2 focus:ring-primary-main/20 focus:border-primary-main outline-none transition-all duration-200";
const labelCls = "text-sm font-medium text-main mb-1.5 block";
const errCls   = "text-red-500 text-xs mt-1";

const MAX_IMAGES = 6;

export default function EditPropertyPage() {
  const { id }   = useParams();
  const router   = useRouter();

  const [existing, setExisting]           = useState(null);
  // newImages[i] = File (new upload) | null (keep existing)
  const [newImages, setNewImages]         = useState(Array(MAX_IMAGES).fill(null));
  const [amenities, setAmenities]         = useState([]);
  const [showOnFrontend, setShowOnFrontend] = useState(false);
  const [submitting, setSubmitting]       = useState(false);
  const [fetching, setFetching]           = useState(true);

  const { register, handleSubmit, reset, formState: { errors } } = useForm();

  /* ── FETCH & PREFILL ── */
  useEffect(() => {
    if (!id) return;
    (async () => {
      try {
        const res  = await fetch(`/api/properties?id=${id}`);
        const data = await res.json();
        if (!res.ok) throw new Error(data.error);

        setExisting(data);
        setAmenities(Array.isArray(data.amenities) ? data.amenities : []);
        setShowOnFrontend(data.showOnFrontend === true);

        // ✅ Prefill ALL fields with explicit fallbacks
        reset({
          title:        data.title        ?? "",
          location:     data.location     ?? "",
          price:        data.price        ?? "",
          description:  data.description  ?? "",
          propertyType: data.propertyType ?? "apartment",
          bedrooms:     data.bedrooms     ?? 0,
          bathrooms:    data.bathrooms    ?? 0,
          area:         data.area         ?? 0,
          furnishing:   data.furnishing   ?? "unfurnished",
          facing:       data.facing       ?? "",
          parking:      data.parking      ?? 0,
          yearBuilt:    data.yearBuilt    ?? "",
          status:       data.status       ?? "available",
        });
      } catch (err) {
        console.error("Fetch error:", err);
        alert("Failed to load property");
      } finally {
        setFetching(false);
      }
    })();
  }, [id, reset]);

  const handleImageUpload = useCallback((file, index) => {
    setNewImages(prev => {
      const copy = [...prev];
      copy[index] = file;
      return copy;
    });
  }, []);

  const toggleAmenity = useCallback((item) => {
    setAmenities(prev =>
      prev.includes(item) ? prev.filter(a => a !== item) : [...prev, item]
    );
  }, []);

  /* ── count filled slots (new + existing) ── */
  const filledCount = Array.from({ length: MAX_IMAGES }).filter((_, i) =>
    newImages[i] || existing?.images?.[i]
  ).length;

  const onSubmit = async (data) => {
    try {
      setSubmitting(true);

      // Merge: upload new, keep existing URL per slot
      const finalUrls = await Promise.all(
        Array.from({ length: MAX_IMAGES }).map(async (_, i) => {
          if (newImages[i]) {
            const uploaded = await uploadFile(newImages[i]);
            return uploaded?.url || null;
          }
          return existing?.images?.[i] || null;
        })
      );

      const urls = finalUrls.filter(Boolean);
      if (!urls.length) return alert("At least one image is required");

      const payload = {
        id,
        title:         data.title.trim(),
        location:      data.location.trim(),
        price:         Number(data.price) || 0,
        description:   data.description.trim(),
        propertyType:  data.propertyType,
        bedrooms:      Number(data.bedrooms)  || 0,
        bathrooms:     Number(data.bathrooms) || 0,
        area:          Number(data.area)      || 0,
        furnishing:    data.furnishing,
        facing:        data.facing || undefined,
        parking:       Number(data.parking)   || 0,
        amenities,           // ✅ sent as array
        images:        urls,
        featuredImage: urls[0],
        status:        data.status,
        showOnFrontend,
      };

      if (data.yearBuilt && Number(data.yearBuilt) > 1900) {
        payload.yearBuilt = Number(data.yearBuilt);
      }

      console.log("📤 PUT payload amenities:", payload.amenities);
      console.log("📤 PUT payload bedrooms:", payload.bedrooms);

      const res    = await fetch("/api/properties", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const result = await res.json();
      if (!res.ok) throw new Error(result.error || "Update failed");

      router.push("/dashboard/elevating/properties");
    } catch (err) {
      console.error(err);
      alert(err.message || "Something went wrong");
    } finally {
      setSubmitting(false);
    }
  };

  if (fetching) {
    return (
      <section className="min-h-screen bg-secondary-main/30 p-s24 md:p-s40">
        <div className="max-w-4xl mx-auto space-y-s24">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="bg-white rounded-r24 border border-gray-100 p-s32 animate-pulse">
              <div className="h-6 bg-gray-100 rounded-r8 w-1/4 mb-6" />
              <div className="grid grid-cols-2 gap-4">
                <div className="h-12 bg-gray-100 rounded-r16" />
                <div className="h-12 bg-gray-100 rounded-r16" />
              </div>
            </div>
          ))}
        </div>
      </section>
    );
  }

  return (
    <section className="min-h-screen bg-secondary-main/30 p-s24 md:p-s40">
      <div className="max-w-4xl mx-auto">
        <button onClick={() => router.back()}
          className="flex items-center gap-2 text-secondary hover:text-main mb-s24 transition-colors text-sm font-medium">
          <ArrowLeft size={16} /> Back to properties
        </button>
        <div className="mb-s32">
          <h1 className="heading-h2 text-main">Edit Property</h1>
          <p className="body-default text-secondary mt-1">Update your property details and settings</p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-s24">

          {/* IMAGES */}
          <div className="bg-white rounded-r24 border border-gray-100 shadow-[0_2px_12px_rgba(0,0,0,0.04)] p-s24 md:p-s32">
            <div className="flex items-center justify-between mb-s24">
              <h3 className="heading-h5 text-main">Property Images</h3>
              <span className={`text-xs font-semibold px-3 py-1 rounded-full ${filledCount >= MAX_IMAGES ? "bg-primary-light text-primary-main" : "bg-secondary-main text-secondary"}`}>
                {filledCount}/{MAX_IMAGES} slots
              </span>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-s16">
              {Array.from({ length: MAX_IMAGES }).map((_, i) => (
                <div key={i} className={`relative border-2 border-dashed rounded-r16 p-2 transition-all duration-200 ${
                  i === 0 ? "border-primary-main/60 bg-primary-light/10" : "border-gray-200 hover:border-gray-300"
                }`}>
                  <ImageUploadBox
                    initialUrl={existing?.images?.[i]}   // ✅ shows existing image
                    label={`Image ${i + 1}`}
                    onChange={(file) => handleImageUpload(file, i)}
                  />
                  {i === 0 && (
                    <span className="absolute top-3 left-3 text-[10px] font-bold bg-primary-main text-white px-2.5 py-0.5 rounded-r8 uppercase tracking-wider">
                      Featured
                    </span>
                  )}
                </div>
              ))}
            </div>
            <p className="text-xs text-secondary mt-s16 flex items-center gap-1.5">
              <Info size={12} /> Upload new to replace per slot · Leave empty to keep existing
            </p>
          </div>

          {/* BASIC DETAILS */}
          <div className="bg-white rounded-r24 border border-gray-100 shadow-[0_2px_12px_rgba(0,0,0,0.04)] p-s24 md:p-s32">
            <h3 className="heading-h5 text-main mb-s24">Basic Details</h3>
            <div className="grid md:grid-cols-2 gap-s16">
              <div>
                <label className={labelCls}>Title *</label>
                <input {...register("title", { required: "Title is required" })} className={inputCls} />
                {errors.title && <p className={errCls}>{errors.title.message}</p>}
              </div>
              <div>
                <label className={labelCls}>Location *</label>
                <input {...register("location", { required: "Location is required" })} className={inputCls} />
                {errors.location && <p className={errCls}>{errors.location.message}</p>}
              </div>
              <div>
                <label className={labelCls}>Price (₹) *</label>
                <input {...register("price", { required: "Price is required" })} type="number" className={inputCls} />
                {errors.price && <p className={errCls}>{errors.price.message}</p>}
              </div>
              <div>
                <label className={labelCls}>Property Type</label>
                <select {...register("propertyType")} className={inputCls}>
                  {PROPERTY_TYPES.map(t => <option key={t.value} value={t.value}>{t.label}</option>)}
                </select>
              </div>
            </div>
          </div>

          {/* SPECIFICATIONS */}
          <div className="bg-white rounded-r24 border border-gray-100 shadow-[0_2px_12px_rgba(0,0,0,0.04)] p-s24 md:p-s32">
            <h3 className="heading-h5 text-main mb-s24">Specifications</h3>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-s16">
              {[
                { label: "Bedrooms",      name: "bedrooms"  },
                { label: "Bathrooms",     name: "bathrooms" },
                { label: "Area (sqft)",   name: "area"      },
                { label: "Parking Spots", name: "parking"   },
                { label: "Year Built",    name: "yearBuilt", placeholder: "e.g. 2023" },
              ].map(f => (
                <div key={f.name}>
                  <label className={labelCls}>{f.label}</label>
                  <input {...register(f.name)} type="number" min="0" placeholder={f.placeholder} className={inputCls} />
                </div>
              ))}
              <div>
                <label className={labelCls}>Furnishing</label>
                <select {...register("furnishing")} className={inputCls}>
                  {FURNISHING_OPTIONS.map(f => <option key={f.value} value={f.value}>{f.label}</option>)}
                </select>
              </div>
              <div>
                <label className={labelCls}>Facing</label>
                <select {...register("facing")} className={inputCls}>
                  <option value="">Select direction</option>
                  {FACING_OPTIONS.map(f => <option key={f.value} value={f.value}>{f.label}</option>)}
                </select>
              </div>
            </div>
          </div>

          {/* AMENITIES — ✅ pre-checked from DB */}
          <div className="bg-white rounded-r24 border border-gray-100 shadow-[0_2px_12px_rgba(0,0,0,0.04)] p-s24 md:p-s32">
            <h3 className="heading-h5 text-main mb-s24">
              Amenities
              {amenities.length > 0 && <span className="text-sm font-normal text-secondary ml-2">({amenities.length} selected)</span>}
            </h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {AMENITIES_LIST.map(item => {
                const active = amenities.includes(item);
                return (
                  <button key={item} type="button" onClick={() => toggleAmenity(item)}
                    className={`px-4 py-2.5 rounded-r16 text-sm font-medium border-2 transition-all duration-200 text-left ${
                      active ? "bg-primary-light border-primary-main/40 text-primary-main" : "bg-white border-gray-100 text-secondary hover:border-gray-200"
                    }`}>
                    <span className="mr-1.5">{active ? "✓" : "+"}</span>{item}
                  </button>
                );
              })}
            </div>
          </div>

          {/* DESCRIPTION */}
          <div className="bg-white rounded-r24 border border-gray-100 shadow-[0_2px_12px_rgba(0,0,0,0.04)] p-s24 md:p-s32">
            <h3 className="heading-h5 text-main mb-s16">Description</h3>
            <textarea {...register("description", { required: "Description is required", minLength: { value: 10, message: "Min 10 characters" } })}
              className={`${inputCls} min-h-[160px] resize-none`} />
            {errors.description && <p className={errCls}>{errors.description.message}</p>}
          </div>

          {/* SETTINGS */}
          <div className="bg-white rounded-r24 border border-gray-100 shadow-[0_2px_12px_rgba(0,0,0,0.04)] p-s24 md:p-s32">
            <h3 className="heading-h5 text-main mb-s24">Settings</h3>
            <div className="grid md:grid-cols-2 gap-s24">
              <div>
                <label className={labelCls}>Listing Status</label>
                <select {...register("status")} className={inputCls}>
                  {STATUS_OPTIONS.map(s => <option key={s.value} value={s.value}>{s.label}</option>)}
                </select>
              </div>
              <div>
                <label className={labelCls}>Frontend Visibility</label>
                <div className="flex items-center gap-3 mt-2">
                  <button type="button" role="switch" aria-checked={showOnFrontend}
                    onClick={() => setShowOnFrontend(v => !v)}
                    className={`relative w-11 h-6 rounded-full transition-colors duration-200 shrink-0 ${showOnFrontend ? "bg-primary-main" : "bg-gray-300"}`}>
                    <span className={`absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full shadow-sm transition-transform duration-200 ${showOnFrontend ? "translate-x-5" : ""}`} />
                  </button>
                  <span className="text-sm text-secondary">{showOnFrontend ? "Visible on website" : "Hidden from website"}</span>
                </div>
              </div>
            </div>
          </div>

          {/* ACTIONS */}
          <div className="flex justify-end gap-3 pb-s24">
            <button type="button" onClick={() => router.back()}
              className="px-6 py-3 rounded-r16 border border-gray-200 text-sm font-medium text-secondary hover:bg-gray-50 transition-colors">
              Cancel
            </button>
            <Button type="submit" isLoading={submitting} className="px-8 py-3 rounded-r16">
              {submitting ? "Updating..." : "Update Property"}
            </Button>
          </div>
        </form>
      </div>
    </section>
  );
}