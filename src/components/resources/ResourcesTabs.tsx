"use client";

import { useState } from "react";
import { Download, BookOpen, FileText, GraduationCap } from "lucide-react";
import { BROCHURES } from "@/data/site-content";
import { Badge } from "@/components/ui/Badge";
import { UniversitySearchTeaser } from "@/components/universities/UniversitySearchTeaser";
import { UNIVERSITY_COUNT } from "@/data/universities-summary";

type TabId = "college-search" | "brochures" | "guides";

const STUDY_GUIDES = [
  {
    title: "ZIMSEC O-Level & A-Level Revision Framework",
    tag: "ZIMSEC",
    description:
      "Structured past-paper rotation, examiner report highlights, and subject-by-subject formula sheets.",
  },
  {
    title: "Cambridge IGCSE & A-Level Exam Prep",
    tag: "Cambridge",
    description:
      "Command-word breakdowns, syllabus checklists, and grade-threshold benchmarks for Zimbabwean centres.",
  },
  {
    title: "Personal Statement & Scholarship Essay Blueprint",
    tag: "Admissions",
    description:
      "Step-by-step guide to framing your academic goals, community impact, and leadership without generic clichés.",
  },
  {
    title: "Student Visa & Pre-Departure Checklist",
    tag: "Study Abroad",
    description:
      "Financial documentation, TB/medical checks, accommodation proof, and embassy timelines for UK, USA, Europe & SA.",
  },
];

/**
 * Tabbed Learning Resources: a university-search gateway, official brochures,
 * and ZIMSEC/Cambridge study guides. The full directory lives on /universities
 * so this page does not ship the 5,000+ institution dataset.
 */
export function ResourcesTabs() {
  const [activeTab, setActiveTab] = useState<TabId>("college-search");

  return (
    <div className="space-y-8">
      {/* Tab Navigation */}
      <div
        role="tablist"
        aria-label="Resource categories"
        className="flex flex-wrap gap-2 border-b border-line pb-3"
      >
        {[
          {
            id: "college-search" as const,
            label: `University Search (${UNIVERSITY_COUNT.toLocaleString()})`,
            icon: GraduationCap,
          },
          {
            id: "brochures" as const,
            label: `Official Brochures (${BROCHURES.length})`,
            icon: FileText,
          },
          {
            id: "guides" as const,
            label: "ZIMSEC, Cambridge & Guides",
            icon: BookOpen,
          },
        ].map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setActiveTab(tab.id)}
              className={`min-h-11 inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition-colors ${
                active
                  ? "bg-primary text-white shadow-xs"
                  : "bg-surface text-ink-muted border border-line hover:bg-canvas-muted hover:text-ink"
              }`}
            >
              <Icon className="h-4 w-4" />
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Tab 1: College Search */}
      {activeTab === "college-search" && <UniversitySearchTeaser />}

      {/* Tab 2: Official Brochures */}
      {activeTab === "brochures" && (
        <section id="brochures" className="scroll-mt-24 grid gap-5 md:grid-cols-2">
          {BROCHURES.map((doc) => (
            <div
              key={doc.href}
              className="flex flex-col justify-between rounded-2xl border border-line bg-surface p-6"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <Badge variant="secondary">{doc.tag}</Badge>
                  <span className="font-mono text-xs text-ink-muted">
                    {doc.sizeLabel}
                  </span>
                </div>
                <h2 className="mt-3 font-display text-xl font-bold text-ink">
                  {doc.title}
                </h2>
                <p className="mt-2 text-sm text-ink-muted">{doc.description}</p>
              </div>
              <div className="mt-5">
                <a
                  href={doc.href}
                  download
                  className="inline-flex items-center gap-2 min-h-11 rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-white hover:bg-primary-hover"
                >
                  <Download className="h-4 w-4" />
                  Download PDF
                </a>
              </div>
            </div>
          ))}
        </section>
      )}

      {/* Tab 3: Study Guides */}
      {activeTab === "guides" && (
        <section id="guides" className="scroll-mt-24 grid gap-5 md:grid-cols-2">
          {STUDY_GUIDES.map((guide) => (
            <div
              key={guide.title}
              className="rounded-2xl border border-line bg-surface p-6"
            >
              <Badge variant="primary">{guide.tag}</Badge>
              <h2 className="mt-3 font-display text-xl font-bold text-ink">
                {guide.title}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-ink-muted">
                {guide.description}
              </p>
              <p className="mt-4 font-mono text-xs text-secondary-text">
                Full downloadable packs roll out with Phase 2 student accounts.
              </p>
            </div>
          ))}
        </section>
      )}
    </div>
  );
}
