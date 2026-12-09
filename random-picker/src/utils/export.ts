import type { DrawRound } from '../types'

const dateTimeFormatter = new Intl.DateTimeFormat('vi-VN', {
  day: '2-digit',
  month: '2-digit',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
  hour12: false,
})

export function formatDateTime(timestamp: number): string {
  return dateTimeFormatter.format(new Date(timestamp))
}

export function roundsToText(rounds: readonly DrawRound[]): string {
  const blocks = rounds.map((round, index) => {
    const names = round.names
      .map((name, nameIndex) => `${nameIndex + 1}. ${name}`)
      .join('\n')

    return `Lượt ${index + 1} · ${formatDateTime(round.drawnAt)}\n${names}`
  })

  return ['Bốc thăm may mắn – Lịch sử lượt quay', '', ...blocks].join('\n\n')
}

function csvCell(value: string | number): string {
  const raw = String(value)
  // Chặn công thức Excel khi tên bắt đầu bằng =, +, - hoặc @.
  const text = /^[=+\-@]/.test(raw) ? `'${raw}` : raw
  return /[",\r\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text
}

export function roundsToCsv(rounds: readonly DrawRound[]): string {
  const rows: Array<Array<string | number>> = [['Lượt', 'Thời gian', 'Tên']]

  rounds.forEach((round, index) => {
    const time = formatDateTime(round.drawnAt)
    round.names.forEach((name) => {
      rows.push([index + 1, time, name])
    })
  })

  return `\uFEFF${rows.map((row) => row.map(csvCell).join(',')).join('\r\n')}`
}

export function downloadCsv(rounds: readonly DrawRound[]): void {
  const timestamp = new Date()
  const datePart = [
    timestamp.getFullYear(),
    String(timestamp.getMonth() + 1).padStart(2, '0'),
    String(timestamp.getDate()).padStart(2, '0'),
  ].join('')
  const timePart = [
    String(timestamp.getHours()).padStart(2, '0'),
    String(timestamp.getMinutes()).padStart(2, '0'),
  ].join('')

  const blob = new Blob([roundsToCsv(rounds)], {
    type: 'text/csv;charset=utf-8',
  })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')

  link.href = url
  link.download = `lich-su-boc-tham-${datePart}-${timePart}.csv`
  document.body.appendChild(link)
  link.click()
  link.remove()
  URL.revokeObjectURL(url)
}

export async function copyText(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text)
      return true
    }
  } catch {
    // Thử fallback bên dưới.
  }

  try {
    const textarea = document.createElement('textarea')
    textarea.value = text
    textarea.setAttribute('readonly', '')
    textarea.style.position = 'fixed'
    textarea.style.opacity = '0'
    document.body.appendChild(textarea)
    textarea.select()
    const copied = document.execCommand('copy')
    textarea.remove()
    return copied
  } catch {
    return false
  }
}
