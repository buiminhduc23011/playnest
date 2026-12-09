import type { SuspenseMode } from './types'

export const CARD_COUNT_OPTIONS = [1, 2, 3, 4, 5] as const

export const DEFAULT_CARD_COUNT = 3

export const DEFAULT_SUSPENSE_MODE: SuspenseMode = 'suspense'

export interface SuspenseModeOption {
  value: SuspenseMode
  label: string
  shortLabel: string
  description: string
}

export const SUSPENSE_MODE_OPTIONS: readonly SuspenseModeOption[] = [
  {
    value: 'fast',
    label: 'Nhanh gọn',
    shortLabel: 'Nhanh',
    description: 'Xáo nhanh và lật liên tiếp (~1.5s)',
  },
  {
    value: 'suspense',
    label: 'Hồi hộp',
    shortLabel: 'Hồi hộp',
    description: 'Xáo tên, trống dồn và lật từng thẻ',
  },
  {
    value: 'dramatic',
    label: 'Cực kịch tính',
    shortLabel: 'Kịch tính',
    description: 'Nhịp tim dồn dập, nhá tên & spotlight',
  },
  {
    value: 'manual',
    label: 'Tự tay mở',
    shortLabel: 'Tự mở',
    description: 'Khóa kết quả rồi bấm mở từng thẻ',
  },
] as const

export const STORAGE_KEYS = {
  state: 'random-picker.state.v1',
  presets: 'random-picker.presets.v1',
} as const

export const SAMPLE_PRESET_NAME = 'Lớp mẫu – 50 tên'

export const SAMPLE_NAMES: string[] = [
  'Nguyễn Minh Anh',
  'Đỗ Minh Quân',
  'Tống Kim Ngân',
  'Trần Bảo Long',
  'Lê Thu Hà',
  'Phạm Gia Huy',
  'Hoàng Ngọc Mai',
  'Vũ Đức Anh',
  'Bùi Thanh Tâm',
  'Đặng Quốc Bảo',
  'Ngô Phương Linh',
  'Dương Hoài Nam',
  'Lý Khánh Vy',
  'Trịnh Minh Triết',
  'Phan Thảo Nhi',
  'Đinh Tuấn Kiệt',
  'Tạ Hồng Nhung',
  'Lâm Nhật Hoàng',
  'Mai Thùy Dung',
  'Cao Văn Phúc',
  'Hồ Yến Nhi',
  'Đoàn Trung Hiếu',
  'Võ Hạ My',
  'Trương Đình Khánh',
  'Lưu Bích Trâm',
  'Chu Anh Tuấn',
  'Quách Mỹ Duyên',
  'Tô Hữu Thắng',
  'La Thanh Vân',
  'Mạc Thiên Ân',
  'Thái Ngọc Hân',
  'Kiều Minh Khang',
  'Tôn Nữ Bảo Trân',
  'Hà Quang Vinh',
  'Phùng Thanh Hương',
  'Tăng Lê Gia Bảo',
  'Vương Thu Trang',
  'Đàm Xuân Lộc',
  'Thân Thị Ánh',
  'Nghiêm Đức Thịnh',
  'Lại Kiều Oanh',
  'Châu Tấn Phát',
  'Huỳnh Diệu Linh',
  'Âu Dương Khải',
  'Quản Minh Thư',
  'Đồng Thanh Sơn',
  'Trác Bảo Yến',
  'Mã Nhật Minh',
  'Bạch Tuyết Lan',
  'Đặng Hải Đăng',
]
