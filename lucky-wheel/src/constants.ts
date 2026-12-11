import type { WheelPreset, WheelSegment } from './types'

export const STORAGE_KEY = 'lucky-wheel.state.v1'
export const MIN_SEGMENTS = 2
export const MAX_SEGMENTS = 16

export const SEGMENT_COLORS = [
  '#FF78C4',
  '#FFD93D',
  '#FF9F43',
  '#6BCB77',
  '#A66CFF',
  '#4D96FF',
  '#4ECDC4',
  '#FF6B6B',
] as const

const defaultSegment = (
  id: string,
  label: string,
  emoji: string,
  color: string,
): WheelSegment => ({ id, label, emoji, color })

export function createDefaultWheels(): WheelPreset[] {
  return [
    {
      id: 'rewards',
      title: 'Vòng Quay Phần Thưởng',
      segments: [
        defaultSegment('rewards-1', 'Ăn kem mát lạnh', '🍦', '#FF78C4'),
        defaultSegment('rewards-2', '+30 Sao lấp lánh', '⭐', '#FFD93D'),
        defaultSegment('rewards-3', 'Sinh tố Xoài ngọt', '🥭', '#FF9F43'),
        defaultSegment('rewards-4', 'Thêm 1 lượt quay', '🎡', '#A66CFF'),
        defaultSegment('rewards-5', 'Đi công viên chơi', '🌳', '#6BCB77'),
        defaultSegment('rewards-6', 'Xem hoạt hình 15 phút', '📺', '#4D96FF'),
        defaultSegment('rewards-7', 'Chọn món ăn tối', '🍕', '#4ECDC4'),
        defaultSegment('rewards-8', 'Một cái ôm thật chặt', '🤗', '#FF6B6B'),
      ],
    },
    {
      id: 'challenges',
      title: 'Vòng Quay Thử Thách',
      segments: [
        defaultSegment('challenges-1', 'Gầm tiếng khủng long', '🦖', '#6BCB77'),
        defaultSegment('challenges-2', 'Nhảy tại chỗ 20 cái', '🤸', '#FFD93D'),
        defaultSegment('challenges-3', 'Hát một bài thật to', '🎤', '#FF78C4'),
        defaultSegment('challenges-4', 'Nhảy ếch 5 bước', '🐸', '#4ECDC4'),
        defaultSegment('challenges-5', 'Xếp 6 khối hình', '🧩', '#4D96FF'),
        defaultSegment('challenges-6', 'Làm một mặt thật hài', '😝', '#FF9F43'),
      ],
    },
    {
      id: 'chores',
      title: 'Vòng Quay Việc Nhà Vui',
      segments: [
        defaultSegment('chores-1', 'Lau nhà bằng khăn', '🧽', '#4ECDC4'),
        defaultSegment('chores-2', 'Gấp quần áo nhỏ', '👕', '#A66CFF'),
        defaultSegment('chores-3', 'Dọn góc đồ chơi', '🧸', '#FF9F43'),
        defaultSegment('chores-4', 'Tưới cây xanh', '🌱', '#6BCB77'),
        defaultSegment('chores-5', 'Xếp gọn sách vở', '📚', '#4D96FF'),
        defaultSegment('chores-6', 'Thưởng nóng 5 phút', '⭐', '#FFD93D'),
      ],
    },
  ]
}

export function createEmptyWheel(): WheelPreset {
  return {
    id: 'new-wheel',
    title: 'Vòng quay mới',
    segments: [
      defaultSegment('new-1', 'Phần thưởng 1', '🎁', SEGMENT_COLORS[0]),
      defaultSegment('new-2', 'Phần thưởng 2', '⭐', SEGMENT_COLORS[1]),
      defaultSegment('new-3', 'Phần thưởng 3', '🍬', SEGMENT_COLORS[2]),
      defaultSegment('new-4', 'Phần thưởng 4', '🎈', SEGMENT_COLORS[3]),
    ],
  }
}
