const UINT32_RANGE = 0x1_0000_0000

const cryptoObject =
  typeof globalThis.crypto !== 'undefined' ? globalThis.crypto : undefined

function randomUint32(): number {
  if (typeof cryptoObject?.getRandomValues === 'function') {
    const buffer = new Uint32Array(1)
    cryptoObject.getRandomValues(buffer)
    return buffer[0]
  }

  return Math.floor(Math.random() * UINT32_RANGE)
}

/** Số nguyên ngẫu nhiên trong [0, maxExclusive), không bị modulo bias. */
export function secureRandomInt(maxExclusive: number): number {
  if (maxExclusive <= 1) return 0

  const limit = Math.floor(UINT32_RANGE / maxExclusive) * maxExclusive
  let value = randomUint32()

  while (value >= limit) {
    value = randomUint32()
  }

  return value % maxExclusive
}
