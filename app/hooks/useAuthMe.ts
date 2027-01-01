"use client";

import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { AuthUser, fetchAuthMe, getStoredAuth } from "../lib/api";

export function useAuthMe() {
  const [hasToken, setHasToken] = useState(false);
  const [cachedUser, setCachedUser] = useState<AuthUser | null>(null);

  useEffect(() => {
    const { token, user } = getStoredAuth();
    setHasToken(Boolean(token));
    if (user) {
      setCachedUser(user);
    }
  }, []);

  const query = useQuery<AuthUser, Error>({
    queryKey: ["auth", "me"],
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
