"use client";
import React, { useCallback, useEffect, useMemo, useState } from "react";
import { ArrowLeft } from "lucide-react";
import Button from "@/components/ui/Button";
import ConfirmDeleteModal from "@/components/ui/ConfirmDeleteModal";
import {
  MoreVertical, Search, Eye, EyeOff, Globe,
  Building2, CheckCircle2, MapPin, BedDouble,
  Bath, Maximize, Pencil, Trash2,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { STATUS_COLORS, TYPE_COLORS } from "@/constants/property";

const TABS = [
  { key: "all",       label: "All"       },
  { key: "available", label: "Available" },
  { key: "sold",      label: "Sold"      },
  { key: "rented",    label: "Rented"    },
];

const MAX_FRONTEND = 6;

export default function PropertiesPage() {
  const router = useRouter();

  const [properties,  setProperties]  = useState([]);
  const [activeTab,   setActiveTab]   = useState("all");
  const [search,      setSearch]      = useState("");
  const [selected,    setSelected]    = useState(new Set());
  const [menuOpen,    setMenuOpen]    = useState(null);
  const [deleteId,    setDeleteId]    = useState(null);
  const [loading,     setLoading]     = useState(false);
  const [pageLoading, setPageLoading] = useState(true);

  /* ── FETCH ── */
  const fetchProperties = useCallback(async () => {
    try {
      setPageLoading(true);
      const res  = await fetch("/api/properties", { cache: "no-store" });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setProperties(data);
    } catch (err) {
      console.error(err);
    } finally {
      setPageLoading(false);
    }
  }, []);

  useEffect(() => { fetchProperties(); }, [fetchProperties]);

  /* ── DERIVED ── */
  const liveCount = useMemo(
    () => properties.filter(p => p.showOnFrontend).length,
    [properties]
  );

  const filtered = useMemo(() => properties.filter(p => {
    const matchTab    = activeTab === "all" || p.status === activeTab;
    const q           = search.toLowerCase();
    const matchSearch = !q || p.title?.toLowerCase().includes(q) || p.location?.toLowerCase().includes(q);
    return matchTab && matchSearch;
  }), [properties, activeTab, search]);

  const counts = useMemo(() => ({
    all:       properties.length,
    available: properties.filter(p => p.status === "available").length,
    sold:      properties.filter(p => p.status === "sold").length,
    rented:    properties.filter(p => p.status === "rented").length,
    live:      liveCount,
  }), [properties, liveCount]);

  /* ── SELECTION (multi-select for bulk actions) ── */
  const toggleSelect = useCallback((id) => {
    setSelected(prev => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  }, []);

  const selectAll = useCallback(() => {
    setSelected(prev =>
      prev.size === filtered.length
        ? new Set()
        : new Set(filtered.map(p => p._id))
    );
  }, [filtered]);

  /* ── TOGGLE FRONTEND (with MAX_FRONTEND cap) ── */
  const toggleFrontend = useCallback(async (ids, show) => {
    const idArray = Array.isArray(ids) ? ids : [ids];

    // ── enforce cap when turning ON ──
    if (show) {
      const currentLive    = properties.filter(p => p.showOnFrontend).length;
      const alreadyLiveIds = idArray.filter(id => properties.find(p => p._id === id)?.showOnFrontend);
      const newlyTurningOn = idArray.length - alreadyLiveIds.length;

      if (currentLive + newlyTurningOn > MAX_FRONTEND) {
        alert(`You can only show ${MAX_FRONTEND} properties on the frontend. Currently ${currentLive} are live.`);
        return;
      }
    }

    try {
      setProperties(prev =>
        prev.map(p => idArray.includes(p._id) ? { ...p, showOnFrontend: show } : p)
      );
      await fetch("/api/properties", {
        method:  "PATCH",
        headers: { "Content-Type": "application/json" },
        body:    JSON.stringify({ ids: idArray, showOnFrontend: show }),
      });
      setSelected(new Set());
    } catch (err) {
      console.error(err);
      fetchProperties();
    }
  }, [properties, fetchProperties]);

  /* ── DELETE ── */
  const handleDelete = useCallback(async () => {
    try {
      setLoading(true);
      setProperties(prev => prev.filter(p => p._id !== deleteId));
      const res = await fetch("/api/properties", {
        method:  "DELETE",
        headers: { "Content-Type": "application/json" },
        body:    JSON.stringify({ id: deleteId }),
      });
      if (!res.ok) throw new Error("Delete failed");
    } catch (err) {
      console.error(err);
      fetchProperties();
    } finally {
      setLoading(false);
      setDeleteId(null);
      setMenuOpen(null);
    }
  }, [deleteId, fetchProperties]);

  /* ── CLICK OUTSIDE ── */
  useEffect(() => {
    const handler = e => { if (!e.target.closest("[data-menu]")) setMenuOpen(null); };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const hasSelected  = selected.size > 0;
  const atFrontendCap = liveCount >= MAX_FRONTEND;

  return (
    <section className="min-h-screen bg-secondary-main/30 sm:px-s6 sm:py-s8 md:px-s40 md:py-s40">

      {/* HEADER */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between mb-6 md:mb-s32">
        <div>
          <button onClick={() => router.push("/dashboard/elevating")}
            className="flex items-center gap-s8 py-s6 rounded-r16 hover:bg-secondary-main cursor-pointer transition mb-s8">
            <ArrowLeft size={20} />
            <span className="body-default">Back</span>
          </button>
          <h1 className="heading-h2 text-main">Properties</h1>
          <p className="body-default text-secondary mt-1">Manage and showcase your property listings</p>
        </div>
        <Button as="link" href="/dashboard/elevating/properties/add"
          className="rounded-r16 px-5 py-2.5 sm:px-6 sm:py-3 w-full sm:w-auto text-center">
          + Add Property
        </Button>
      </div>

      {/* FRONTEND CAP BANNER */}
      {atFrontendCap && (
        <div className="mb-6 flex items-center gap-3 px-s16 py-s12 bg-amber-50 border border-amber-200 rounded-r8">
          <div className="w-2 h-2 rounded-full bg-amber-500 shrink-0" />
          <p className="text-sm py-s8 text-amber-800 font-medium">
            Frontend limit reached — {MAX_FRONTEND}/{MAX_FRONTEND} properties are live.
            Hide one to enable another.
          </p>
        </div>
      )}

      {/* STAT CARDS */}
      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4 mb-6 md:mb-s32">
        {[
          { label: "Total",      value: counts.all,       icon: Building2,   cls: "bg-primary-light text-primary-main" },
          { label: `Live (max ${MAX_FRONTEND})`, value: counts.live, icon: Globe, cls: atFrontendCap ? "bg-amber-50 text-amber-600" : "bg-emerald-50 text-emerald-600" },
          { label: "Available",  value: counts.available, icon: CheckCircle2, cls: "bg-blue-50 text-blue-600" },
          { label: "Sold",       value: counts.sold,      icon: Eye,         cls: "bg-red-50 text-red-600" },
        ].map(s => (
          <div key={s.label}
            className="bg-white rounded-r16 sm:rounded-r24 border border-gray-100 p-4 sm:p-s24 flex items-center gap-3 sm:gap-s16 shadow-[0_2px_12px_rgba(0,0,0,0.04)] hover:shadow-[0_4px_20px_rgba(0,0,0,0.06)] transition-shadow">
            <div className={`w-10 h-10 sm:w-12 sm:h-12 rounded-r8 sm:rounded-r16 ${s.cls} flex items-center justify-center shrink-0`}>
              <s.icon size={20} />
            </div>
            <div className="min-w-0">
              <p className="text-xl sm:text-2xl font-bold text-main leading-tight">{s.value}</p>
              <p className="text-xs sm:text-sm text-secondary truncate">{s.label}</p>
            </div>
          </div>
        ))}
      </div>

      {/* MAIN CARD */}
      <div className="bg-white rounded-r16 sm:rounded-r24 border border-gray-100 shadow-[0_2px_12px_rgba(0,0,0,0.04)] overflow-hidden">

        {/* TABS + SEARCH */}
        <div className="p-4 sm:p-s24 border-b border-gray-100">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
            <div className="flex gap-2 overflow-x-auto no-scrollbar -mx-1 px-1 pb-1">
              {TABS.map(tab => (
                <button key={tab.key}
                  onClick={() => { setActiveTab(tab.key); setSelected(new Set()); }}
                  className={`px-3 sm:px-4 py-2 rounded-r8 sm:rounded-r16 text-xs sm:text-sm font-medium whitespace-nowrap transition-all duration-200 shrink-0 ${
                    activeTab === tab.key
                      ? "bg-primary-main text-white shadow-sm"
                      : "bg-secondary-main/60 text-secondary hover:bg-secondary-main"
                  }`}>
                  {tab.label} <span className="opacity-70">({counts[tab.key]})</span>
                </button>
              ))}
            </div>
            <div className="relative w-full sm:w-auto">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
              <input value={search} onChange={e => setSearch(e.target.value)}
                placeholder="Search properties..."
                className="pl-9 pr-4 py-2.5 border border-gray-200 rounded-r8 sm:rounded-r16 text-sm w-full sm:w-[260px] focus:ring-2 focus:ring-primary-main/20 focus:border-primary-main outline-none transition-all" />
            </div>
          </div>
        </div>

        {/* BULK ACTIONS */}
        {hasSelected && (
          <div className=" sm:px-s24 py-3 bg-primary-light/40 border-b border-primary-main/10 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <span className="text-sm font-semibold text-primary-main">{selected.size} selected</span>
            <div className="flex gap-2">
              <button
                onClick={() => toggleFrontend([...selected], true)}
                disabled={atFrontendCap}
                className="flex-1 sm:flex-none flex items-center justify-center gap-1.5 px-3 sm:px-4 py-2 rounded-r8 bg-primary-main text-white text-xs font-semibold hover:bg-primary-main/90 transition-colors shadow-sm disabled:opacity-40 disabled:cursor-not-allowed"
              >
                <Globe size={13} /> Show on Frontend
              </button>
              <button onClick={() => toggleFrontend([...selected], false)}
                className="flex-1 sm:flex-none flex items-center justify-center gap-1.5 px-3 sm:px-4 py-2 rounded-r8 bg-white text-secondary text-xs font-semibold hover:bg-gray-50 transition-colors border border-gray-200">
                <EyeOff size={13} /> Hide
              </button>
            </div>
          </div>
        )}

        {/* SELECT ALL */}
        {!pageLoading && filtered.length > 0 && (
          <div className="px-4 sm:px-s24 py-3 border-b border-gray-50 flex items-center gap-3">
            <input type="checkbox"
              checked={selected.size === filtered.length && filtered.length > 0}
              onChange={selectAll}
              className="w-4 h-4 rounded accent-primary-main cursor-pointer shrink-0" />
            <span className="text-xs text-secondary font-medium">Select all ({filtered.length})</span>
          </div>
        )}

        {/* LOADING */}
        {pageLoading && (
          <div className="p-4 sm:p-s24 space-y-4 sm:space-y-s16">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="animate-pulse flex flex-col sm:flex-row gap-3 sm:gap-s16">
                <div className="w-full sm:w-40 h-40 sm:h-28 bg-gray-100 rounded-r16 shrink-0" />
                <div className="flex-1 space-y-3 py-1">
                  <div className="h-5 bg-gray-100 rounded-r8 w-3/5" />
                  <div className="h-4 bg-gray-100 rounded-r8 w-2/5" />
                  <div className="h-4 bg-gray-100 rounded-r8 w-1/2" />
                </div>
              </div>
            ))}
          </div>
        )}

        {/* EMPTY */}
        {!pageLoading && filtered.length === 0 && (
          <div className="text-center py-16 sm:py-s80 px-4">
            <Building2 size={40} className="mx-auto text-gray-200 mb-4" />
            <p className="heading-h5 text-main mb-1">No properties found</p>
            <p className="text-sm text-secondary">
              {search ? "Try a different search term" : "Add your first property to get started"}
            </p>
          </div>
        )}

        {/* ROWS */}
        {!pageLoading && filtered.map(property => {
          // ✅ disable "go live" toggle if at cap AND this property is not already live
          const isLive        = property.showOnFrontend;
          const toggleBlocked = atFrontendCap && !isLive;

          return (
            <div key={property._id}
              className={`group border-b border-gray-50 transition-colors duration-150 hover:bg-gray-50/50 ${selected.has(property._id) ? "bg-primary-light/15" : ""}`}>

              {/* MOBILE */}
              <div className="block sm:hidden p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <input type="checkbox" checked={selected.has(property._id)}
                      onChange={() => toggleSelect(property._id)}
                      className="w-4 h-4 rounded accent-primary-main cursor-pointer shrink-0" />
                    <div className="flex gap-1.5 flex-wrap">
                      {property.propertyType && (
                        <span className={`text-[10px] px-2 py-0.5 rounded-full font-semibold capitalize ${TYPE_COLORS[property.propertyType] || "bg-gray-100 text-gray-600"}`}>
                          {property.propertyType}
                        </span>
                      )}
                      <span className={`text-[10px] px-2 py-0.5 rounded-full font-semibold border capitalize ${STATUS_COLORS[property.status] || "bg-gray-100 text-gray-600 border-gray-200"}`}>
                        {property.status}
                      </span>
                    </div>
                  </div>
                  <div className="relative">
                    <button data-menu onClick={() => setMenuOpen(menuOpen === property._id ? null : property._id)}
                      className="p-1.5 rounded-r8 hover:bg-gray-100 transition-colors">
                      <MoreVertical size={16} className="text-gray-500" />
                    </button>
                    {menuOpen === property._id && (
                      <MobileMenu property={property} router={router} setMenuOpen={setMenuOpen} setDeleteId={setDeleteId} />
                    )}
                  </div>
                </div>

                <img src={property.featuredImage || "/placeholder.jpg"} alt={property.title}
                  className="w-full h-44 rounded-r16 object-cover" />
                <h3 className="heading-h6 text-main line-clamp-2">{property.title}</h3>
                <p className="text-sm text-secondary flex items-start gap-1.5">
                  <MapPin size={14} className="shrink-0 mt-0.5 text-gray-400" />
                  <span className="line-clamp-1">{property.location}</span>
                </p>
                <p className="text-primary-main font-bold text-lg">₹ {property.price?.toLocaleString("en-IN")}</p>
                <div className="flex items-center gap-4 text-xs text-secondary">
                  {property.bedrooms  > 0 && <span className="flex items-center gap-1"><BedDouble size={13} /> {property.bedrooms} Bed</span>}
                  {property.bathrooms > 0 && <span className="flex items-center gap-1"><Bath size={13} /> {property.bathrooms} Bath</span>}
                  {property.area      > 0 && <span className="flex items-center gap-1"><Maximize size={13} /> {property.area} sqft</span>}
                </div>

                {/* ✅ visibility toggle with cap */}
                <div className="relative">
                  <button
                    onClick={() => !toggleBlocked && toggleFrontend(property._id, !isLive)}
                    disabled={toggleBlocked}
                    title={toggleBlocked ? `Max ${MAX_FRONTEND} properties can be live at once` : ""}
                    className={`w-full flex items-center justify-center gap-1.5 px-3 py-2 rounded-r8 text-xs font-semibold transition-all duration-200 ${
                      isLive
                        ? "bg-primary-light text-primary-main border border-primary-main/20"
                        : toggleBlocked
                        ? "bg-gray-50 text-gray-300 border border-gray-100 cursor-not-allowed"
                        : "bg-gray-100 text-gray-500 border border-transparent hover:bg-gray-200"
                    }`}
                  >
                    {isLive ? <Eye size={13} /> : <EyeOff size={13} />}
                    {isLive ? "Live on Website" : toggleBlocked ? `Limit reached (${MAX_FRONTEND})` : "Hidden"}
                  </button>
                </div>
              </div>

              {/* DESKTOP */}
              <div className="hidden sm:flex px-4 md:px-s24 py-s16 items-start gap-3 md:gap-s16">
                <input type="checkbox" checked={selected.has(property._id)}
                  onChange={() => toggleSelect(property._id)}
                  className="w-4 h-4 mt-3 rounded accent-primary-main cursor-pointer shrink-0" />

                <img src={property.featuredImage || "/placeholder.jpg"} alt={property.title}
                  className="w-28 h-20 md:w-40 lg:w-44 md:h-[100px] lg:h-[110px] rounded-r16 object-cover shrink-0" />

                <div className="flex-1 min-w-0 overflow-hidden py-0.5">
                  <div className="flex items-center gap-2 flex-wrap mb-1.5">
                    <h3 className="heading-h6 text-main truncate max-w-[200px] md:max-w-[280px] lg:max-w-[360px]">
                      {property.title}
                    </h3>
                    {property.propertyType && (
                      <span className={`text-[10px] px-2 py-0.5 rounded-full font-semibold capitalize shrink-0 ${TYPE_COLORS[property.propertyType] || "bg-gray-100 text-gray-600"}`}>
                        {property.propertyType}
                      </span>
                    )}
                    <span className={`text-[10px] px-2 py-0.5 rounded-full font-semibold border capitalize shrink-0 ${STATUS_COLORS[property.status] || "bg-gray-100 text-gray-600 border-gray-200"}`}>
                      {property.status}
                    </span>
                  </div>
                  <p className="text-sm text-secondary flex items-start gap-1.5 mb-1 min-w-0">
                    <MapPin size={13} className="shrink-0 mt-0.5 text-gray-400" />
                    <span className="truncate">{property.location}</span>
                  </p>
                  <p className="text-primary-main font-bold text-base md:text-lg">₹ {property.price?.toLocaleString("en-IN")}</p>
                  <div className="flex items-center gap-3 md:gap-4 mt-2 text-xs text-secondary flex-wrap">
                    {property.bedrooms  > 0 && <span className="flex items-center gap-1 shrink-0"><BedDouble size={13} /> {property.bedrooms} Bed</span>}
                    {property.bathrooms > 0 && <span className="flex items-center gap-1 shrink-0"><Bath size={13} /> {property.bathrooms} Bath</span>}
                    {property.area      > 0 && <span className="flex items-center gap-1 shrink-0"><Maximize size={13} /> {property.area} sqft</span>}
                  </div>
                </div>

                <div className="flex items-center gap-2 md:gap-3 shrink-0 pt-1">
                  {/* ✅ visibility toggle with cap + tooltip */}
                  <div className="relative group/tip">
                    <button
                      onClick={() => !toggleBlocked && toggleFrontend(property._id, !isLive)}
                      disabled={toggleBlocked}
                      className={`flex items-center gap-1.5 px-2.5 md:px-3 py-1.5 rounded-r8 text-[11px] md:text-xs font-semibold transition-all duration-200 whitespace-nowrap ${
                        isLive
                          ? "bg-primary-light text-primary-main border border-primary-main/20"
                          : toggleBlocked
                          ? "bg-gray-50 text-gray-300 border border-gray-100 cursor-not-allowed"
                          : "bg-gray-100 text-gray-500 border border-transparent hover:bg-gray-200"
                      }`}
                    >
                      {isLive ? <Eye size={13} /> : <EyeOff size={13} />}
                      <span className="hidden md:inline">
                        {isLive ? "Live" : toggleBlocked ? "Capped" : "Hidden"}
                      </span>
                    </button>

                    {/* tooltip */}
                    {toggleBlocked && (
                      <div className="absolute bottom-full right-0 mb-2 w-44 bg-gray-800 text-white text-[11px] rounded-r8 px-3 py-2 opacity-0 group-hover/tip:opacity-100 transition-opacity pointer-events-none z-30 leading-snug">
                        Max {MAX_FRONTEND} live at once. Hide another to enable this.
                      </div>
                    )}
                  </div>

                  {/* menu */}
                  <div className="relative">
                    <button data-menu onClick={() => setMenuOpen(menuOpen === property._id ? null : property._id)}
                      className="p-2 rounded-r8 hover:bg-gray-100 transition-colors">
                      <MoreVertical size={16} className="text-gray-500" />
                    </button>
                    {menuOpen === property._id && (
                      <div data-menu className="absolute right-0 top-10 w-36 md:w-40 bg-white border border-gray-100 rounded-r16 shadow-[0_8px_30px_rgba(0,0,0,0.08)] z-20 overflow-hidden">
                        <button onClick={() => { setMenuOpen(null); router.push(`/dashboard/elevating/properties/edit/${property._id}`); }}
                          className="w-full px-4 py-2.5 text-sm text-left hover:bg-gray-50 flex items-center gap-2 text-main transition-colors">
                          <Pencil size={14} /> Edit
                        </button>
                        <button onClick={() => setDeleteId(property._id)}
                          className="w-full px-4 py-2.5 text-sm text-left hover:bg-red-50 text-red-600 flex items-center gap-2 transition-colors">
                          <Trash2 size={14} /> Delete
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <ConfirmDeleteModal isOpen={!!deleteId} onClose={() => setDeleteId(null)}
        onConfirm={handleDelete} loading={loading}
        title="Delete Property"
        message="This property will be permanently deleted. This action cannot be undone." />
    </section>
  );
}

function MobileMenu({ property, router, setMenuOpen, setDeleteId }) {
  return (
    <div data-menu className="absolute right-0 top-8 w-36 bg-white border border-gray-100 rounded-r16 shadow-[0_8px_30px_rgba(0,0,0,0.08)] z-20 overflow-hidden">
      <button onClick={() => { setMenuOpen(null); router.push(`/dashboard/elevating/properties/edit/${property._id}`); }}
        className="w-full px-4 py-2.5 text-sm text-left hover:bg-gray-50 flex items-center gap-2 text-main transition-colors">
        <Pencil size={14} /> Edit
      </button>
      <button onClick={() => setDeleteId(property._id)}
        className="w-full px-4 py-2.5 text-sm text-left hover:bg-red-50 text-red-600 flex items-center gap-2 transition-colors">
        <Trash2 size={14} /> Delete
      </button>
    </div>
  );
}