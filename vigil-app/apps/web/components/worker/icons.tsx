'use client'

import type { CSSProperties } from 'react'
import {
  ArrowLeftOutlined,
  ArrowRightOutlined,
  AudioOutlined,
  BugOutlined,
  CameraOutlined,
  CaretRightOutlined,
  CheckCircleOutlined,
  CheckOutlined,
  ClockCircleOutlined,
  CloseOutlined,
  EnvironmentOutlined,
  ExclamationCircleOutlined,
  FlagOutlined,
  LeftOutlined,
  MedicineBoxOutlined,
  PictureOutlined,
  PlusOutlined,
  QrcodeOutlined,
  ReloadOutlined,
  RightOutlined,
  ScanOutlined,
  ThunderboltOutlined,
  UserOutlined,
} from '@ant-design/icons'
import type { AntdIconProps } from '@ant-design/icons/lib/components/AntdIcon'

type AntIcon = React.ComponentType<AntdIconProps>

const ANTD_MAP: Record<string, AntIcon> = {
  check:        CheckOutlined,
  checkCircle:  CheckCircleOutlined,
  scan:         ScanOutlined,
  qr:           QrcodeOutlined,
  camera:       CameraOutlined,
  mic:          AudioOutlined,
  gallery:      PictureOutlined,
  flag:         FlagOutlined,
  chevronLeft:  LeftOutlined,
  chevronRight: RightOutlined,
  arrowRight:   ArrowRightOutlined,
  arrowLeft:    ArrowLeftOutlined,
  image:        PictureOutlined,
  pin:          EnvironmentOutlined,
  clock:        ClockCircleOutlined,
  person:       UserOutlined,
  pillIcon:     MedicineBoxOutlined,
  bug:          BugOutlined,
  x:            CloseOutlined,
  play:         CaretRightOutlined,
  refresh:      ReloadOutlined,
  plus:         PlusOutlined,
  alert:        ExclamationCircleOutlined,
  zap:          ThunderboltOutlined,
}

// Custom SVG fallbacks for icons with no good antd equivalent
const CUSTOM_SVG: Record<string, string> = {
  leaf:  'M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z M2 21c0-3 1.85-5.36 5.08-6',
  ruler: 'M21.3 8.7 8.7 21.3a1 1 0 0 1-1.4 0l-4.6-4.6a1 1 0 0 1 0-1.4L15.3 2.7a1 1 0 0 1 1.4 0l4.6 4.6a1 1 0 0 1 0 1.4Z M14.5 5.5l2 2 M11.5 8.5l1.5 1.5 M8.5 11.5l2 2 M5.5 14.5l1.5 1.5',
}

interface IconProps {
  name: string
  size?: number
  stroke?: number
  fill?: string
  style?: CSSProperties
  className?: string
}

export function Icon({ name, size = 20, stroke = 1.75, fill = 'none', style, className }: IconProps) {
  const AntIcon = ANTD_MAP[name]
  if (AntIcon) {
    return <AntIcon style={{ fontSize: size, ...style }} className={className} />
  }

  const d = CUSTOM_SVG[name]
  if (d) {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill={fill}
        stroke="currentColor"
        strokeWidth={stroke}
        strokeLinecap="round"
        strokeLinejoin="round"
        style={style}
        className={className}
        aria-hidden="true"
      >
        {d.split(' M').map((seg, i) => (
          <path key={i} d={i === 0 ? seg : 'M' + seg} />
        ))}
      </svg>
    )
  }

  return null
}
