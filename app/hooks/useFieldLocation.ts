"use client";

import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import {
  FieldLocationResponse,
  logFieldLocation,
} from "../lib/api";

export interface RecordedCoordinates {
  latitude: number;
  longitude: number;
  accuracy?: number;
  timestamp: string;
}

export function useFieldLocation() {
  const [isLocating, setIsLocating] = useState(false);
  const [gpsError, setGpsError] = useState<string | null>(null);
  const [lastLocation, setLastLocation] =
    useState<RecordedCoordinates | null>(null);

  const mutation = useMutation<
    FieldLocationResponse,
    Error,
    { latitude: number; longitude: number; accuracy?: number; remarks?: string }
  >({
    mutationFn: logFieldLocation,
    onSuccess: (_data, variables) => {
      setLastLocation({
        latitude: variables.latitude,
        longitude: variables.longitude,
        accuracy: variables.accuracy,
        timestamp: new Date().toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
        }),
      });
    },
  });

  const sendLiveLocation = (remarks?: string) => {
    setGpsError(null);
    mutation.reset();

    if (typeof navigator === "undefined" || !navigator.geolocation) {
      setGpsError("GPS geolocation is not supported on this device/browser.");
      return;
    }

    setIsLocating(true);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setIsLocating(false);
        mutation.mutate({
          latitude: Number(position.coords.latitude.toFixed(6)),
          longitude: Number(position.coords.longitude.toFixed(6)),
          accuracy: Math.round(position.coords.accuracy),
          ...(remarks ? { remarks } : {}),
        });
      },
      (geoErr) => {
        setIsLocating(false);
        if (geoErr.code === geoErr.PERMISSION_DENIED) {
          setGpsError(
            "Location permission denied. Please allow GPS access in your browser settings."
          );
        } else if (geoErr.code === geoErr.POSITION_UNAVAILABLE) {
          setGpsError("Unable to determine your current GPS position.");
        } else if (geoErr.code === geoErr.TIMEOUT) {
          setGpsError("GPS location request timed out. Please try again.");
        } else {
          setGpsError(geoErr.message || "Failed to acquire GPS location.");
        }
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 0,
      }
    );
  };

  const errorMessage =
    gpsError || (mutation.isError ? mutation.error.message : null);

  return {
    sendLiveLocation,
    isLocating,
    isSending: mutation.isPending,
    isBusy: isLocating || mutation.isPending,
    isSuccess: mutation.isSuccess,
    lastResponse: mutation.data,
    lastLocation,
    error: errorMessage,
    clearError: () => {
      setGpsError(null);
      mutation.reset();
    },
  };
}
