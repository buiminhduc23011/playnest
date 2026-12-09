const NAME_SEPARATOR = /[\r\n,;\t]+/

export function normalizeName(value: string): string {
  return value
    .replace(/\uFEFF/g, '')
    .replace(/\u00A0/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

/** Tách tên theo xuống dòng, dấu phẩy, chấm phẩy hoặc tab (dán từ Excel). */
export function parseNames(raw: string): string[] {
  return raw
    .split(NAME_SEPARATOR)
    .map(normalizeName)
    .filter((name) => name.length > 0)
}

export function nameKey(name: string): string {
  return normalizeName(name).normalize('NFC').toLocaleLowerCase('vi-VN')
}

/** Số tên bị trùng thêm (không tính lần xuất hiện đầu tiên). */
export function countDuplicateNames(names: readonly string[]): number {
  const seen = new Set<string>()
  let duplicates = 0

  for (const name of names) {
    const key = nameKey(name)
    if (seen.has(key)) {
      duplicates += 1
    } else {
      seen.add(key)
    }
  }

  return duplicates
}

/** Giữ lần xuất hiện đầu tiên, so sánh không phân biệt hoa/thường. */
export function dedupeNames(names: readonly string[]): string[] {
  const seen = new Set<string>()
  const result: string[] = []

  for (const name of names) {
    const key = nameKey(name)
    if (seen.has(key)) continue
    seen.add(key)
    result.push(name)
  }

  return result
}

export function namesToText(names: readonly string[]): string {
  return names.join('\n')
}
