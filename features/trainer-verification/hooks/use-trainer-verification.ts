"use client"

import { useState } from "react"

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { toast } from "sonner"

import { qk } from "@/core/http/query-keys"
import { isMissingFeature, userMessage } from "@/core/http/user-message"

import { trainerVerificationRepository } from "../api/trainer-verification.repository"
import type { VerificationSubmission } from "../model/trainer-verification.model"

/**
 * The trainer's verification status.
 *
 * `retry: false` because the common failure today is a 404 — the backend has
 * not shipped §12 — and three round trips to learn that again would only delay
 * the "todavía no está disponible" the card shows for it.
 */
export function useTrainerVerification() {
  const query = useQuery({
    queryKey: qk.trainerVerification,
    queryFn: ({ signal }) => trainerVerificationRepository.get(signal),
    retry: false,
  })

  return { ...query, isUnavailable: query.isError && isMissingFeature(query.error) }
}

export function useSubmitVerification() {
  const queryClient = useQueryClient()
  const [progress, setProgress] = useState(0)

  const mutation = useMutation({
    mutationFn: (submission: VerificationSubmission) => {
      setProgress(0)
      return trainerVerificationRepository.submit(submission, setProgress)
    },
    onSuccess: (verification) => {
      queryClient.setQueryData(qk.trainerVerification, verification)
      toast.success("Recibimos tus datos. Te avisamos cuando los revisemos.")
    },
    onError: (error) => toast.error(userMessage(error, "upload")),
  })

  return { ...mutation, progress }
}
