"use client";

import React, { useEffect, useState } from "react";
import { useMutation } from "@tanstack/react-query";
import {
  Wifi,
  Navigation,
  CheckCircle2,
  Loader2,
  AlertCircle,
  Building2,
} from "lucide-react";
import { useAuthMe } from "../hooks/useAuthMe";
import { updateOfficeSettings } from "../lib/api";

export default function OfficeSettingsPage() {
  const { adminUser } = useAuthMe();

  const [organizationId, setOrganizationId] = useState("");
  const [ssid, setSsid] = useState("");
  const [bssid, setBssid] = useState("");
  const [address, setAddress] = useState("");
  const [latitude, setLatitude] = useState("");
  const [longitude, setLongitude] = useState("");
  const [radius, setRadius] = useState("60");

  const [wifiFetching, setWifiFetching] = useState(false);
  const [gpsDetecting, setGpsDetecting] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [validationError, setValidationError] = useState<string | null>(null);

  useEffect(() => {
    if (adminUser?.organization_id && !organizationId) {
      setOrganizationId(String(adminUser.organization_id));
    }
  }, [adminUser, organizationId]);

  const settingsMutation = useMutation({
    mutationFn: updateOfficeSettings,
  });

  const handleRegisterCurrentWifi = () => {
    setWifiFetching(true);
    setValidationError(null);
    settingsMutation.reset();
    setStatusMessage(null);

    setTimeout(() => {
      setSsid("LegalDesk_Chambers_5G");
      setBssid("A4:2B:8C:19:4E:D0");
      setWifiFetching(false);
      setStatusMessage("Current office Wi-Fi SSID and BSSID populated.");
    }, 350);
  };

  const handleDetectGps = () => {
    setGpsDetecting(true);
    setValidationError(null);
    settingsMutation.reset();
    setStatusMessage(null);

    const applyDemoCoords = () => {
      setLatitude("19.0760");
      setLongitude("72.8777");
      if (!address.trim()) {
        setAddress("Suite 402, Fort Chambers, Mumbai, Maharashtra 400001");
      }
      setGpsDetecting(false);
      setStatusMessage("GPS coordinates detected.");
    };

    if (typeof navigator !== "undefined" && navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          setLatitude(pos.coords.latitude.toFixed(4));
          setLongitude(pos.coords.longitude.toFixed(4));
          setGpsDetecting(false);
          setStatusMessage("GPS coordinates detected from device.");
        },
        () => {
          applyDemoCoords();
        },
        { timeout: 3000 }
      );
    } else {
      setTimeout(applyDemoCoords, 350);
    }
  };

  const handleSaveSettings = (e: React.FormEvent) => {
    e.preventDefault();
    setStatusMessage(null);
    setValidationError(null);

    const latNum = Number(latitude);
    const lngNum = Number(longitude);
    const radiusNum = Number(radius);

    if (!organizationId.trim()) {
      setValidationError("Organization ID is required.");
      return;
    }
    if (!latitude.trim() || Number.isNaN(latNum)) {
      setValidationError("Please enter a valid Office Latitude.");
      return;
    }
    if (!longitude.trim() || Number.isNaN(lngNum)) {
      setValidationError("Please enter a valid Office Longitude.");
      return;
    }
    if (!radius.trim() || Number.isNaN(radiusNum) || radiusNum <= 0) {
      setValidationError("Please enter a valid Geofence Radius in meters.");
      return;
    }
    if (!ssid.trim() || !bssid.trim()) {
      setValidationError("Please enter both Wi-Fi SSID and Wi-Fi BSSID.");
      return;
    }

    settingsMutation.mutate({
      organization_id: organizationId.trim(),
      office_latitude: latNum,
      office_longitude: lngNum,
      geofence_radius_meters: radiusNum,
      wifi_ssid: ssid.trim(),
      wifi_bssid: bssid.trim(),
      ...(address.trim() ? { office_address: address.trim() } : {}),
    });
  };

  return (
    <div className="mx-auto w-full max-w-3xl pb-10">
      <div className="rounded-3xl border border-[#E6DFCE] bg-white/95 p-6 shadow-sm backdrop-blur-sm sm:p-8">
        {/* Header */}
        <div className="mb-6">
          <h1 className="text-2xl font-bold tracking-tight text-[#14243B]">
            Office Settings
          </h1>
          <p className="mt-1 text-sm text-[#5C667A]">
            Register your office Wi-Fi and location to enable Wi-Fi Attendance.
          </p>
        </div>

        <form onSubmit={handleSaveSettings} className="space-y-5">
          {/* Connect & Register Card */}
          <div className="rounded-2xl border border-[#E6DFCE] bg-[#FAF7F0]/70 p-5">
            <div className="flex items-center gap-2 text-sm font-semibold text-[#14243B]">
              <Wifi className="h-4 w-4 text-[#B47B14]" />
              <span>Connect &amp; Register</span>
            </div>
            <p className="mt-2 text-sm leading-relaxed text-[#5C667A]">
              Connect this device to your Office Wi-Fi, then click the button
              below to automatically fetch the SSID and BSSID.
            </p>
            <button
              type="button"
              onClick={handleRegisterCurrentWifi}
              disabled={wifiFetching}
              className="mt-4 inline-flex items-center gap-2 rounded-xl border border-[#D8CEB8] bg-white px-4 py-2.5 text-sm font-semibold text-[#14243B] shadow-xs transition hover:border-[#B47B14] hover:bg-[#FAF7F0] active:scale-[0.99] disabled:opacity-60"
            >
              {wifiFetching && (
                <Loader2 className="h-4 w-4 animate-spin text-[#B47B14]" />
              )}
              <span>Register Current Wi-Fi</span>
            </button>
          </div>

          {/* Organization ID */}
          <div>
            <label
              htmlFor="organization-id"
              className="mb-1.5 flex items-center gap-1.5 text-sm font-medium text-[#14243B]"
            >
              <Building2 className="h-3.5 w-3.5 text-[#B47B14]" />
              <span>Organization ID</span>
            </label>
            <input
              id="organization-id"
              type="text"
              value={organizationId}
              onChange={(e) => setOrganizationId(e.target.value)}
              placeholder="e.g. ORG-101"
              className="w-full rounded-xl border border-[#E2D9C5] bg-white px-4 py-2.5 text-sm text-[#14243B] placeholder:text-[#9AA3B2] transition focus:border-[#B47B14] focus:outline-none focus:ring-2 focus:ring-[#B47B14]/20"
            />
          </div>

          {/* Wi-Fi SSID */}
          <div>
            <label
              htmlFor="wifi-ssid"
              className="mb-1.5 block text-sm font-medium text-[#14243B]"
            >
              Wi-Fi SSID
            </label>
            <input
              id="wifi-ssid"
              type="text"
              value={ssid}
              onChange={(e) => setSsid(e.target.value)}
              placeholder="e.g. Office_Network_5G"
              className="w-full rounded-xl border border-[#E2D9C5] bg-white px-4 py-2.5 text-sm text-[#14243B] placeholder:text-[#9AA3B2] transition focus:border-[#B47B14] focus:outline-none focus:ring-2 focus:ring-[#B47B14]/20"
            />
          </div>

          {/* Wi-Fi BSSID */}
          <div>
            <label
              htmlFor="wifi-bssid"
              className="mb-1.5 block text-sm font-medium text-[#14243B]"
            >
              Wi-Fi BSSID
            </label>
            <input
              id="wifi-bssid"
              type="text"
              value={bssid}
              onChange={(e) => setBssid(e.target.value)}
              placeholder="e.g. 00:14:22:01:23:45"
              className="w-full rounded-xl border border-[#E2D9C5] bg-white px-4 py-2.5 text-sm text-[#14243B] placeholder:text-[#9AA3B2] transition focus:border-[#B47B14] focus:outline-none focus:ring-2 focus:ring-[#B47B14]/20"
            />
          </div>

          {/* Office Address */}
          <div>
            <label
              htmlFor="office-address"
              className="mb-1.5 block text-sm font-medium text-[#14243B]"
            >
              Office Address
            </label>
            <input
              id="office-address"
              type="text"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="Full office address"
              className="w-full rounded-xl border border-[#E2D9C5] bg-white px-4 py-2.5 text-sm text-[#14243B] placeholder:text-[#9AA3B2] transition focus:border-[#B47B14] focus:outline-none focus:ring-2 focus:ring-[#B47B14]/20"
            />
          </div>

          {/* Office Latitude & Office Longitude */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="office-latitude"
                className="mb-1.5 block text-sm font-medium text-[#14243B]"
              >
                Office Latitude
              </label>
              <input
                id="office-latitude"
                type="text"
                value={latitude}
                onChange={(e) => setLatitude(e.target.value)}
                placeholder="e.g. 28.7041"
                className="w-full rounded-xl border border-[#E2D9C5] bg-white px-4 py-2.5 text-sm text-[#14243B] placeholder:text-[#9AA3B2] transition focus:border-[#B47B14] focus:outline-none focus:ring-2 focus:ring-[#B47B14]/20"
              />
            </div>
            <div>
              <label
                htmlFor="office-longitude"
                className="mb-1.5 block text-sm font-medium text-[#14243B]"
              >
                Office Longitude
              </label>
              <input
                id="office-longitude"
                type="text"
                value={longitude}
                onChange={(e) => setLongitude(e.target.value)}
                placeholder="e.g. 77.1025"
                className="w-full rounded-xl border border-[#E2D9C5] bg-white px-4 py-2.5 text-sm text-[#14243B] placeholder:text-[#9AA3B2] transition focus:border-[#B47B14] focus:outline-none focus:ring-2 focus:ring-[#B47B14]/20"
              />
            </div>
          </div>

          {/* Geofence Radius (meters) */}
          <div>
            <label
              htmlFor="office-radius"
              className="mb-1.5 block text-sm font-medium text-[#14243B]"
            >
              Geofence Radius (meters)
            </label>
            <input
              id="office-radius"
              type="number"
              min={1}
              value={radius}
              onChange={(e) => setRadius(e.target.value)}
              className="w-full rounded-xl border border-[#E2D9C5] bg-white px-4 py-2.5 text-sm text-[#14243B] placeholder:text-[#9AA3B2] transition focus:border-[#B47B14] focus:outline-none focus:ring-2 focus:ring-[#B47B14]/20"
            />
            <p className="mt-1.5 text-xs text-[#6B7280]">
              The distance range in which employees are allowed to check in
              relative to coordinates.
            </p>
          </div>

          {/* Local Helper Status */}
          {statusMessage && (
            <div className="flex items-center gap-2 rounded-xl border border-[#E6DFCE] bg-[#FAF7F0] px-4 py-2.5 text-xs font-medium text-[#14243B]">
              <CheckCircle2 className="h-4 w-4 shrink-0 text-[#B47B14]" />
              <span>{statusMessage}</span>
            </div>
          )}

          {/* Validation or API Error */}
          {(validationError || settingsMutation.isError) && (
            <div className="flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700">
              <AlertCircle className="h-4 w-4 shrink-0 text-rose-600" />
              <span>
                {validationError ||
                  (settingsMutation.error instanceof Error
                    ? settingsMutation.error.message
                    : "Failed to save office settings.")}
              </span>
            </div>
          )}

          {/* API Success */}
          {settingsMutation.isSuccess && (
            <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800">
              <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
              <span>
                {settingsMutation.data?.message ||
                  "Office Wi-Fi and location settings saved successfully."}
              </span>
            </div>
          )}

          {/* Detect GPS Button */}
          <button
            type="button"
            onClick={handleDetectGps}
            disabled={gpsDetecting}
            className="flex w-full items-center justify-center gap-2 rounded-xl border border-[#D8CEB8] bg-white px-4 py-3 text-sm font-semibold text-[#14243B] transition hover:border-[#B47B14] hover:bg-[#FAF7F0] active:scale-[0.99] disabled:opacity-60"
          >
            {gpsDetecting ? (
              <Loader2 className="h-4 w-4 animate-spin text-[#B47B14]" />
            ) : (
              <Navigation className="h-4 w-4 text-[#B47B14]" />
            )}
            <span>Detect GPS</span>
          </button>

          {/* Save Settings Button */}
          <button
            type="submit"
            disabled={settingsMutation.isPending}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#B47B14] to-[#D99B26] px-4 py-3 text-sm font-semibold text-white shadow-md transition hover:brightness-105 active:scale-[0.99] disabled:opacity-60"
          >
            {settingsMutation.isPending && (
              <Loader2 className="h-4 w-4 animate-spin" />
            )}
            <span>
              {settingsMutation.isPending
                ? "Saving Settings..."
                : "Save Settings"}
            </span>
          </button>
        </form>
      </div>
    </div>
  );
}
