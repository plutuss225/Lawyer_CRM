"use client";

import { useSyncExternalStore } from "react";
import { useQuery } from "@tanstack/react-query";
import { AuthUser, fetchAuthMe, getStoredAuth } from "../lib/api";

function subscribeAuthStore(callback: () => void) {
  window.addEventListener("storage", callback);
  return () => window.removeEventListener("storage", callback);
}

function getTokenSnapshot(): string | null {
  return getStoredAuth().token;
}

function getUserTypeSnapshot(): string | null {
  const { user_type, user } = getStoredAuth();
  return user_type ?? user?.role ?? null;
}

function getRawUserSnapshot(): string | null {
  if (typeof window === "undefined") return null;
  return window.localStorage.getItem("user");
}

function getServerNull(): string | null {
  return null;
}

export function useAuthMe() {
  const token = useSyncExternalStore(
    subscribeAuthStore,
    getTokenSnapshot,
    getServerNull
  );
  const userType = useSyncExternalStore(
    subscribeAuthStore,
    getUserTypeSnapshot,
    getServerNull
  );
  const rawUser = useSyncExternalStore(
    subscribeAuthStore,
    getRawUserSnapshot,
    getServerNull
  );

  let cachedUser: AuthUser | null = null;
  if (rawUser) {
    try {
      cachedUser = JSON.parse(rawUser) as AuthUser;
    } catch {
      cachedUser = null;
    }
  }

  const hasToken = Boolean(token);

  const query = useQuery<AuthUser, Error>({
    queryKey: ["auth", "me", userType],
    queryFn: fetchAuthMe,
    enabled: hasToken,
    retry: false,
    staleTime: 5 * 60 * 1000,
  });

  return {
    adminUser: query.data ?? cachedUser,
    hasToken,
    isLoading: hasToken && query.isLoading,
    isError: query.isError,
    error: query.error,
    refetch: query.refetch,
  };
}
