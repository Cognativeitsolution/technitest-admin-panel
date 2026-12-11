"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { userService } from "@/services/user.service";
import type { ApiUser } from "@/types/user.types";
import { ApiError } from "@/lib/api-error";
import type { PaginationMeta } from "@/types/api.types";

export type UseUsersOptions = {
  perPage?: number;
  country_id?: string;
  start_date?: string;
  end_date?: string;
  role_slug?: string;
};

export function useUsers({
  perPage = 10,
  country_id,
  start_date,
  end_date,
  role_slug,
}: UseUsersOptions = {}) {
  const [page, setPage] = useState(1);
  const [nonce, setNonce] = useState(0);
  const filterSignature = `${country_id ?? ""}|${start_date ?? ""}|${end_date ?? ""}|${role_slug ?? ""}`;
  const lastFilterRef = useRef(filterSignature);
  let effectivePage = page;
  if (lastFilterRef.current !== filterSignature) {
    effectivePage = 1;
    lastFilterRef.current = filterSignature;
  }
  const [items, setItems] = useState<ApiUser[]>([]);
  const [pagination, setPagination] = useState<PaginationMeta>({
    page: 1,
    perPage,
    totalItems: 0,
    totalPages: 1,
  });
  const [error, setError] = useState<string | null>(null);
  const [settledKey, setSettledKey] = useState<string | null>(null);

  const queryKey = `${effectivePage}|${perPage}|${filterSignature}|${nonce}`;

  useEffect(() => {
    let cancelled = false;

    userService
      .getUsers({
        page: effectivePage,
        per_page: perPage,
        country_id,
        start_date,
        end_date,
        role_slug,
      })
      .then((data) => {
        if (cancelled) return;
        if (Array.isArray(data)) {
          setItems(data);
          setPagination({
            page: 1,
            perPage,
            totalItems: data.length,
            totalPages: 1,
          });
        } else {
          setItems(data.items ?? []);
          setPagination({
            page: data.page ?? effectivePage,
            perPage: data.per_page ?? perPage,
            totalItems: data.total ?? 0,
            totalPages:
              data.total_pages ??
              Math.max(1, Math.ceil((data.total ?? 0) / perPage)),
          });
        }
        setError(null);
        setSettledKey(queryKey);
      })
      .catch((err) => {
        if (cancelled) return;
        setItems([]);
        setError(ApiError.fromAxiosError(err).message);
        setSettledKey(queryKey);
      });

    return () => {
      cancelled = true;
    };
  }, [effectivePage, perPage, nonce, queryKey, country_id, start_date, end_date, role_slug]);

  useEffect(() => {
    setPage(1);
  }, [filterSignature]);

  return {
    items,
    pagination,
    loading: settledKey !== queryKey,
    error,
    goToPage: useCallback((nextPage: number) => setPage(nextPage), []),
    refresh: useCallback(() => setNonce((prev) => prev + 1), []),
    mutateItems: setItems,
  };
}