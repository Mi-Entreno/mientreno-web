"use client"

import { useMemo } from "react"

import { useInfiniteQuery, useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { toast } from "sonner"

import { ApiError } from "@/core/http/errors"
import { nextPageParam } from "@/core/http/pagination"
import { qk } from "@/core/http/query-keys"
import { isMissingFeature, specificMessage } from "@/core/http/user-message"

import { trainerVerificationAdminRepository } from "../api/trainer-verification-admin.repository"
import type { AdminVerificationStatus, AdminVerificationSummary } from "../model/trainer-verification-admin.model"

export function useAdminVerifications(status: AdminVerificationStatus) {
  const query = useInfiniteQuery({
    queryKey: qk.admin.verificationList(status),
    queryFn: ({ pageParam, signal }) => trainerVerificationAdminRepository.list(status, pageParam, signal),
    initialPageParam: 0,
    getNextPageParam: nextPageParam,
    // 404 today means §12 is not deployed; asking three times changes nothing.
    retry: (count, error) => !isMissingFeature(error) && count < 2,
  })

  const items = useMemo<AdminVerificationSummary[]>(
    () => query.data?.pages.flatMap((page) => page.items) ?? [],
    [query.data],
  )

  return {
    items,
    totalItems: query.data?.pages[0]?.totalItems ?? 0,
    isLoading: query.isLoading,
    isError: query.isError,
    isUnavailable: query.isError && isMissingFeature(query.error),
    error: query.error,
    refetch: query.refetch,
    hasNextPage: query.hasNextPage,
    fetchNextPage: query.fetchNextPage,
    isFetchingNextPage: query.isFetchingNextPage,
  }
}

export function useAdminVerification(id: number | null) {
  return useQuery({
    queryKey: qk.admin.verification(id ?? 0),
    queryFn: ({ signal }) => trainerVerificationAdminRepository.detail(id as number, signal),
    enabled: id !== null,
  })
}

/** Another admin decided first. The list is refreshed so the row moves on its own. */
export const isAlreadyReviewed = (error: unknown): boolean => error instanceof ApiError && error.status === 409

function useReviewMutation<TInput>(
  mutationFn: (input: TInput) => Promise<unknown>,
  success: string,
  failure: string,
) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn,
    onSuccess: () => toast.success(success),
    onError: (error) =>
      toast.error(isAlreadyReviewed(error) ? "Otra persona ya revisó esta verificación." : (specificMessage(error) ?? failure)),
    // Both outcomes move the row between tabs, and a 409 means the list is stale.
    onSettled: () => queryClient.invalidateQueries({ queryKey: qk.admin.verifications }),
  })
}

export function useApproveVerification() {
  return useReviewMutation(
    (id: number) => trainerVerificationAdminRepository.approve(id),
    "Identidad verificada. Ya se ve la insignia en su perfil.",
    "No pudimos aprobar la verificación",
  )
}

export function useRejectVerification() {
  return useReviewMutation(
    ({ id, reason }: { id: number; reason: string }) => trainerVerificationAdminRepository.reject(id, reason),
    "Verificación rechazada. Le avisamos con el motivo.",
    "No pudimos rechazar la verificación",
  )
}

