"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { Building2, Video, Map, ArrowUpRight,Image } from "lucide-react";

const cards = [
  {
    title: "Hero Section",
    description: "Manage hero section content",
    route: "/dashboard/elevating/hero",
    icon: Image,
    count: "Layout",
    accent: "#49B73E",
    accentLight: "#DBF1D8",
  },
  {
    title: "Properties",
    description: "Manage and view all property listings",
    route: "/dashboard/elevating/properties",
    icon: Building2,
    count: "Listings",
    accent: "#49B73E",
    accentLight: "#DBF1D8",
  },
  {
    title: "Videos",
    description: "View and upload property videos",
    route: "/dashboard/elevating/video",
    icon: Video,
    count: "Media",
    accent: "#49B73E",
    accentLight: "#DBF1D8",
  },
  {
    title: "Maps",
    description: "Access all maps and layouts",
    route: "/dashboard/elevating/map",
    icon: Map,
    count: "Layouts",
    accent: "#49B73E",
    accentLight: "#DBF1D8",
  },
];

export default function Page() {
  const router = useRouter();

  return (
    <section className="min-h-screen bg-background p-s24 md:p-s40 rounded-r24">
      <div className="max-w-5xl mx-auto space-y-s40">

        {/* HEADER */}
        <div>
          <p className="caption text-secondary uppercase tracking-widest mb-s8">
            Ayansh
          </p>
          <h1 className="heading-h2 text-main">Elevating Lives</h1>
          <p className="body-default text-secondary mt-s8">
            Manage your content of ayansh elevating lives .
          </p>
        </div>

        {/* DIVIDER */}
        <div className="h-px bg-secondary-main" />

        {/* CARDS */}
        <div className="grid md:grid-cols-3 gap-s24">
          {cards.map(({ title, description, route, icon: Icon, count }) => (
            <button
              key={title}
              onClick={() => router.push(route)}
              className="group text-left rounded-r24 border-2 border-secondary-main bg-background p-s24 hover:border-primary-main transition-all duration-200 hover:shadow-lg hover:-translate-y-0.5"
            >
              {/* TOP ROW */}
              <div className="flex items-start justify-between mb-s24">
                <div className="w-12 h-12 rounded-r16 bg-primary-light flex items-center justify-center">
                  <Icon size={22} className="text-primary-main" />
                </div>
                <ArrowUpRight
                  size={18}
                  className="text-secondary group-hover:text-primary-main transition-colors group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transform transition-transform duration-200"
                />
              </div>

              {/* TEXT */}
              <div className="space-y-s8">
                <p className="heading-h6 text-main">{title}</p>
                <p className="body-default text-secondary">{description}</p>
              </div>

              {/* BOTTOM TAG */}
              <div className="mt-s24 pt-s16 border-t border-secondary-main">
                <span className="caption text-primary-main font-medium uppercase tracking-widest">
                  {count} →
                </span>
              </div>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}