"use client";

import React, { useMemo } from "react";
import { useCRM } from "../context/CRMContext";

export default function DocumentsPage() {
  const { cases, searchQuery } = useCRM();

  const allDocuments = useMemo(() => {
    const q = searchQuery.toLowerCase();
    return cases
      .flatMap((c) => c.documents)
      .filter(
        (d) =>
          !q ||
          d.fileName.toLowerCase().includes(q) ||
          d.caseTitle.toLowerCase().includes(q) ||
          d.clientName.toLowerCase().includes(q)
      );
  }, [cases, searchQuery]);

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-xl font-bold text-[#14243B]">
          Case Documents Vault
        </h2>
        <p className="text-sm text-slate-500">
          All uploaded Vakalatnamas, Plaints, Affidavits, FIRs &amp; Court Orders
        </p>
      </div>
      <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-xs">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500">
            <tr>
              <th className="px-5 py-3.5">Document File</th>
              <th className="px-5 py-3.5">Category</th>
              <th className="px-5 py-3.5">Case</th>
              <th className="px-5 py-3.5">Client</th>
              <th className="px-5 py-3.5">Uploaded</th>
              <th className="px-5 py-3.5">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {allDocuments.map((doc) => (
              <tr key={doc.id} className="hover:bg-slate-50">
                <td className="px-5 py-3.5 font-medium text-[#14243B]">
                  📄 {doc.fileName}
                  <span className="ml-2 text-xs text-slate-400">
                    ({doc.fileSize})
                  </span>
                </td>
                <td className="px-5 py-3.5 text-slate-600">{doc.category}</td>
                <td className="px-5 py-3.5 font-medium text-[#4B83E5]">
                  {doc.caseTitle}
                </td>
                <td className="px-5 py-3.5 text-slate-600">{doc.clientName}</td>
                <td className="px-5 py-3.5 text-slate-500">{doc.uploadedAt}</td>
                <td className="px-5 py-3.5">
                  <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-medium text-emerald-700">
                    {doc.status}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
