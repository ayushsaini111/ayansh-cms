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
    <section className="min-h-screen bg-background rounded-r16 sm:rounded-r24 px-3 py-4 sm:px-6 sm:py-8 md:px-s40 md:py-s40">
      <div className="max-w-[1000px] mx-auto space-y-4 sm:space-y-6 md:space-y-s32">
        {/* ══ TITLE ══ */}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <h1 className="heading-h3 sm:heading-h2 text-main">Contacts</h1>
          {!loading && counts.s.pending > 0 && (
            <div className="flex items-center gap-2 px-3 sm:px-4 py-1.5 sm:py-2 bg-amber-50 border border-amber-200/40 rounded-r8 sm:rounded-r16 w-fit">
              <div className="w-2 h-2 rounded-full bg-amber-500 animate-pulse" />
              <p className="caption text-amber-700 font-semibold">
                {counts.s.pending} pending
              </p>
            </div>
          )}
        </div>

        {/* ══ STATUS TABS ══ */}
        <div className="flex gap-1 sm:gap-1.5 p-1 bg-gray-100/80 rounded-r8 sm:rounded-r16 w-full sm:w-fit overflow-x-auto no-scrollbar">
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
              <span className="ml-1 opacity-50">({counts.s[t.key]})</span>
            </button>
          ))}
        </div>

        {/* ══ COMPANY FILTER ══ */}
        <div className="flex gap-1.5 sm:gap-2 overflow-x-auto no-scrollbar -mx-3 px-3 sm:mx-0 sm:px-0 pb-1">
          {COMPANIES.map((c) => (
            <button
              key={c.key}
              onClick={() => setCompany(c.key)}
              className={`px-3 sm:px-4 py-1.5 sm:py-2 rounded-r8 text-[11px] sm:text-xs font-medium whitespace-nowrap transition-all shrink-0 ${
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
          <div className="space-y-3">
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className="bg-white border border-gray-100 rounded-r16 sm:rounded-r24 p-4 sm:p-5 animate-pulse flex gap-3 sm:gap-4"
              >
                <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-gray-100 shrink-0" />
                <div className="flex-1 space-y-2 sm:space-y-3 py-1">
                  <div className="h-4 bg-gray-100 rounded w-2/3 sm:w-1/3" />
                  <div className="h-3 bg-gray-50 rounded w-1/2 sm:w-1/4" />
                </div>
              </div>
            ))}
          </div>
        )}

        {/* ══ EMPTY ══ */}
        {!loading && filtered.length === 0 && (
          <div className="text-center py-12 sm:py-16">
            <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-full bg-gray-50 flex items-center justify-center mx-auto mb-3">
              <User size={20} className="text-gray-300 sm:hidden" />
              <User size={24} className="text-gray-300 hidden sm:block" />
            </div>
            <p className="heading-h6 text-main mb-1">No contacts</p>
            <p className="caption text-secondary">
              Contacts appear when visitors submit the form
            </p>
          </div>
        )}

        {/* ══ CARDS ══ */}
        {!loading && filtered.length > 0 && (
          <div className="space-y-2.5 sm:space-y-3">
            {filtered.map((ct) => {
              const isPending = ct.status === "pending";
              const isOpen = expandedId === ct._id;

              return (
                <div
                  key={ct._id}
                  className={`bg-white border rounded-r16 sm:rounded-r24 overflow-hidden transition-all hover:shadow-[0_4px_20px_rgba(0,0,0,0.04)] ${
                    isPending ? "border-amber-200/60" : "border-gray-100"
                  }`}
                >
                  {isPending && (
                    <div className="h-0.5 bg-gradient-to-r from-amber-400 to-amber-500" />
                  )}

                  <div className="p-3 sm:p-4 md:p-5">
                    <div className="flex gap-2.5 sm:gap-3 md:gap-4">
                      {/* Avatar */}
                      <div className="w-10 h-10 sm:w-12 sm:h-12 md:w-14 md:h-14 rounded-full bg-primary-light/20 flex items-center justify-center shrink-0">
                        <span className="text-base sm:text-lg md:text-xl font-bold text-primary-main">
                          {ct.name?.[0]?.toUpperCase()}
                        </span>
                      </div>

                      {/* Info */}
                      <div className="flex-1 min-w-0">
                        {/* Name + badges row */}
                        <div className="flex items-start sm:items-center gap-1.5 sm:gap-2 flex-wrap mb-1">
                          <h3 className="text-sm sm:text-base font-semibold text-main truncate max-w-[140px] sm:max-w-[200px] md:max-w-[280px]">
                            {ct.name}
                          </h3>

                          {/* Status */}
                          <span
                            className={`inline-flex items-center gap-1 text-[9px] sm:text-[10px] px-1.5 sm:px-2 py-0.5 rounded-full font-semibold border shrink-0 ${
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

                          {/* Company — hidden on very small, shown as short on mobile */}
                          <span
                            className={`text-[9px] sm:text-[10px] px-1.5 sm:px-2 py-0.5 rounded-full font-semibold shrink-0 hidden xs:inline-flex ${
                              COMPANY_COLOR[ct.company] ||
                              "bg-gray-100 text-gray-600"
                            }`}
                          >
                            <span className="sm:hidden">
                              {ct.company?.charAt(0).toUpperCase() +
                                ct.company?.slice(1)}
                            </span>
                            <span className="hidden sm:inline">
                              {COMPANY_LABEL[ct.company] || ct.company}
                            </span>
                          </span>

                          {/* Time — desktop only inline */}
                          <span className="caption text-secondary/50 ml-auto shrink-0 hidden md:block">
                            {timeAgo(ct.createdAt)}
                          </span>
                        </div>

                        {/* Company on very small screens */}
                        <span
                          className={`xs:hidden text-[9px] px-1.5 py-0.5 rounded-full font-semibold inline-flex mb-1 ${
                            COMPANY_COLOR[ct.company] ||
                            "bg-gray-100 text-gray-600"
                          }`}
                        >
                          {ct.company?.charAt(0).toUpperCase() +
                            ct.company?.slice(1)}
                        </span>

                        {/* Phone */}
                        <a
                          href={`tel:${ct.phone}`}
                          className="inline-flex items-center gap-1 sm:gap-1.5 text-[11px] sm:caption text-primary-main font-medium hover:underline mb-1"
                        >
                          <Phone size={10} className="sm:hidden" />
                          <Phone size={11} className="hidden sm:block" />
                          +91 {ct.phone}
                        </a>

                        {/* Time — mobile/tablet */}
                        <p className="text-[10px] sm:caption text-secondary/50 md:hidden flex items-center gap-1 mt-0.5">
                          <Clock size={8} className="sm:hidden" />
                          <Clock size={9} className="hidden sm:block" />
                          {timeAgo(ct.createdAt)}
                        </p>

                        {/* Message */}
                        {ct.description && (
                          <button
                            onClick={() =>
                              setExpandedId(isOpen ? null : ct._id)
                            }
                            className="mt-1.5 text-[11px] sm:caption text-secondary hover:text-main flex items-center gap-1 sm:gap-1.5 transition-colors text-left"
                          >
                            <MessageSquare
                              size={9}
                              className="shrink-0 sm:hidden"
                            />
                            <MessageSquare
                              size={10}
                              className="shrink-0 hidden sm:block"
                            />
                            <span
                              className={`${
                                isOpen ? "" : "line-clamp-1"
                              } break-all`}
                            >
                              {ct.description}
                            </span>
                          </button>
                        )}
                      </div>
                    </div>

                    {/* Expanded */}
                    {isOpen && ct.description && (
                      <div className="mt-2.5 sm:mt-3 ml-[50px] sm:ml-[60px] md:ml-[72px] p-2.5 sm:p-3 bg-gray-50 rounded-r8 sm:rounded-r16 border border-gray-100">
                        <p className="text-[10px] sm:caption text-secondary font-semibold mb-1 flex items-center gap-1 sm:gap-1.5">
                          <MessageSquare size={10} className="sm:hidden" />
                          <MessageSquare
                            size={11}
                            className="hidden sm:block"
                          />
                          Message
                        </p>
                        <p className="text-xs sm:text-sm text-main leading-relaxed whitespace-pre-wrap break-words">
                          {ct.description}
                        </p>
                      </div>
                    )}

                    {/* Actions */}
                    <div className="flex items-center gap-1.5 sm:gap-2 mt-2.5 sm:mt-3 pt-2.5 sm:pt-3 border-t border-gray-50">
                      <button
                        onClick={() => toggleStatus(ct)}
                        disabled={updatingId === ct._id}
                        className={`flex-1 sm:flex-none flex items-center justify-center gap-1 sm:gap-1.5 px-3 sm:px-4 py-1.5 sm:py-2 rounded-r8 text-[11px] sm:caption font-semibold transition-all disabled:opacity-50 ${
                          isPending
                            ? "bg-emerald-50 text-emerald-600 hover:bg-emerald-100"
                            : "bg-amber-50 text-amber-600 hover:bg-amber-100"
                        }`}
                      >
                        {updatingId === ct._id ? (
                          <Loader2 size={11} className="animate-spin" />
                        ) : isPending ? (
                          <>
                            <CheckCircle2 size={11} />
                            <span className="hidden xs:inline">Resolve</span>
                            <span className="xs:hidden">✓</span>
                          </>
                        ) : (
                          <>
                            <AlertCircle size={11} />
                            <span className="hidden xs:inline">Reopen</span>
                            <span className="xs:hidden">↩</span>
                          </>
                        )}
                      </button>

                      <button
                        onClick={() => setDeleteId(ct._id)}
                        className="w-8 h-8 sm:w-9 sm:h-9 flex items-center justify-center rounded-r8 border border-gray-100 hover:bg-red-50 hover:border-red-200 transition-all shrink-0 ml-auto"
                      >
                        <Trash2 size={12} className="text-gray-400 sm:hidden" />
                        <Trash2
                          size={13}
                          className="text-gray-400 hidden sm:block"
                        />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {!loading && filtered.length > 0 && (
          <p className="text-center text-[10px] sm:caption text-secondary/50">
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