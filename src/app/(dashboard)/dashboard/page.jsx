"use client";
import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Building2, Video, Map, ArrowUpRight, TrendingUp,
  Eye, Clock, ChevronRight, Activity, Plus,
  MapPin, BedDouble, Bath, Maximize, Play,
  ArrowRight, Paintbrush, Building2 as Building2Icon,
  Image as ImageIcon,
} from "lucide-react";

export default function DashboardPage() {
  const router = useRouter();

  const [properties, setProperties] = useState([]);
  const [videos, setVideos] = useState([]);
  const [designs, setDesigns] = useState([]);
  const [mapData, setMapData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const [pRes, vRes, mRes, dRes] = await Promise.all([
          fetch("/api/properties"),
          fetch("/api/videos"),
          fetch("/api/map"),
          fetch("/api/designs"),
        ]);
        const [pData, vData, mData, dData] = await Promise.all([
          pRes.json(),
          vRes.json(),
          mRes.json(),
          dRes.json(),
        ]);
        setProperties(Array.isArray(pData) ? pData : []);
        setVideos(Array.isArray(vData) ? vData : []);
        setDesigns(Array.isArray(dData) ? dData : []);
        setMapData(Array.isArray(mData) ? mData[0] : mData);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const liveProperties = properties.filter((p) => p.showOnFrontend);
  const totalProperties = properties.length;
  const totalVideos = videos.length;
  const totalDesigns = designs.length;
  const interiorCount = designs.filter((d) => d.category === "interior").length;
  const exteriorCount = designs.filter((d) => d.category === "exterior").length;
  const latestVideo = videos[0] || null;
  const latestDesigns = designs.slice(0, 6);

  const fmtDate = (d) =>
    d
      ? new Date(d).toLocaleDateString("en-IN", {
          day: "numeric",
          month: "short",
          year: "numeric",
        })
      : "—";

  return (
    <section className="min-h-screen bg-background px-4 py-6 sm:px-6 sm:py-8 md:px-s40 md:py-s40 rounded-r24">
      <div className="max-w-[1200px] mx-auto space-y-8 md:space-y-s48">
        {/* ══════════ HEADER ══════════ */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <div className="w-2 h-2 rounded-full bg-primary-main animate-pulse" />
              <p className="caption text-primary-main uppercase tracking-[0.2em] font-semibold">
                Overview
              </p>
            </div>
            <h1 className="heading-h2 text-main">Dashboard</h1>
            <p className="body-default text-secondary mt-1">
              Ayansh Elevating Lives — content management
            </p>
          </div>

          <div className="flex items-center gap-2 px-4 py-2.5 bg-gradient-to-r from-primary-light to-primary-light/40 rounded-r16 border border-primary-main/10">
            <Activity size={14} className="text-primary-main" />
            <p className="caption text-primary-main font-semibold">
              {loading ? "..." : `${liveProperties.length} live on website`}
            </p>
          </div>
        </div>

        {/* ══════════ STAT CARDS ══════════ */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 md:gap-s16">
          {[
            {
              label: "Properties",
              value: totalProperties,
              sub: `${liveProperties.length} visible on site`,
              icon: Building2,
              gradient: "from-emerald-500 to-emerald-600",
              bg: "bg-emerald-50",
              text: "text-emerald-600",
              route: "/dashboard/elevating/properties",
            },
            {
              label: "Videos",
              value: totalVideos,
              sub: `${10 - totalVideos} slots remaining`,
              icon: Video,
              gradient: "from-violet-500 to-violet-600",
              bg: "bg-violet-50",
              text: "text-violet-600",
              route: "/dashboard/elevating/video",
            },
            {
              label: "Designs",
              value: totalDesigns,
              sub: `${interiorCount} interior · ${exteriorCount} exterior`,
              icon: ImageIcon,
              gradient: "from-rose-500 to-rose-600",
              bg: "bg-rose-50",
              text: "text-rose-600",
              route: "/dashboard/builder/designs",
            },
            {
              label: "Map Section",
              value: mapData ? "Active" : "—",
              sub: mapData
                ? `Updated ${fmtDate(mapData.updatedAt)}`
                : "Not configured yet",
              icon: Map,
              gradient: "from-amber-500 to-amber-600",
              bg: "bg-amber-50",
              text: "text-amber-600",
              route: "/dashboard/elevating/map",
            },
          ].map(
            ({ label, value, sub, icon: Icon, gradient, bg, text, route }) => (
              <button
                key={label}
                onClick={() => router.push(route)}
                className="group relative text-left bg-white border border-gray-100 rounded-r24 p-4 sm:p-s24 hover:shadow-[0_8px_30px_rgba(0,0,0,0.06)] transition-all duration-300 hover:-translate-y-1 overflow-hidden"
              >
                <div
                  className={`absolute -top-8 -right-8 w-24 h-24 bg-gradient-to-br ${gradient} rounded-full opacity-[0.06] group-hover:opacity-[0.1] transition-opacity`}
                />

                <div className="relative flex items-start justify-between mb-3 sm:mb-s16">
                  <div
                    className={`w-10 h-10 sm:w-11 sm:h-11 rounded-r16 ${bg} flex items-center justify-center`}
                  >
                    <Icon size={18} className={text} />
                  </div>
                  <ArrowUpRight
                    size={14}
                    className="text-gray-300 group-hover:text-primary-main transition-colors duration-200"
                  />
                </div>

                {loading ? (
                  <div className="space-y-2">
                    <div className="h-7 w-12 bg-gray-100 rounded-r8 animate-pulse" />
                    <div className="h-3 w-24 bg-gray-50 rounded-r8 animate-pulse" />
                  </div>
                ) : (
                  <>
                    <p className="heading-h4 sm:heading-h3 text-main leading-none">
                      {value}
                    </p>
                    <p className="caption text-secondary mt-1 leading-relaxed">
                      {sub}
                    </p>
                  </>
                )}
              </button>
            )
          )}
        </div>

        {/* ══════════ MAIN GRID ══════════ */}
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-6 md:gap-s24">
          {/* ────── LEFT: LIVE PROPERTIES (3 cols) ────── */}
          <div className="lg:col-span-3 space-y-4 md:space-y-s16">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="heading-h5 text-main">Live Properties</h2>
                <p className="caption text-secondary mt-0.5">
                  Currently visible on your website
                </p>
              </div>
              <button
                onClick={() => router.push("/dashboard/elevating/properties")}
                className="flex items-center gap-1.5 caption text-primary-main hover:underline font-semibold"
              >
                View all <ChevronRight size={13} />
              </button>
            </div>

            {loading ? (
              <div className="space-y-3">
                {[1, 2, 3].map((i) => (
                  <div
                    key={i}
                    className="flex gap-4 p-4 bg-white border border-gray-100 rounded-r24 animate-pulse"
                  >
                    <div className="w-20 h-16 sm:w-24 sm:h-[70px] rounded-r16 bg-gray-100 shrink-0" />
                    <div className="flex-1 space-y-2.5 py-1">
                      <div className="h-4 bg-gray-100 rounded-r8 w-3/4" />
                      <div className="h-3 bg-gray-50 rounded-r8 w-1/2" />
                      <div className="h-3 bg-gray-50 rounded-r8 w-1/3" />
                    </div>
                  </div>
                ))}
              </div>
            ) : liveProperties.length === 0 ? (
              <EmptyBlock
                icon={Building2}
                title="No live properties"
                sub="Toggle visibility from properties page"
                action="Manage properties"
                onClick={() => router.push("/dashboard/elevating/properties")}
              />
            ) : (
              <div className="space-y-3">
                {liveProperties.slice(0, 5).map((p) => (
                  <div
                    key={p._id}
                    className="group flex gap-3 sm:gap-4 p-3 sm:p-4 bg-white border border-gray-100 rounded-r24 hover:border-primary-main/20 hover:shadow-[0_4px_20px_rgba(0,0,0,0.04)] transition-all duration-200 cursor-pointer"
                    onClick={() =>
                      router.push(
                        `/dashboard/elevating/properties/edit/${p._id}`
                      )
                    }
                  >
                    <div className="w-20 h-16 sm:w-24 sm:h-[70px] rounded-r16 overflow-hidden shrink-0 bg-gray-100">
                      {p.featuredImage ? (
                        <img
                          src={p.featuredImage}
                          alt={p.title}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center">
                          <Building2 size={18} className="text-gray-300" />
                        </div>
                      )}
                    </div>

                    <div className="flex-1 min-w-0 py-0.5">
                      <div className="flex items-center gap-2 mb-1">
                        <p className="text-sm font-semibold text-main truncate">
                          {p.title}
                        </p>
                        <span
                          className={`caption shrink-0 px-2 py-0.5 rounded-full font-semibold ${
                            p.status === "available"
                              ? "bg-emerald-50 text-emerald-600"
                              : p.status === "sold"
                              ? "bg-red-50 text-red-600"
                              : "bg-blue-50 text-blue-600"
                          }`}
                        >
                          {p.status}
                        </span>
                      </div>

                      <p className="caption text-secondary flex items-center gap-1 truncate">
                        <MapPin size={10} className="shrink-0" />
                        <span className="truncate">{p.location}</span>
                      </p>

                      <div className="flex items-center gap-3 mt-1.5">
                        <p className="caption text-primary-main font-bold">
                          ₹ {p.price?.toLocaleString("en-IN")}
                        </p>
                        <div className="hidden sm:flex items-center gap-2 text-secondary">
                          {p.bedrooms > 0 && (
                            <span className="caption flex items-center gap-0.5">
                              <BedDouble size={10} />
                              {p.bedrooms}
                            </span>
                          )}
                          {p.bathrooms > 0 && (
                            <span className="caption flex items-center gap-0.5">
                              <Bath size={10} />
                              {p.bathrooms}
                            </span>
                          )}
                          {p.area > 0 && (
                            <span className="caption flex items-center gap-0.5">
                              <Maximize size={10} />
                              {p.area}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    <ArrowUpRight
                      size={14}
                      className="text-gray-300 group-hover:text-primary-main shrink-0 mt-1 transition-colors"
                    />
                  </div>
                ))}

                {liveProperties.length > 5 && (
                  <button
                    onClick={() =>
                      router.push("/dashboard/elevating/properties")
                    }
                    className="w-full py-3 text-center caption text-primary-main font-semibold hover:bg-primary-light/30 rounded-r16 transition-colors"
                  >
                    +{liveProperties.length - 5} more properties
                  </button>
                )}
              </div>
            )}
          </div>

          {/* ────── RIGHT COLUMN (2 cols) ────── */}
          <div className="lg:col-span-2 space-y-6 md:space-y-s24">
            {/* ── LATEST VIDEO ── */}
            <div className="space-y-3 md:space-y-s12">
              <div className="flex items-center justify-between">
                <h2 className="heading-h6 text-main">Latest Video</h2>
                <button
                  onClick={() => router.push("/dashboard/elevating/video")}
                  className="caption text-primary-main hover:underline font-semibold flex items-center gap-1"
                >
                  Manage <ChevronRight size={12} />
                </button>
              </div>

              {loading ? (
                <div className="rounded-r24 bg-gray-100 animate-pulse h-48" />
              ) : latestVideo ? (
                <div
                  className="group rounded-r24 overflow-hidden bg-white border border-gray-100 hover:border-primary-main/20 hover:shadow-[0_4px_20px_rgba(0,0,0,0.04)] transition-all duration-200 cursor-pointer"
                  onClick={() => router.push("/dashboard/elevating/video")}
                >
                  <div className="relative w-full h-40 sm:h-50 bg-black">
                    <video
                      src={latestVideo.url}
                      className="w-full h-full object-cover"
                      muted
                      playsInline
                      preload="metadata"
                      controls={false}
                      onMouseEnter={(e) => e.target.play().catch(() => {})}
                      onMouseLeave={(e) => {
                        e.target.pause();
                        e.target.currentTime = 0;
                      }}
                    />
                  </div>

                  <div className="p-4 flex items-center justify-between">
                    <div className="flex items-center gap-2 text-secondary">
                      <Clock size={12} />
                      <span className="caption">
                        {fmtDate(latestVideo.createdAt)}
                      </span>
                    </div>
                    <span className="caption px-2.5 py-1 bg-primary-light text-primary-main rounded-full font-semibold">
                      {totalVideos}/10
                    </span>
                  </div>
                </div>
              ) : (
                <EmptyBlock
                  icon={Video}
                  title="No videos"
                  sub="Upload your first video"
                  action="Upload video"
                  onClick={() => router.push("/dashboard/elevating/video/add")}
                />
              )}
            </div>

            {/* ── MAP SECTION ── */}
            <div className="space-y-3 md:space-y-s12">
              <div className="flex items-center justify-between">
                <h2 className="heading-h6 text-main">Map Section</h2>
                <button
                  onClick={() => router.push("/dashboard/elevating/map")}
                  className="caption text-primary-main hover:underline font-semibold flex items-center gap-1"
                >
                  Edit <ChevronRight size={12} />
                </button>
              </div>

              {loading ? (
                <div className="rounded-r24 bg-gray-100 animate-pulse h-36" />
              ) : mapData ? (
                <div
                  className="group rounded-r24 overflow-hidden bg-white border border-gray-100 hover:border-primary-main/20 hover:shadow-[0_4px_20px_rgba(0,0,0,0.04)] transition-all duration-200 cursor-pointer"
                  onClick={() => router.push("/dashboard/elevating/map")}
                >
                  {mapData.image && (
                    <div className="relative h-50 overflow-hidden">
                      <img
                        src={mapData.image}
                        alt="map"
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />
                      <p className="absolute bottom-3 left-4 text-sm text-white font-semibold drop-shadow-sm">
                        {mapData.title}
                      </p>
                    </div>
                  )}
                  <div className="p-4 space-y-1.5">
                    {mapData.price && (
                      <p className="caption text-primary-main font-bold">
                        {mapData.price}
                      </p>
                    )}
                    <div className="flex items-center gap-3 text-secondary">
                      <span className="caption">
                        {mapData.points?.length || 0} highlights
                      </span>
                      {mapData.video && (
                        <>
                          <span className="w-1 h-1 rounded-full bg-gray-300" />
                          <span className="caption flex items-center gap-1">
                            <Play size={9} /> Video
                          </span>
                        </>
                      )}
                    </div>
                    <p className="caption text-secondary/70 flex items-center gap-1">
                      <Clock size={10} /> {fmtDate(mapData.updatedAt)}
                    </p>
                  </div>
                </div>
              ) : (
                <EmptyBlock
                  icon={Map}
                  title="Map not set"
                  sub="Configure your site map"
                  action="Set up map"
                  onClick={() => router.push("/dashboard/elevating/map")}
                />
              )}
            </div>

          </div>
        </div>
            {/* ── QUICK ACTIONS ── */}
            <div className="space-y-2.5">
              <h2 className="heading-h6 text-main">Quick Actions</h2>
              <div className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-1 gap-2">
                {[
                  {
                    label: "Add Property",
                    route: "/dashboard/elevating/properties/add",
                    icon: Building2,
                    color: "text-emerald-600 bg-emerald-50",
                  },
                  {
                    label: "Upload Video",
                    route: "/dashboard/elevating/video/add",
                    icon: Video,
                    color: "text-violet-600 bg-violet-50",
                  },
                  {
                    label: "Upload Design",
                    route: "/dashboard/builder/designs/add",
                    icon: ImageIcon,
                    color: "text-rose-600 bg-rose-50",
                  },
                  {
                    label: "Edit Map",
                    route: "/dashboard/elevating/map",
                    icon: Map,
                    color: "text-amber-600 bg-amber-50",
                  },
                ].map(({ label, route, icon: Icon, color }) => (
                  <button
                    key={label}
                    onClick={() => router.push(route)}
                    className="group w-full flex items-center justify-between px-4 py-3 rounded-r16 bg-white border border-gray-100 hover:border-primary-main/20 hover:shadow-sm transition-all duration-200"
                  >
                    <div className="flex items-center gap-3">
                      <div
                        className={`w-8 h-8 rounded-r8 ${color} flex items-center justify-center`}
                      >
                        <Icon size={14} />
                      </div>
                      <span className="text-sm font-medium text-main">
                        {label}
                      </span>
                    </div>
                    <Plus
                      size={14}
                      className="text-gray-300 group-hover:text-primary-main transition-colors"
                    />
                  </button>
                ))}
              </div>
            </div>

        {/* ══════════ LATEST DESIGNS ══════════ */}
        <div className="space-y-4 md:space-y-s16">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="heading-h5 text-main">Latest Designs</h2>
              <p className="caption text-secondary mt-0.5">
                {interiorCount} interior · {exteriorCount} exterior
              </p>
            </div>
            <button
              onClick={() => router.push("/dashboard/builder/designs")}
              className="flex items-center gap-1.5 caption text-primary-main hover:underline font-semibold"
            >
              View all <ChevronRight size={13} />
            </button>
          </div>

          {loading ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 md:gap-s16">
              {[1, 2, 3, 4, 5, 6].map((i) => (
                <div
                  key={i}
                  className="aspect-square rounded-r16 sm:rounded-r24 bg-gray-100 animate-pulse"
                />
              ))}
            </div>
          ) : latestDesigns.length === 0 ? (
            <EmptyBlock
              icon={ImageIcon}
              title="No designs yet"
              sub="Upload your first interior or exterior design"
              action="Upload design"
              onClick={() => router.push("/dashboard/builder/designs/add")}
            />
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 md:gap-s16">
              {latestDesigns.map((design) => (
                <div
                  key={design._id}
                  className="group relative aspect-square rounded-r16 sm:rounded-r24 overflow-hidden bg-gray-100 cursor-pointer"
                  onClick={() => router.push("/dashboard/builder/designs")}
                >
                  <img
                    src={design.image}
                    alt={design.category}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />

                  <div className="absolute inset-0 bg-black/0 group-hover:bg-black/30 transition-colors duration-300" />

                  {/* Category badge */}
                  <span
                    className={`absolute top-2 left-2 text-[8px] sm:text-[10px] px-1.5 sm:px-2 py-0.5 rounded-r8 font-semibold capitalize ${
                      design.category === "interior"
                        ? "bg-violet-100 text-violet-700"
                        : "bg-sky-100 text-sky-700"
                    }`}
                  >
                    {design.category === "interior" ? (
                      <span className="flex items-center gap-1">
                        <Paintbrush size={8} className="hidden sm:block" />
                        Interior
                      </span>
                    ) : (
                      <span className="flex items-center gap-1">
                        <Building2 size={8} className="hidden sm:block" />
                        Exterior
                      </span>
                    )}
                  </span>

                  {/* Date */}
                  <div className="absolute bottom-1.5 right-1.5 sm:bottom-2 sm:right-2 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                    <span className="caption text-white/80 text-[8px] sm:text-[10px] bg-black/40 backdrop-blur-sm px-1.5 py-0.5 rounded-r8 flex items-center gap-1">
                      <Clock size={8} />
                      {fmtDate(design.createdAt)}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

/* ═══════════ EMPTY STATE BLOCK ═══════════ */
function EmptyBlock({ icon: Icon, title, sub, action, onClick }) {
  return (
    <div className="flex flex-col items-center justify-center py-10 sm:py-s32 border-2 border-dashed border-gray-200 rounded-r24 bg-gray-50/30">
      <div className="w-12 h-12 rounded-full bg-gray-100 flex items-center justify-center mb-3">
        <Icon size={20} className="text-gray-400" />
      </div>
      <p className="text-sm font-medium text-main mb-0.5">{title}</p>
      <p className="caption text-secondary mb-4">{sub}</p>
      <button
        onClick={onClick}
        className="flex items-center gap-1.5 caption text-primary-main font-semibold hover:underline"
      >
        {action} <ArrowRight size={12} />
      </button>
    </div>
  );
}