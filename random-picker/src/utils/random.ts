const UINT32_RANGE = 0x1_0000_0000

const cryptoObject =
  typeof globalThis.crypto !== 'undefined' ? globalThis.crypto : undefined

function randomUint32(): number {
  if (typeof cryptoObject?.getRandomValues === 'function') {
    const buffer = new Uint32Array(1)
    cryptoObject.getRandomValues(buffer)
    return buffer[0]
  }

  // Trình duyệt rất cũ không có Web Crypto. Vẫn giữ thuật toán không lệch.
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

/** Fisher-Yates Shuffle, không thay đổi mảng đầu vào. */
export function secureShuffle<T>(items: readonly T[]): T[] {
  const result = [...items]

  for (let index = result.length - 1; index > 0; index -= 1) {
    const swapIndex = secureRandomInt(index + 1)
    ;[result[index], result[swapIndex]] = [result[swapIndex], result[index]]
  }

  return result
}

export function secureSample<T>(items: readonly T[], count: number): T[] {
  if (count <= 0 || items.length === 0) return []
  return secureShuffle(items).slice(0, Math.min(count, items.length))
}
