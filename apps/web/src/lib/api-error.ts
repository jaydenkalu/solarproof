'use client'

/**
 * Utility for consistent API error handling across pages.
 *
 * Parses the API error response body (supports both `{ error }` and
 * `{ error, code, retriable }` shapes from AppError) and returns a
 * normalised message plus optional retry guidance.
 */
export function parseApiError(errBody: unknown): string {
  if (!errBody || typeof errBody !== 'object') return 'An unexpected error occurred.'
  const body = errBody as Record<string, unknown>
  const base = typeof body.error === 'string' ? body.error : 'An unexpected error occurred.'
  if (body.retriable === true) {
    return `${base} Please try again.`
  }
  if (body.code === 'STELLAR_CIRCUIT' || body.code === 'STELLAR_TIMEOUT') {
    return `${base} The Stellar network is temporarily unavailable — please try again in a few moments.`
  }
  return base
}

/**
 * Fetch wrapper that throws a normalised error string on non-ok responses.
 * Use in combination with `useToast` to surface errors consistently.
 *
 * @example
 *   const data = await apiFetch('/api/certificates').catch(msg => {
 *     pushToast({ variant: 'error', title: 'Load failed', description: msg })
 *     throw msg
 *   })
 */
export async function apiFetch(input: RequestInfo, init?: RequestInit): Promise<Response> {
  const res = await fetch(input, init)
  if (!res.ok) {
    const body = await res.json().catch(() => ({}))
    throw new Error(parseApiError(body))
  }
  return res
}
