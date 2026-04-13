"use client";
import React, { useEffect, useState, useMemo, useCallback } from "react";
import {
  Phone, Trash2, CheckCircle2, Clock, Loader2,
  User, AlertCircle, Building2, MessageSquare,
} from "lucide-react";
import ConfirmDeleteModal from "@/components/ui/ConfirmDeleteModal";

const TABS = [
  { key: "all", label: "All" },
  { key: "pending", label: "Pending" },
  { key: "resolved", label: "Resolved" },
];

const COMPANIES = [
  { key: "all", label: "All" },
  { key: "elevating", label: "Elevating" },
  { key: "builders", label: "Builders" },
  { key: "civil", label: "Civil" },
  { key: "infra", label: "Infra" },
];

const COMPANY_LABEL = {
  elevating: "Elevating Lives",
  builders: "Builders & Developers",
  civil: "Civil Solutions",
  infra: "Infra Build",
};

const COMPANY_COLOR = {
  elevating: "bg-blue-50 text-green-700",
  builders: "bg-amber-50 text-amber-700",
  civil: "bg-yellow-50 text-yellow-700",
  infra: "bg-sky-50 text-sky-700",
};

const timeAgo = (d) => {
  if (!d) return "";
  const m = Math.floor((Date.now() - new Date(d)) / 60000);
  if (m < 1) return "Just now";
  if (m < 60) return `${m}m ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h ago`;
  const dy = Math.floor(h / 24);
  if (dy < 30) return `${dy}d ago`;
  return new Date(d).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
  });
};

export default function ContactsPage() {
  const [contacts, setContacts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState("all");
  const [company, setCompany] = useState("all");
  const [deleteId, setDeleteId] = useState(null);
  const [delLoading, setDelLoading] = useState(false);
  const [updatingId, setUpdatingId] = useState(null);
  const [expandedId, setExpandedId] = useState(null);

  const fetchContacts = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/contact");
      const d = await res.json();
      setContacts(Array.isArray(d) ? d : []);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchContacts();
  }, [fetchContacts]);

  const counts = useMemo(() => {
    const s = { all: contacts.length, pending: 0, resolved: 0 };
    const c = {
      all: contacts.length,
      elevating: 0,
      builders: 0,
      civil: 0,
      infra: 0,
    };
    contacts.forEach((ct) => {
      if (s[ct.status] !== undefined) s[ct.status]++;
      if (c[ct.company] !== undefined) c[ct.company]++;
    });
    return { s, c };
  }, [contacts]);

  const filtered = useMemo(() => {
    return contacts.filter((ct) => {
      if (tab !== "all" && ct.status !== tab) return false;
      if (company !== "all" && ct.company !== company) return false;
      return true;
    });
  }, [contacts, tab, company]);

  const toggleStatus = useCallback(
    async (contact) => {
      const next = contact.status === "pending" ? "resolved" : "pending";
      setUpdatingId(contact._id);
      setContacts((p) =>
        p.map((c) => (c._id === contact._id ? { ...c, status: next } : c))
      );
      try {
        await fetch("/api/contact", {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ id: contact._id, status: next }),
        });
      } catch {
        fetchContacts();
      } finally {
        setUpdatingId(null);
      }
    },
    [fetchContacts]
  );

  const handleDelete = useCallback(async () => {
    setDelLoading(true);
    setContacts((p) => p.filter((c) => c._id !== deleteId));
    try {
      await fetch("/api/contact", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: deleteId }),
      });
    } catch {
      fetchContacts();
    } finally {
      setDelLoading(false);
      setDeleteId(null);
    }
  }, [deleteId, fetchContacts]);

  return (
    <section className="w-full min-h-screen bg-background px-4 py-4 sm:px-6 sm:py-8 md:px-s40 md:py-s40">
      <div className="w-full max-w-[1000px] mx-auto space-y-4 sm:space-y-6 md:space-y-8">
        {/* ══ TITLE ══ */}
        <div className="w-full flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <h1 className="heading-h3 sm:heading-h2 text-main">Contacts</h1>
          {!loading && counts.s.pending > 0 && (
            <div className="flex items-center gap-2 px-3 sm:px-4 py-1.5 sm:py-2 bg-amber-50 border border-amber-200/40 rounded-r8 sm:rounded-r16 w-fit">
              <div className="w-2 h-2 rounded-full bg-amber-500 animate-pulse shrink-0" />
              <p className="caption text-amber-700 font-semibold whitespace-nowrap">
                {counts.s.pending} pending
              </p>
            </div>
          )}
        </div>

        {/* ══ STATUS TABS — STACKED ON MOBILE ══ */}
        <div className="w-full flex flex-wrap gap-2 sm:gap-1.5 p-1 bg-gray-100/80 rounded-r8 sm:rounded-r16">
          {TABS.map((t) => (
            <button
              key={t.key}
              onClick={() => setTab(t.key)}
              className={`flex-1 min-w-[80px] sm:flex-none px-3 sm:px-4 py-2 rounded-r8 text-xs font-medium transition-all whitespace-nowrap ${
                tab === t.key
                  ? "bg-white text-main shadow-sm"
                  : "text-secondary hover:text-main"
              }`}
            >
              {t.label}
              <span className="ml-1 opacity-50">({counts.s[t.key]})</span>
            </button>
          ))}
        </div>

        {/* ══ COMPANY FILTER — STACKED ON MOBILE ══ */}
        <div className="w-full flex flex-wrap gap-2">
          {COMPANIES.map((c) => (
            <button
              key={c.key}
              onClick={() => setCompany(c.key)}
              className={`px-3 sm:px-4 py-2 rounded-r8 text-xs font-medium whitespace-nowrap transition-all ${
                company === c.key
                  ? "bg-primary-main text-white shadow-sm"
                  : "bg-gray-100 text-secondary hover:bg-gray-200"
              }`}
            >
              {c.label}
              <span className="ml-1 opacity-50">({counts.c[c.key]})</span>
            </button>
          ))}
        </div>

        {/* ══ LOADING ══ */}
        {loading && (
          <div className="w-full space-y-3">
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className="w-full bg-white border border-gray-100 rounded-r16 sm:rounded-r24 p-4 sm:p-5 animate-pulse"
              >
                <div className="flex gap-3 sm:gap-4">
                  <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-gray-100 shrink-0" />
                  <div className="flex-1 space-y-2 sm:space-y-3">
                    <div className="h-4 bg-gray-100 rounded w-2/3" />
                    <div className="h-3 bg-gray-50 rounded w-1/2" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* ══ EMPTY ══ */}
        {!loading && filtered.length === 0 && (
          <div className="w-full text-center py-12 sm:py-16">
            <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-full bg-gray-50 flex items-center justify-center mx-auto mb-3">
              <User size={24} className="text-gray-300" />
            </div>
            <p className="heading-h6 text-main mb-1">No contacts</p>
            <p className="caption text-secondary">
              Contacts appear when visitors submit the form
            </p>
          </div>
        )}

        {/* ══ CONTACT CARDS ══ */}
        {!loading && filtered.length > 0 && (
          <div className="w-full space-y-3">
            {filtered.map((ct) => {
              const isPending = ct.status === "pending";
              const isOpen = expandedId === ct._id;

              return (
                <div
                  key={ct._id}
                  className={`w-full bg-white border rounded-r16 sm:rounded-r24 overflow-hidden transition-all hover:shadow-[0_4px_20px_rgba(0,0,0,0.04)] ${
                    isPending ? "border-amber-200/60" : "border-gray-100"
                  }`}
                >
                  {isPending && (
                    <div className="h-0.5 w-full bg-gradient-to-r from-amber-400 to-amber-500" />
                  )}

                  <div className="w-full p-4 sm:p-5">
                    {/* Top row: avatar + info */}
                    <div className="w-full flex gap-3 sm:gap-4 mb-3">
                      {/* Avatar */}
                      <div className="w-10 h-10 sm:w-12 sm:h-12 md:w-14 md:h-14 rounded-full bg-primary-light/20 flex items-center justify-center shrink-0">
                        <span className="text-base sm:text-lg md:text-xl font-bold text-primary-main">
                          {ct.name?.[0]?.toUpperCase()}
                        </span>
                      </div>

                      {/* Info container */}
                      <div className="flex-1 min-w-0">
                        {/* Name */}
                        <h3 className="text-sm sm:text-base font-semibold text-main truncate mb-1">
                          {ct.name}
                        </h3>

                        {/* Badges row */}
                        <div className="flex flex-wrap gap-1.5 mb-2">
                          {/* Status badge */}
                          <span
                            className={`inline-flex items-center gap-1 text-[9px] sm:text-[10px] px-2 py-0.5 rounded-full font-semibold border shrink-0 ${
                              isPending
                                ? "bg-amber-50 text-amber-700 border-amber-200"
                                : "bg-emerald-50 text-emerald-600 border-emerald-200"
                            }`}
                          >
                            <span
                              className={`w-1 h-1 sm:w-1.5 sm:h-1.5 rounded-full ${
                                isPending
                                  ? "bg-amber-500 animate-pulse"
                                  : "bg-emerald-500"
                              }`}
                            />
                            {isPending ? "Pending" : "Resolved"}
                          </span>

                          {/* Company badge */}
                          <span
                            className={`inline-flex text-[9px] sm:text-[10px] px-2 py-0.5 rounded-full font-semibold shrink-0 ${
                              COMPANY_COLOR[ct.company] ||
                              "bg-gray-100 text-gray-600"
                            }`}
                          >
                            {COMPANY_LABEL[ct.company] || ct.company}
                          </span>
                        </div>

                        {/* Contact info */}
                        <div className="space-y-1 mb-2">
                          <a
                            href={`tel:${ct.phone}`}
                            className="inline-flex items-center gap-1 text-xs sm:caption text-primary-main font-medium hover:underline w-full"
                          >
                            <Phone size={12} className="shrink-0" />
                            <span className="truncate">+91 {ct.phone}</span>
                          </a>

                          <p className="text-xs sm:caption text-secondary/50 flex items-center gap-1">
                            <Clock size={10} className="shrink-0" />
                            {timeAgo(ct.createdAt)}
                          </p>
                        </div>

                        {/* Message preview */}
                        {ct.description && (
                          <button
                            onClick={() =>
                              setExpandedId(isOpen ? null : ct._id)
                            }
                            className="text-xs cursor-pointer sm:caption text-secondary hover:text-main flex items-start gap-1 transition-colors text-left w-full"
                          >
                            <MessageSquare
                              size={11}
                              className="shrink-0 mt-0.5"
                            />
                            <span className={isOpen ? "" : "line-clamp-2"}>
                              {ct.description}
                            </span>
                          </button>
                        )}
                      </div>
                    </div>

                    {/* Expanded message */}
                    {isOpen && ct.description && (
                      <div className="w-full p-3 sm:p-4 bg-gray-50 rounded-r8 sm:rounded-r16 border border-gray-100 mb-3">
                        <p className="text-xs sm:caption text-secondary font-semibold mb-2 flex items-center gap-1">
                          <MessageSquare size={11} className="shrink-0" />
                          Full Message
                        </p>
                        <p className="text-xs sm:text-sm text-main leading-relaxed whitespace-pre-wrap break-words">
                          {ct.description}
                        </p>
                      </div>
                    )}

                    {/* Action buttons */}
                    <div className="w-full flex gap-2 pt-3 border-t border-gray-50">
                      <button
                        onClick={() => toggleStatus(ct)}
                        disabled={updatingId === ct._id}
                        className={`flex-1 flex items-center justify-center gap-1.5 px-3 py-2 rounded-r8 text-xs sm:caption font-semibold transition-all disabled:opacity-50 cursor-pointer ${
                          isPending
                            ? "bg-amber-50 text-amber-600 hover:bg-amber-100"
                            : " bg-emerald-50 text-emerald-600 hover:bg-emerald-100"
                        }`}
                      >
                        {updatingId === ct._id ? (
                          <Loader2 size={12} className="animate-spin" />
                        ) : isPending ? (
                          <>
                            <CheckCircle2 size={12} className="shrink-0" />
                            <span className="cursor-pointer ">Resolve</span>
                          </>
                        ) : (
                          <>
                            
                            <span className=" cursor-pointer">Resolved</span>
                          </>
                        )}
                      </button>

                      <button
                        onClick={() => setDeleteId(ct._id)}
                        className="w-10 h-10 flex items-center justify-center rounded-r8 border border-gray-100 hover:bg-red-50 hover:border-red-200 transition-all shrink-0"
                      >
                        <Trash2 size={14} className="text-gray-400" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Footer text */}
        {!loading && filtered.length > 0 && (
          <p className="w-full text-center text-xs sm:caption text-secondary/50">
            {filtered.length} of {contacts.length}
          </p>
        )}
      </div>

      <ConfirmDeleteModal
        isOpen={!!deleteId}
        onClose={() => setDeleteId(null)}
        onConfirm={handleDelete}
        loading={delLoading}
        title="Delete Contact"
        message="This contact will be permanently removed."
      />
    </section>
  );
}