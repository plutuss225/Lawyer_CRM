"use client";

import { useEffect, useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  fetchFieldLocations,
  FieldLocationApiRecord,
  FieldLocationsApiResponse,
  getStoredAuth,
} from "../lib/api";

export interface FieldLocationRecord {
  id: string;
  userId: string;
  employeeName: string;
  role: string;
  address: string;
  latitude: number | null;
  longitude: number | null;
  recordedTime: string;
  remarks: string;
}

function extractRows(
  res?: FieldLocationsApiResponse
): FieldLocationApiRecord[] {
  if (!res) return [];
  if (Array.isArray(res)) return res;
  if (Array.isArray(res.locations)) return res.locations;
  if (Array.isArray(res.records)) return res.records;
  if (Array.isArray(res.data)) return res.data;
  if (res.data && !Array.isArray(res.data)) {
    if (Array.isArray(res.data.locations)) return res.data.locations;
    if (Array.isArray(res.data.records)) return res.data.records;
  }
  return [];
}

function formatRecordedTime(raw?: string): string {
  if (!raw) return "—";
  const d = new Date(raw);
  if (Number.isNaN(d.getTime())) return raw;
  return d.toLocaleString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function useFieldLocations(filters: { userId?: string; date?: string }) {
  const [hasToken, setHasToken] = useState(false);

  useEffect(() => {
    const { token } = getStoredAuth();
    setHasToken(Boolean(token));
  }, []);

  const query = useQuery<FieldLocationsApiResponse, Error>({
    queryKey: [
      "attendance",
      "field-locations",
      filters.userId || "",
      filters.date || "",
    ],
    queryFn: () =>
      fetchFieldLocations({
        user_id: filters.userId || undefined,
        date: filters.date || undefined,
      }),
    enabled: hasToken,
    retry: false,
    staleTime: 30 * 1000,
  });

  const records = useMemo<FieldLocationRecord[]>(() => {
    const rows = extractRows(query.data);
    return rows.map((row, idx) => {
      const userId = String(
        row.user_id ?? row.employee_id ?? row.user?.id ?? row.id ?? idx + 1
      );
      const latRaw = row.latitude ?? row.lat;
      const lngRaw = row.longitude ?? row.lng;
      const latNum =
        latRaw !== undefined && latRaw !== null && latRaw !== ""
          ? Number(latRaw)
          : null;
      const lngNum =
        lngRaw !== undefined && lngRaw !== null && lngRaw !== ""
          ? Number(lngRaw)
          : null;

      return {
        id: String(row.id ?? `${userId}-${idx}`),
        userId,
        employeeName:
          row.employee_name ||
          row.full_name ||
          row.name ||
          row.user?.full_name ||
          row.user?.name ||
          `Employee #${userId}`,
        role: row.role || row.user?.role || "Field Executive",
        address: row.address || row.location_address || "Address not provided",
        latitude: latNum !== null && !Number.isNaN(latNum) ? latNum : null,
        longitude: lngNum !== null && !Number.isNaN(lngNum) ? lngNum : null,
        recordedTime: formatRecordedTime(
          row.recorded_at || row.created_at || row.timestamp
        ),
        remarks: row.remarks || "",
      };
    });
  }, [query.data]);

  return {
    records,
    hasToken,
    isLoading: hasToken && query.isLoading,
    isFetching: hasToken && query.isFetching,
    isError: query.isError,
    error: query.error,
    refetch: query.refetch,
  };
}
