/**
 * Structural deep copy for store-owned objects (messages, attachment lists,
 * conversation branches). Built on the native `structuredClone`, so every
 * nested value is independent from its source — no manual per-field copying.
 *
 * Messages hold only JSON-serializable data, so the clone cannot fail here.
 */
export function deepCopyMessage<T>(value: T): T {
  return structuredClone(value) as T;
}
