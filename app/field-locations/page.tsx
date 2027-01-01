"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  AlertCircle,
  Calendar,
  Clock,
  ExternalLink,
  Loader2,
  MapPin,
  Navigation,
  RotateCcw,
  Search,
  UserCheck,
} from "lucide-react";
import {
  FieldLocationRecord,
  useFieldLocations,
} from "../hooks/useFieldLocations";

function getInitials(name: string) {
  return name
    .replace(/^Adv\.\s+/i, "")
    .split(" ")
    .map((p) => p[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
}

function buildOsmEmbedUrl(lat: number, lng: number) {
  const delta = 0.012;
  const left = (lng - delta).toFixed(6);
  const bottom = (lat - delta).toFixed(6);
  const right = (lng + delta).toFixed(6);
  const top = (lat + delta).toFixed(6);
  return `https://www.openstreetmap.org/export/embed.html?bbox=${left}%2C${bottom}%2C${right}%2C${top}&layer=mapnik&marker=${lat}%2C${lng}`;
}

export default function FieldLocationsPage() {
  const [userIdFilter, setUserIdFilter] = useState("");
  const [dateFilter, setDateFilter] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedRecordId, setSelectedRecordId] = useState<string | null>(null);

  const { records, isLoading, isFetching, isError, error, refetch } =
    useFieldLocations({
      userId: userIdFilter.trim(),
      date: dateFilter,
    });

  const filteredRecords = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return records;
    return records.filter(
      (r) =>
        r.employeeName.toLowerCase().includes(q) ||
        r.address.toLowerCase().includes(q) ||
        r.userId.toLowerCase().includes(q)
    );
  }, [records, searchQuery]);

  const activeRecord = useMemo<FieldLocationRecord | null>(() => {
    if (filteredRecords.length === 0) return null;
    if (selectedRecordId) {
      const found = filteredRecords.find((r) => r.id === selectedRecordId);
      if (found) return found;
    }
    return filteredRecords[0];
  }, [filteredRecords, selectedRecordId]);

  useEffect(() => {
    if (filteredRecords.length > 0 && !selectedRecordId) {
      setSelectedRecordId(filteredRecords[0].id);
    }
  }, [filteredRecords, selectedRecordId]);

  const handleReset = () => {
    setUserIdFilter("");
    setDateFilter("");
    setSearchQuery("");
    setSelectedRecordId(null);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="relative overflow-hidden rounded-2xl border border-[#E8DFCE] bg-gradient-to-r from-white via-[#FAF7F0] to-[#F5EBD6]/70 p-5 sm:p-6 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#D99B26]/30 bg-white/80 px-3 py-1 text-[11px] font-semibold text-[#B47B14]">
              <Navigation className="h-3.5 w-3.5" />
              <span>Field Executive Live GPS</span>
              {isFetching && (
                <Loader2 className="ml-1 h-3 w-3 animate-spin text-[#B47B14]" />
              )}
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-[#14243B]">
              Field Executive Live Locations
            </h1>
            <p className="text-sm text-slate-500">
              Monitor real-time field executive GPS check-ins, addresses, and
              recorded timestamps.
            </p>
          </div>

          <button
            type="button"
            onClick={() => refetch()}
            disabled={isFetching}
            className="inline-flex items-center gap-2 rounded-xl bg-[#CA8E1F] px-4 py-2.5 text-xs font-semibold text-white shadow-xs transition hover:bg-[#B47B14] disabled:opacity-60"
          >
            {isFetching ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <RotateCcw className="h-3.5 w-3.5" />
            )}
            <span>Refresh Locations</span>
          </button>
        </div>
      </div>

      {/* Filters Bar */}
      <div className="rounded-2xl border border-[#E8DFCE] bg-white/85 p-4 shadow-xs backdrop-blur-xl">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {/* Search by Name / Address */}
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search employee or address..."
              className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-9 pr-3 text-xs font-medium text-[#14243B] placeholder:text-slate-400 outline-none focus:border-[#CA8E1F]"
            />
          </div>

          {/* Employee user_id filter */}
          <div className="relative">
            <UserCheck className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#B47B14]" />
            <input
              type="text"
              aria-label="Filter by Employee ID"
              value={userIdFilter}
              onChange={(e) => setUserIdFilter(e.target.value)}
              placeholder="Employee ID (user_id)"
              className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-9 pr-3 text-xs font-medium text-[#14243B] placeholder:text-slate-400 outline-none focus:border-[#CA8E1F]"
            />
          </div>

          {/* Date Filter */}
          <div className="relative">
            <Calendar className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#B47B14]" />
            <input
              type="date"
              aria-label="Filter by Date"
              value={dateFilter}
              onChange={(e) => setDateFilter(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-9 pr-3 text-xs font-medium text-[#14243B] outline-none focus:border-[#CA8E1F]"
            />
          </div>

          {/* Reset Filters */}
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-[#FAF7F0] px-4 py-2.5 text-xs font-semibold text-[#14243B] transition hover:border-[#CA8E1F] hover:bg-white"
          >
            <RotateCcw className="h-3.5 w-3.5 text-[#B47B14]" />
            <span>Reset Filters</span>
          </button>
        </div>
      </div>

      {/* Loading & Error States */}
      {isLoading && (
        <div className="flex items-center justify-center gap-2.5 rounded-2xl border border-[#E8DFCE] bg-white/85 py-12 text-sm font-medium text-[#14243B] shadow-xs">
          <Loader2 className="h-5 w-5 animate-spin text-[#B47B14]" />
          <span>Loading field executive locations...</span>
        </div>
      )}

      {isError && (
        <div className="flex items-center gap-2.5 rounded-2xl border border-rose-200 bg-rose-50 px-5 py-4 text-sm font-medium text-rose-700 shadow-xs">
          <AlertCircle className="h-5 w-5 shrink-0 text-rose-600" />
          <span>
            {error?.message || "Failed to load field executive locations."}
          </span>
        </div>
      )}

      {/* Empty State */}
      {!isLoading && !isError && filteredRecords.length === 0 && (
        <div className="rounded-2xl border border-[#E8DFCE] bg-white/85 py-14 text-center text-sm font-medium text-slate-500 shadow-xs">
          No location records found
        </div>
      )}

      {/* Main Content: Records List + Interactive Map */}
      {!isLoading && !isError && filteredRecords.length > 0 && (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          {/* Left: Location Records */}
          <div className="lg:col-span-5 space-y-3 max-h-[600px] overflow-y-auto pr-1">
            {filteredRecords.map((rec) => {
              const isSelected = activeRecord?.id === rec.id;
              return (
                <button
                  key={rec.id}
                  type="button"
                  onClick={() => setSelectedRecordId(rec.id)}
                  className={`w-full rounded-2xl border p-4 text-left shadow-xs transition ${
                    isSelected
                      ? "border-[#CA8E1F] bg-[#FAF7F0] ring-1 ring-[#CA8E1F]/40"
                      : "border-[#E8DFCE] bg-white/90 hover:border-[#CA8E1F]/60"
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#B47B14] to-[#D99B26] text-xs font-bold text-white">
                        {getInitials(rec.employeeName)}
                      </div>
                      <div className="min-w-0">
                        <h3 className="truncate text-sm font-bold text-[#14243B]">
                          {rec.employeeName}
                        </h3>
                        <p className="truncate text-xs text-slate-500">
                          {rec.role} • ID: {rec.userId}
                        </p>
                      </div>
                    </div>

                    <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 text-[10px] font-semibold text-emerald-700">
                      <Clock className="h-3 w-3" />
                      {rec.recordedTime}
                    </span>
                  </div>

                  <div className="mt-3 flex items-start gap-2 text-xs text-slate-600">
                    <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#B47B14]" />
                    <span className="line-clamp-2">{rec.address}</span>
                  </div>

                  <div className="mt-2.5 flex flex-wrap items-center gap-3 text-[11px] font-mono text-slate-500">
                    <span>
                      Lat:{" "}
                      <strong className="text-[#14243B]">
                        {rec.latitude ?? "—"}
                      </strong>
                    </span>
                    <span>
                      Lng:{" "}
                      <strong className="text-[#14243B]">
                        {rec.longitude ?? "—"}
                      </strong>
                    </span>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Right: Interactive Map */}
          <div className="lg:col-span-7">
            <div className="overflow-hidden rounded-3xl border border-[#E8DFCE] bg-white shadow-xs">
              {activeRecord &&
              activeRecord.latitude !== null &&
              activeRecord.longitude !== null ? (
                <>
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#EFE9DA] bg-[#FAF7F0] px-5 py-3.5">
                    <div>
                      <h2 className="text-sm font-bold text-[#14243B]">
                        {activeRecord.employeeName}
                      </h2>
                      <p className="text-xs text-slate-500">
                        {activeRecord.address} • {activeRecord.recordedTime}
                      </p>
                    </div>
                    <a
                      href={`https://www.google.com/maps?q=${activeRecord.latitude},${activeRecord.longitude}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-xl border border-[#D8CEB8] bg-white px-3 py-1.5 text-xs font-semibold text-[#14243B] transition hover:border-[#CA8E1F]"
                    >
                      <ExternalLink className="h-3.5 w-3.5 text-[#B47B14]" />
                      <span>Open in Google Maps</span>
                    </a>
                  </div>

                  <div className="relative h-[460px] w-full bg-slate-100">
                    <iframe
                      title={`Location map for ${activeRecord.employeeName}`}
                      src={buildOsmEmbedUrl(
                        activeRecord.latitude,
                        activeRecord.longitude
                      )}
                      className="h-full w-full border-0"
                      loading="lazy"
                    />
                  </div>
                </>
              ) : (
                <div className="flex h-[460px] items-center justify-center p-6 text-sm text-slate-500">
                  GPS coordinates unavailable for the selected record.
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
