"use client";
import React, { useEffect, useState, useMemo, useCallback } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowLeft, Phone, MapPin, Building2, Trash2,
  CheckCircle2, Clock, Search, Loader2,
  User, AlertCircle, MessageSquare, Eye, X,
} from "lucide-react";
import ConfirmDeleteModal from "@/components/ui/ConfirmDeleteModal";

const timeAgo = (d) => {
  if (!d) return "";
  const m = Math.floor((Date.now() - new Date(d)) / 60000);
  if (m < 1) return "Just now";
  if (m < 60) return `${m}m ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h ago`;
  const dy = Math.floor(h / 24);
  if (dy < 30) return `${dy}d ago`;
  return new Date(d).toLocaleDateString("en-IN", { day: "numeric", month: "short" });
};

const TABS = [
  { key: "all", label: "All", icon: User },
  { key: "new", label: "New", icon: AlertCircle },
  { key: "contacted", label: "Contacted", icon: CheckCircle2 },
];

export default function LeadsPage() {
  const router = useRouter();
  const [leads, setLeads] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [tab, setTab] = useState("all");
  const [deleteId, setDeleteId] = useState(null);
  const [delLoading, setDelLoading] = useState(false);
  const [togglingId, setTogglingId] = useState(null);
  const [expandedId, setExpandedId] = useState(null);

  const fetchLeads = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/leads");
      const d = await res.json();
      setLeads(Array.isArray(d) ? d : []);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchLeads(); }, [fetchLeads]);

  const counts = useMemo(() => ({
    all: leads.length,
    new: leads.filter((l) => l.status === "new").length,
    contacted: leads.filter((l) => l.status === "contacted").length,
  }), [leads]);

  const filtered = useMemo(() => leads.filter((l) => {
    if (tab !== "all" && l.status !== tab) return false;
    if (!search) return true;
    const q = search.toLowerCase();
    return l.name?.toLowerCase().includes(q) || l.phone?.includes(q) ||
      l.location?.toLowerCase().includes(q) || l.propertyId?.title?.toLowerCase().includes(q);
  }), [leads, tab, search]);

  const toggleStatus = useCallback(async (lead) => {
    const next = lead.status === "new" ? "contacted" : "new";
    setTogglingId(lead._id);
    setLeads((p) => p.map((l) => (l._id === lead._id ? { ...l, status: next } : l)));
    try {
      await fetch("/api/leads", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: lead._id, status: next }),
      });
    } catch { fetchLeads(); }
    finally { setTogglingId(null); }
  }, [fetchLeads]);

  const handleDelete = useCallback(async () => {
    setDelLoading(true);
    setLeads((p) => p.filter((l) => l._id !== deleteId));
    try {
      await fetch("/api/leads", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: deleteId }),
      });
    } catch { fetchLeads(); }
    finally { setDelLoading(false); setDeleteId(null); }
  }, [deleteId, fetchLeads]);

  return (
    <section className="min-h-screen bg-background rounded-r24 px-4 py-6 sm:px-6 sm:py-8 md:px-s40 md:py-s40 overflow-hidden">
      <div className="max-w-[1100px] mx-auto space-y-6 md:space-y-s32">

        {/* ══ HEADER ══ */}
        <div>
          <button onClick={() => router.push("/dashboard/elevating")}
            className="flex items-center gap-2 text-sm text-secondary hover:text-main transition-colors mb-5">
            <ArrowLeft size={14} /> Back
          </button>
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <div className="flex items-center gap-2 mb-1.5">
                <div className="w-2 h-2 rounded-full bg-primary-main animate-pulse" />
                <p className="caption text-primary-main uppercase tracking-[0.2em] font-semibold">CRM</p>
              </div>
              <h1 className="heading-h2 text-main">Leads</h1>
              <p className="body-default text-secondary mt-1">Property enquiries from your website</p>
            </div>
            {!loading && counts.new > 0 && (
              <div className="flex items-center gap-2 px-4 py-2 bg-amber-50 border border-amber-200/40 rounded-r16">
                <div className="w-2 h-2 rounded-full bg-amber-500 animate-pulse" />
                <p className="caption text-amber-700 font-semibold">{counts.new} new</p>
              </div>
            )}
          </div>
        </div>

        {/* ══ STATS ══ */}
        <div className="grid grid-cols-3 gap-3 overflow-x-auto">
          {[
            { label: "Total", value: counts.all, icon: User, bg: "bg-gray-50", text: "text-gray-600" },
            { label: "New", value: counts.new, icon: AlertCircle, bg: "bg-amber-50", text: "text-amber-600" },
            { label: "Contacted", value: counts.contacted, icon: CheckCircle2, bg: "bg-emerald-50", text: "text-emerald-600" },
          ].map(({ label, value, icon: Icon, bg, text }) => (
            <div key={label} className="bg-white border border-gray-100 rounded-r16 sm:rounded-r24 p-4 sm:p-s24 shrink-0 w-full">
              <div className={`w-9 h-9 rounded-r8 ${bg} flex items-center justify-center mb-3`}>
                <Icon size={15} className={text} />
              </div>
              {loading
                ? <div className="h-7 w-10 bg-gray-100 rounded-r8 animate-pulse" />
                : <p className="text-2xl font-bold text-main">{value}</p>}
              <p className="caption text-secondary mt-0.5">{label}</p>
            </div>
          ))}
        </div>

        {/* ══ FILTERS ══ */}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex gap-1.5 p-1 bg-gray-100/80 rounded-r16 w-fit overflow-x-auto">
            {TABS.map((t) => (
              <button key={t.key} onClick={() => setTab(t.key)}
                className={`flex items-center gap-1.5 px-3.5 py-2 rounded-r8 text-xs font-medium transition-all whitespace-nowrap shrink-0 ${
                  tab === t.key ? "bg-white text-main shadow-sm" : "text-secondary hover:text-main"
                }`}>
                <t.icon size={12} /> {t.label}
                <span className="opacity-50">({counts[t.key]})</span>
              </button>
            ))}
          </div>
          <div className="relative w-full sm:w-auto">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input value={search} onChange={(e) => setSearch(e.target.value)}
              placeholder="Search leads..."
              className="w-full sm:w-[240px] pl-9 pr-8 py-2.5 border border-gray-200 rounded-r16 text-sm focus:border-primary-main focus:ring-2 focus:ring-primary-main/10 outline-none transition-all" />
            {search && (
              <button onClick={() => setSearch("")} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-main">
                <X size={13} />
              </button>
            )}
          </div>
        </div>

        {/* ══ LIST ══ */}
        {loading && (
          <div className="space-y-3 overflow-hidden">
            {[1, 2, 3].map((i) => (
              <div key={i} className="bg-white border border-gray-100 rounded-r24 p-5 animate-pulse flex gap-4">
                <div className="w-14 h-14 sm:w-20 sm:h-20 rounded-r16 bg-gray-100 shrink-0" />
                <div className="flex-1 space-y-3 py-1">
                  <div className="h-4 bg-gray-100 rounded w-1/3" />
                  <div className="h-3 bg-gray-50 rounded w-1/4" />
                </div>
              </div>
            ))}
          </div>
        )}

        {!loading && filtered.length === 0 && (
          <div className="text-center py-16">
            <div className="w-14 h-14 rounded-full bg-gray-50 flex items-center justify-center mx-auto mb-3">
              <User size={24} className="text-gray-300" />
            </div>
            <p className="heading-h6 text-main mb-1">{search ? "No results" : "No leads yet"}</p>
            <p className="caption text-secondary">
              {search ? "Try a different search" : "Leads appear when visitors enquire"}
            </p>
          </div>
        )}

        {!loading && filtered.length > 0 && (
          <div className="space-y-3 overflow-hidden">
            {filtered.map((lead) => {
              const img = lead.propertyId?.featuredImage;
              const propTitle = lead.propertyId?.title;
              const propId = lead.propertyId?._id;
              const isNew = lead.status === "new";
              const open = expandedId === lead._id;

              return (
                <div key={lead._id}
                  className={`bg-white border rounded-r24 overflow-hidden transition-all hover:shadow-[0_4px_20px_rgba(0,0,0,0.04)] ${
                    isNew ? "border-amber-200/60" : "border-gray-100"
                  }`}>

                  {isNew && <div className="h-0.5 bg-gradient-to-r from-green-800 to-green-700" />}

                  <div className="p-4 sm:p-5">
                    {/* ── ROW ── */}
                    <div className="flex gap-3 sm:gap-4 min-w-0">
                      {/* Image */}
                      {img ? (
                        <div className="w-14 h-14 sm:w-20 sm:h-20 rounded-r16 overflow-hidden bg-gray-100 shrink-0">
                          <img src={img} alt="" className="w-full h-full object-cover" />
                        </div>
                      ) : (
                        <div className="w-14 h-14 sm:w-20 sm:h-20 rounded-r16 bg-primary-light/60 flex items-center justify-center shrink-0">
                          <span className="text-lg sm:text-2xl font-bold text-primary-main">
                            {lead.name?.[0]?.toUpperCase()}
                          </span>
                        </div>
                      )}

                      {/* Info */}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap mb-1">
                          <h3 className="text-sm sm:text-base font-semibold text-main truncate">
                            {lead.name}
                          </h3>
                          <StatusBadge status={lead.status} />
                          <span className="caption text-secondary/50 ml-auto shrink-0 hidden sm:block">
                            {timeAgo(lead.createdAt)}
                          </span>
                        </div>

                        <a href={`tel:${lead.phone}`}
                          className="inline-flex items-center gap-1.5 caption text-primary-main font-medium hover:underline mb-1.5 truncate">
                          <Phone size={11} /> {lead.phone}
                        </a>

                        <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
                          {propTitle && (
                            <p className="caption text-main font-medium flex items-center gap-1.5 truncate">
                              <Building2 size={11} className="shrink-0 text-secondary" />
                              <span className="truncate">{propTitle}</span>
                            </p>
                          )}
                          {lead.location && !propTitle && (
                            <p className="caption text-secondary flex items-center gap-1.5 truncate">
                              <MapPin size={11} className="shrink-0" />
                              <span className="truncate">{lead.location}</span>
                            </p>
                          )}
                          {(lead.price || lead.propertyId?.price) && (
                            <p className="caption text-primary-main font-semibold">
                              ₹ {lead.propertyId?.price?.toLocaleString("en-IN") || lead.price}
                            </p>
                          )}
                          <span className="caption text-secondary/50 sm:hidden flex items-center gap-1">
                            <Clock size={9} /> {timeAgo(lead.createdAt)}
                          </span>
                        </div>

                        {lead.message && (
                          <button onClick={() => setExpandedId(open ? null : lead._id)}
                            className="mt-1.5 caption text-secondary hover:text-main flex items-center gap-1.5 truncate">
                            <MessageSquare size={10} />
                            <span className={open ? "" : "line-clamp-1 truncate"}>{lead.message}</span>
                          </button>
                        )}
                      </div>
                    </div>

                    {/* ── ACTIONS ── */}
                    <div className="flex items-center gap-2 mt-3 pt-3 border-t border-gray-50">
                      <button onClick={() => toggleStatus(lead)} disabled={togglingId === lead._id}
                        className={`flex-1 sm:flex-none flex items-center justify-center gap-1.5 px-4 py-2 rounded-r8 caption font-semibold transition-all disabled:opacity-50 ${
                          isNew
                            ? "bg-emerald-50 text-emerald-600 hover:bg-emerald-100"
                            : "bg-gray-100 text-secondary hover:bg-gray-200"
                        }`}>
                        {togglingId === lead._id
                          ? <Loader2 size={12} className="animate-spin" />
                          : isNew
                            ? <><CheckCircle2 size={12} /> Contacted</>
                            : <><Clock size={12} /> pending</>}
                      </button>

                      {propId && (
                        <button onClick={() => window.open(`${process.env.NEXT_PUBLIC_FRONTEND_URL}/properties/${propId}`, "_blank")}
                          className="flex-1 sm:flex-none flex items-center justify-center gap-1.5 px-4 py-2 rounded-r8 bg-gray-50 text-secondary caption font-medium hover:bg-gray-100 transition-colors">
                          <Eye size={12} /> Property
                        </button>
                      )}

                      <button onClick={() => setDeleteId(lead._id)}
                        className="w-9 h-9 flex items-center justify-center rounded-r8 border border-gray-100 hover:bg-red-50 hover:border-red-200 transition-all shrink-0">
                        <Trash2 size={13} className="text-gray-400" />
                      </button>
                    </div>

                    {open && lead.message && (
                      <div className="mt-3 p-3 bg-gray-50 rounded-r16 border border-gray-100">
                        <p className="caption text-secondary font-semibold mb-1 flex items-center gap-1.5">
                          <MessageSquare size={11} /> Message
                        </p>
                        <p className="text-sm text-main leading-relaxed whitespace-pre-wrap">{lead.message}</p>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {!loading && filtered.length > 0 && (
          <p className="text-center caption text-secondary/50">
            {filtered.length} of {leads.length} leads
          </p>
        )}
      </div>

      <ConfirmDeleteModal isOpen={!!deleteId} onClose={() => setDeleteId(null)}
        onConfirm={handleDelete} loading={delLoading}
        title="Delete Lead" message="This lead will be permanently removed." />
    </section>
  );
}

function StatusBadge({ status }) {
  const isNew = status === "new";
  return (
    <span className={`inline-flex items-center gap-1 text-[10px] px-2 py-0.5 rounded-full font-semibold shrink-0 ${
      isNew ? "bg-emerald-50 text-emerald-600 border border-emerald-200" : " bg-amber-50 text-amber-700 border border-amber-200"
    }`}>
      <span className={`w-1.5 h-1.5 rounded-full ${isNew ? "bg-emerald-500" : " bg-amber-500 animate-pulse"}`} />
      {isNew ? "Contacted" : "New"}
    </span>
  );
}