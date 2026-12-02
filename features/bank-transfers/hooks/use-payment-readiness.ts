"use client"

import { useMercadoPagoConnection } from "@/features/payments/hooks/use-mercado-pago"
import { isOperational } from "@/features/payments/model/mercado-pago.model"

import { useBankTransferInfo } from "./use-bank-transfers"

export interface PaymentReadiness {
  /**
   * Both answers are in. While false, callers say nothing: a failing endpoint
   * reports itself on the payments screen, and a warning built on a guess
   * would nag a trainer who is in fact set up.
   */
  isKnown: boolean
  mercadoPago: boolean
  /** Bank details saved *and* "Aceptar transferencias" on. */
  transfers: boolean
  /** A student can pay this trainer one way or the other. */
  ready: boolean
}

/**
 * Whether the trainer can receive money at all.
 *
 * The warnings around paid plans used to look at Mercado Pago alone, so a
 * trainer who only takes transfers was told their students could not pay —
 * which was false, and pushed them to link an account they did not want.
 * Either method is enough; the backend applies the same rule when an
 * invitation for a paid plan is sent or accepted.
 */
export function usePaymentReadiness(): PaymentReadiness {
  const connection = useMercadoPagoConnection()
  const bankInfo = useBankTransferInfo()

  const mercadoPago = isOperational(connection.data)
  const transfers = bankInfo.data?.enabled === true
  // 404 on the bank details is "not filled in", a real answer.
  const bankKnown = bankInfo.isSuccess || bankInfo.isMissing

  return {
    isKnown: connection.isSuccess && bankKnown,
    mercadoPago,
    transfers,
    ready: mercadoPago || transfers,
  }
}
