/**
 * Result type generik ala Rust/fp — dipakai di seluruh layer domain &
 * services agar error handling eksplisit dan tidak bergantung pada
 * try/catch yang mudah terlewat (lihat Master Build Prompt bagian 11).
 */
export type Result<TValue, TError = string> =
  | { ok: true; value: TValue }
  | { ok: false; error: TError };

export function ok<TValue>(value: TValue): Result<TValue, never> {
  return { ok: true, value };
}

export function err<TError>(error: TError): Result<never, TError> {
  return { ok: false, error };
}
