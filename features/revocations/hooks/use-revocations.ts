"use client"

import { useMemo } from "react"

import { useInfiniteQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import { toast } from "sonner"

import { ApiError } from "@/core/http/errors"
import { nextPageParam } from "@/core/http/pagination"
import { qk } from "@/core/http/query-keys"
import { specificMessage } from "@/core/http/user-message"

import { revocationsRepository } from "../api/revocations.repository"
import type { ResolveRevocationRequestDTO } from "../dto/revocation.dto"
import type { Revocation, RevocationInput, RevocationStatus } from "../model/revocation.model"

/**
 * The public request. No toast on success: the screen swaps to the receipt,
 * which is the proof the rule asks for, and a toast would vanish with the code.
 */
export function useCreateRevocation() {
  return useMutation({
    mutationFn: (input: RevocationInput) => revocationsRepository.create(input),
  })
}

/** 429 from the per-IP limit: not the person's fault, and retrying now won't help. */
export const isRateLimited = (error: unknown): boolean => error instanceof ApiError && error.status === 429

export function useAdminRevocations(status: RevocationStatus | null) {
  const query = useInfiniteQuery({
    queryKey: qk.admin.revocationList(status),
    queryFn: ({ pageParam, signal }) => revocationsRepository.list(status, pageParam, signal),
    initialPageParam: 0,
    getNextPageParam: nextPageParam,
  })

  const items = useMemo<Revocation[]>(() => query.data?.pages.flatMap((page) => page.items) ?? [], [query.data])

  return {
    items,
    isLoading: query.isLoading,
    isError: query.isError,
    error: query.error,
    refetch: query.refetch,
    hasNextPage: query.hasNextPage,
    fetchNextPage: query.fetchNextPage,
    isFetchingNextPage: query.isFetchingNextPage,
  }
}

export function useResolveRevocation() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ id, ...request }: { id: number } & ResolveRevocationRequestDTO) =>
      revocationsRepository.resolve(id, request),
    onSuccess: (revocation) => toast.success(`Pedido ${revocation.code} cerrado.`),
    onError: (error) =>
      toast.error(
        error instanceof ApiError && error.status === 409
          ? "Otra persona ya cerró este pedido."
          : (specificMessage(error) ?? "No pudimos cerrar el pedido"),
      ),
    onSettled: () => queryClient.invalidateQueries({ queryKey: qk.admin.revocations }),
  })
}
