"use client";

import React, { useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useCRM } from "../context/CRMContext";
import { SearchIcon } from "../components/Icons";

interface SectionDetail {
  number: string;
  title: string;
  summary: string;
  text: string;
  explanation: string;
  keyPoints: string[];
}

interface RichAct {
  id: string;
  name: string;
  actNumber: string;
  enactedOn: string;
  totalSections: number;
  sections: SectionDetail[];
  relatedSections: { number: string; title: string }[];
  didYouKnow: string;
}

const RICH_ACTS: RichAct[] = [
  {
    id: "ipc-1860",
    name: "Indian Penal Code, 1860",
    actNumber: "Act No. 45 of 1860",
    enactedOn: "6th October 1860",
    totalSections: 511,
    didYouKnow:
      "Section 302 IPC defines murder with the maximum punishment of death or life imprisonment.",
    sections: [
      {
        number: "302",
        title: "Murder",
        summary:
          "This section defines the offence of murder and prescribes punishment.",
        text: '"Whoever commits murder shall be punished with death, or with imprisonment for life, and shall also be liable to fine."',
        explanation:
          "Culpable homicide is not murder if it is proved that it was committed without intention to cause death, or with the intention of causing only such bodily injury as is likely to cause death.",
        keyPoints: [
          "Punishment: Death or Life Imprisonment + Fine",
          "Applicable when intention to kill is proved",
        ],
      },
      {
        number: "304A",
        title: "Causing death by negligence",
        summary:
          "Covers death caused by any rash or negligent act not amounting to culpable homicide.",
        text: '"Whoever causes the death of any person by doing any rash or negligent act not amounting to culpable homicide, shall be punished with imprisonment of either description for a term which may extend to two years, or with fine, or with both."',
        explanation:
          "Applies to medical negligence, road accidents, and industrial mishaps where mens rea (intention) is absent.",
        keyPoints: [
          "Punishment: Up to 2 years imprisonment, or fine, or both",
          "Bailable & Cognizable offence",
        ],
      },
      {
        number: "306",
        title: "Abetment of suicide",
        summary: "Prescribes punishment for abetting the commission of suicide.",
        text: '"If any person commits suicide, whoever abets the commission of such suicide, shall be punished with imprisonment of either description for a term which may extend to ten years, and shall also be liable to fine."',
        explanation:
          "Requires clear proof of instigation, conspiracy, or intentional aid leading to suicide.",
        keyPoints: [
          "Punishment: Up to 10 years imprisonment + Fine",
          "Non-bailable & Cognizable offence",
        ],
      },
      {
        number: "307",
        title: "Attempt to murder",
        summary: "Covers acts done with intention or knowledge to cause death.",
        text: '"Whoever does any act with such intention or knowledge, and under such circumstances that, if he by that act caused death, he would be guilty of murder, shall be punished with imprisonment of either description for a term which may extend to ten years, and shall also be liable to fine."',
        explanation:
          "If hurt is caused to any person by such act, the offender may be liable to imprisonment for life.",
        keyPoints: [
          "Punishment: Up to 10 years (or Life if hurt is caused)",
          "Triable by Court of Session",
        ],
      },
      {
        number: "308",
        title: "Attempt to commit culpable homicide",
        summary:
          "Applies when an act is done with knowledge that it is likely to cause death.",
        text: '"Whoever does any act with such intention or knowledge and under such circumstances that, if he by that act caused death, he would be guilty of culpable homicide not amounting to murder, shall be punished with imprisonment up to three years, or fine, or both."',
        explanation:
          "If hurt is caused, punishment may extend to seven years imprisonment.",
        keyPoints: [
          "Punishment: Up to 3 years (7 years if hurt caused)",
          "Non-bailable offence",
        ],
      },
    ],
    relatedSections: [
      { number: "299", title: "Culpable Homicide" },
      { number: "300", title: "Murder" },
      { number: "304", title: "Culpable Homicide Not Amounting to Murder" },
      { number: "304A", title: "Causing Death by Negligence" },
      { number: "308", title: "Attempt to Commit Culpable Homicide" },
    ],
  },
  {
    id: "cpc-1908",
    name: "Code of Civil Procedure, 1908",
    actNumber: "Act No. 5 of 1908",
    enactedOn: "21st March 1908",
    totalSections: 158,
    didYouKnow:
      "Section 9 CPC empowers civil courts to try all suits of a civil nature unless expressly barred.",
    sections: [
      {
        number: "9",
        title: "Courts to try all civil suits unless barred",
        summary: "Defines the general jurisdiction of civil courts in India.",
        text: '"The Courts shall (subject to the provisions herein contained) have jurisdiction to try all suits of a civil nature excepting suits of which their cognizance is either expressly or impliedly barred."',
        explanation:
          "A suit is of a civil nature if the principal question relates to the determination of a civil right.",
        keyPoints: [
          "Broad jurisdiction for civil disputes",
          "Barred only by express or implied statutory exclusion",
        ],
      },
      {
        number: "151",
        title: "Saving of inherent powers of Court",
        summary: "Preserves inherent powers of civil courts to do justice.",
        text: '"Nothing in this Code shall be deemed to limit or otherwise affect the inherent power of the Court to make such orders as may be necessary for the ends of justice or to prevent abuse of the process of the Court."',
        explanation:
          "Invoked when no specific provision in the CPC addresses a procedural situation.",
        keyPoints: [
          "Cannot override express provisions of the Code",
          "Used to prevent abuse of court process",
        ],
      },
    ],
    relatedSections: [
      { number: "10", title: "Stay of Suit (Res Sub Judice)" },
      { number: "11", title: "Res Judicata" },
      { number: "O.7 R.11", title: "Rejection of Plaint" },
      { number: "O.39 R.1", title: "Temporary Injunctions" },
    ],
  },
  {
    id: "iea-1872",
    name: "Indian Evidence Act, 1872",
    actNumber: "Act No. 1 of 1872",
    enactedOn: "15th March 1872",
    totalSections: 167,
    didYouKnow:
      "Section 65B governs the admissibility of electronic records in Indian courts.",
    sections: [
      {
        number: "65B",
        title: "Admissibility of electronic records",
        summary: "Conditions for electronic evidence to be admissible.",
        text: '"Any information contained in an electronic record which is printed on a paper, stored, recorded or copied in optical or magnetic media produced by a computer shall be deemed to be also a document."',
        explanation:
          "Requires a certificate under Section 65B(4) when producing secondary electronic evidence.",
        keyPoints: [
          "Mandatory 65B(4) certificate for secondary electronic records",
          "Not required if original device is produced",
        ],
      },
    ],
    relatedSections: [
      { number: "45", title: "Opinions of Experts" },
      { number: "101", title: "Burden of Proof" },
    ],
  },
  {
    id: "ica-1872",
    name: "Indian Contract Act, 1872",
    actNumber: "Act No. 9 of 1872",
    enactedOn: "25th April 1872",
    totalSections: 266,
    didYouKnow:
      "Section 10 specifies that all agreements are contracts if made by free consent of competent parties.",
    sections: [
      {
        number: "10",
        title: "What agreements are contracts",
        summary: "Essential elements of a valid contract.",
        text: '"All agreements are contracts if they are made by the free consent of parties competent to contract, for a lawful consideration and with a lawful object, and are not hereby expressly declared to be void."',
        explanation:
          "Free consent, competency, lawful consideration, and lawful object are mandatory.",
        keyPoints: [
          "Free consent (no coercion, fraud, misrepresentation)",
          "Lawful object & consideration",
        ],
      },
    ],
    relatedSections: [
      { number: "73", title: "Compensation for breach of contract" },
      { number: "74", title: "Liquidated damages & penalty" },
    ],
  },
  {
    id: "tpa-1882",
    name: "Transfer of Property Act, 1882",
    actNumber: "Act No. 4 of 1882",
    enactedOn: "17th February 1882",
    totalSections: 137,
    didYouKnow:
      "Section 54 defines Sale of immovable property and requires registration for value ₹100 or more.",
    sections: [
      {
        number: "54",
        title: '"Sale" defined',
        summary: "Transfer of ownership in exchange for a price.",
        text: '"Sale is a transfer of ownership in exchange for a price paid or promised or part-paid and part-promised."',
        explanation:
          "Sale of tangible immovable property of value ₹100 and upwards can be made only by a registered instrument.",
        keyPoints: [
          "Requires registered sale deed for ₹100+",
          "Transfers absolute ownership",
        ],
      },
    ],
    relatedSections: [
      { number: "106", title: "Duration of certain leases" },
      { number: "111", title: "Determination of lease" },
    ],
  },
];

export default function ActsPage() {
  const { cases, setSelectedCase } = useCRM();
  const [actSearch, setActSearch] = useState("");
  const [selectedActId, setSelectedActId] = useState(RICH_ACTS[0].id);
  const [selectedSectionNum, setSelectedSectionNum] = useState(
    RICH_ACTS[0].sections[0].number
  );
  const [activeSubTab, setActiveSubTab] = useState<
    "Sections" | "Overview" | "Related Acts" | "Notes"
  >("Sections");
  const [bookmarks, setBookmarks] = useState<string[]>([]);
  const [goToSection, setGoToSection] = useState("");
  const [copied, setCopied] = useState(false);
  const sectionsPanelRef = useRef<HTMLDivElement | null>(null);
  const sectionDetailRef = useRef<HTMLDivElement | null>(null);

  const filteredActs = useMemo(() => {
    const q = actSearch.toLowerCase();
    return RICH_ACTS.filter((a) => a.name.toLowerCase().includes(q));
  }, [actSearch]);

  const currentAct =
    RICH_ACTS.find((a) => a.id === selectedActId) || RICH_ACTS[0];

  const currentSection =
    currentAct.sections.find((s) => s.number === selectedSectionNum) ||
    currentAct.sections[0];

  const linkedCases = useMemo(() => {
    return cases.filter((c) =>
      c.acts.some((a) =>
        a.toLowerCase().includes(currentAct.name.split(",")[0].toLowerCase()) ||
        a.toLowerCase().includes("ipc") && currentAct.id === "ipc-1860" ||
        a.toLowerCase().includes("cpc") && currentAct.id === "cpc-1908" ||
        a.toLowerCase().includes("tpa") && currentAct.id === "tpa-1882"
      )
    );
  }, [cases, currentAct]);

  const handleSelectAct = (act: RichAct) => {
    setSelectedActId(act.id);
    setSelectedSectionNum(act.sections[0]?.number || "");
    setActiveSubTab("Sections");
    if (typeof window !== "undefined" && window.innerWidth < 1024) {
      requestAnimationFrame(() => {
        sectionsPanelRef.current?.scrollIntoView({
          behavior: "smooth",
          block: "start",
        });
      });
    }
  };

  const handleSelectSection = (sectionNumber: string) => {
    setSelectedSectionNum(sectionNumber);
    if (typeof window !== "undefined" && window.innerWidth < 768) {
      requestAnimationFrame(() => {
        sectionDetailRef.current?.scrollIntoView({
          behavior: "smooth",
          block: "start",
        });
      });
    }
  };

  const toggleBookmark = () => {
    setBookmarks((prev) =>
      prev.includes(currentAct.id)
        ? prev.filter((id) => id !== currentAct.id)
        : [...prev, currentAct.id]
    );
  };

  const handleCopy = () => {
    navigator.clipboard?.writeText(
      `Section ${currentSection.number} - ${currentSection.title}\n${currentSection.text}`
    );
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  return (
    <div className="space-y-5">
      {/* Top Banner with Generated Supreme Court Background */}
      <div
        className="relative overflow-hidden rounded-2xl border border-slate-200 bg-white/45 backdrop-blur-2xl p-6 shadow-xs"
        style={{
          backgroundImage:
            "linear-gradient(to right, rgba(255,255,255,0.96) 35%, rgba(255,255,255,0.65) 70%, rgba(255,255,255,0.2) 100%), url('/images/acts-banner.jpg')",
          backgroundSize: "cover",
          backgroundPosition: "center right",
        }}
      >
        <div className="relative z-10 space-y-3">
          <div className="flex items-center gap-2 text-xs font-medium text-slate-600">
            <span className="font-semibold text-[#14243B]">
              Acts &amp; Sections
            </span>
          </div>

          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#14243B] text-white text-xl">
              📖
            </div>
            <div>
              <h1 className="text-2xl font-bold text-[#14243B]">
                Acts &amp; Sections
              </h1>
              <p className="text-sm text-slate-600">
                Quick reference to Indian Laws and Legal Provisions
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* 3-Column Main Layout */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Left Sidebar: Search & Acts List */}
        <div className="lg:col-span-2 space-y-3">
          <div className="relative">
            <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="text"
              value={actSearch}
              onChange={(e) => setActSearch(e.target.value)}
              placeholder="Search Acts..."
              className="w-full rounded-xl border border-slate-200 bg-white/45 backdrop-blur-2xl py-2 pl-9 pr-3 text-sm focus:border-[#14243B] focus:outline-none"
            />
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white/45 backdrop-blur-2xl divide-y divide-slate-100 overflow-hidden shadow-xs">
            {filteredActs.map((act) => {
              const active = act.id === currentAct.id;
              return (
                <button
                  key={act.id}
                  onClick={() => handleSelectAct(act)}
                  className={`flex w-full items-center justify-between px-4 py-3 text-left transition ${
                    active
                      ? "bg-[#FAF7F0] border-l-4 border-l-[#B47B14]"
                      : "hover:bg-slate-50"
                  }`}
                >
                  <div>
                    <p className="text-sm font-semibold text-[#14243B]">
                      {act.name}
                    </p>
                    <p className="text-xs text-slate-500">
                      {act.totalSections} sections
                    </p>
                  </div>
                  <span className="text-slate-400 text-xs">›</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Center Column: Full Width (9 cols) */}
        <div className="lg:col-span-10 space-y-4">
          {/* Dark Navy Act Header */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-[#14243B] p-5 text-white shadow-xs">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#D99B26]/20 text-xl">
                📜
              </div>
              <div>
                <h2 className="text-lg font-bold">{currentAct.name}</h2>
                <p className="text-xs text-slate-300">
                  {currentAct.actNumber} | Enacted on: {currentAct.enactedOn}
                </p>
              </div>
            </div>
            <button
              onClick={toggleBookmark}
              className="rounded-xl bg-[#CB8F1F] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#B47B14] transition"
            >
              {bookmarks.includes(currentAct.id)
                ? "★ Bookmarked"
                : "★ Add to Bookmarks"}
            </button>
          </div>

          {/* Sub-tabs */}
          <div className="flex gap-2">
            {(["Sections", "Overview", "Related Acts", "Notes"] as const).map(
              (tab) => (
                <button
                  key={tab}
                  onClick={() => setActiveSubTab(tab)}
                  className={`rounded-xl px-4 py-2 text-xs font-semibold transition ${
                    activeSubTab === tab
                      ? "bg-[#14243B] text-white"
                      : "bg-white/45 backdrop-blur-2xl border border-slate-200 text-slate-600 hover:bg-slate-50"
                  }`}
                >
                  {tab}
                </button>
              )
            )}
          </div>

          {/* Sections Split View */}
          {activeSubTab === "Sections" && (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-12 rounded-2xl border border-slate-200 bg-white/45 backdrop-blur-2xl p-4 shadow-xs">
              <div
                ref={sectionsPanelRef}
                className="md:col-span-5 space-y-2 border-r border-slate-100 pr-2 scroll-mt-20"
              >
                <p className="text-xs font-bold text-slate-500 uppercase">
                  Sections ({currentAct.totalSections})
                </p>
                <div className="space-y-1.5">
                  {currentAct.sections.map((sec) => (
                    <button
                      key={sec.number}
                      onClick={() => handleSelectSection(sec.number)}
                      className={`w-full rounded-xl p-3 text-left transition ${
                        sec.number === currentSection.number
                          ? "bg-[#FAF7F0] border border-[#D99B26]/60"
                          : "hover:bg-slate-50 border border-transparent"
                      }`}
                    >
                      <p className="text-sm font-bold text-[#14243B]">
                        Section {sec.number}
                      </p>
                      <p className="text-xs text-slate-500">{sec.title}</p>
                    </button>
                  ))}
                </div>
              </div>

              <div
                ref={sectionDetailRef}
                className="md:col-span-7 space-y-2 pl-1 scroll-mt-20"
              >
                <div className="flex items-center justify-between">
                  <span className="rounded-md bg-[#B47B14] px-2.5 py-1 text-xs font-bold text-white">
                    Section {currentSection.number}
                  </span>
                  <div className="flex gap-2">
                    <button
                      onClick={handleCopy}
                      className="rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50"
                    >
                      {copied ? "Copied!" : "Copy"}
                    </button>
                    <button
                      onClick={() => window.print()}
                      className="rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50"
                    >
                      Print
                    </button>
                  </div>
                </div>

                <h3 className="text-xl font-bold text-[#14243B]">
                  {currentSection.title}
                </h3>

                <div className="rounded-xl bg-blue-50 border border-blue-100 p-3 text-xs text-blue-900">
                  ℹ️ {currentSection.summary}
                </div>

                <div className="space-y-2 text-sm">
                  <p className="font-bold text-[#14243B]">Text of Section:</p>
                  <p className="text-slate-700 italic">{currentSection.text}</p>

                  <p className="font-bold text-[#14243B] pt-1">Explanation:</p>
                  <p className="text-slate-700 text-xs leading-relaxed">
                    {currentSection.explanation}
                  </p>

                  <p className="font-bold text-[#14243B] pt-1">Key Points:</p>
                  <ul className="space-y-1 text-xs text-slate-700">
                    {currentSection.keyPoints.map((kp, i) => (
                      <li key={i}>✅ {kp}</li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          )}

          {activeSubTab !== "Sections" && (
            <div className="rounded-2xl border border-slate-200 bg-white/45 backdrop-blur-2xl p-5 shadow-xs space-y-3">
              <h3 className="text-base font-bold text-[#14243B]">
                Linked Firm Cases ({linkedCases.length})
              </h3>
              {linkedCases.length === 0 ? (
                <p className="text-sm text-slate-500">
                  No active cases currently linked to {currentAct.name}.
                </p>
              ) : (
                <div className="space-y-2">
                  {linkedCases.map((c) => (
                    <button
                      key={c.id}
                      onClick={() => setSelectedCase(c)}
                      className="flex w-full items-center justify-between rounded-xl border border-slate-200 p-3 text-left hover:bg-slate-50"
                    >
                      <div>
                        <p className="text-sm font-bold text-[#14243B]">
                          {c.title}
                        </p>
                        <p className="text-xs text-slate-500">
                          {c.caseNumber} • {c.court}
                        </p>
                      </div>
                      <span className="text-xs font-semibold text-[#4B83E5]">
                        View Case →
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Related Sections */}
          <div className="rounded-2xl border border-slate-200 bg-white/45 backdrop-blur-2xl p-4 shadow-xs">
            <h4 className="text-sm font-bold text-[#14243B] mb-3">
              🔗 Related Sections
            </h4>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {currentAct.relatedSections.map((rs, i) => (
                <button
                  key={i}
                  onClick={() => {
                    const found = currentAct.sections.find(
                      (s) => s.number === rs.number
                    );
                    if (found) setSelectedSectionNum(found.number);
                  }}
                  className="rounded-xl border border-slate-200 bg-slate-50 p-2.5 text-left hover:border-[#C5A065]"
                >
                  <p className="text-xs font-bold text-[#14243B]">
                    ⚖️ Section {rs.number}
                  </p>
                  <p className="truncate text-[11px] text-slate-500">
                    {rs.title}
                  </p>
                </button>
              ))}
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
