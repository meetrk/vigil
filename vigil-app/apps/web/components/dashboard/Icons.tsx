'use client'

import type { CSSProperties } from 'react'
import {
  AppstoreOutlined,
  AimOutlined,
  ArrowDownOutlined,
  ArrowRightOutlined,
  ArrowUpOutlined,
  AudioOutlined,
  BankOutlined,
  BellOutlined,
  CaretRightOutlined,
  CheckOutlined,
  ClockCircleOutlined,
  CloseOutlined,
  DollarCircleOutlined,
  DownloadOutlined,
  EnvironmentOutlined,
  ExperimentOutlined,
  EyeOutlined,
  FileTextOutlined,
  FireOutlined,
  HistoryOutlined,
  HomeOutlined,
  LineChartOutlined,
  LogoutOutlined,
  MenuOutlined,
  MinusOutlined,
  PauseOutlined,
  PictureOutlined,
  PlusOutlined,
  RightOutlined,
  SearchOutlined,
  SettingOutlined,
  SlidersOutlined,
  StarOutlined,
  TeamOutlined,
  ThunderboltOutlined,
  UploadOutlined,
  EditOutlined,
  BorderOutlined,
} from '@ant-design/icons'
import type { AntdIconProps } from '@ant-design/icons/lib/components/AntdIcon'

type AntIcon = React.ComponentType<AntdIconProps>

const ANTD_MAP: Record<string, AntIcon> = {
  overview:    AppstoreOutlined,
  floorplan:   BorderOutlined,
  forecast:    LineChartOutlined,
  campaigns:   EditOutlined,
  history:     HistoryOutlined,
  settings:    SettingOutlined,
  bell:        BellOutlined,
  close:       CloseOutlined,
  plus:        PlusOutlined,
  check:       CheckOutlined,
  arrowup:     ArrowUpOutlined,
  arrowdown:   ArrowDownOutlined,
  arrowright:  ArrowRightOutlined,
  arrowflat:   MinusOutlined,
  pin:         EnvironmentOutlined,
  flame:       FireOutlined,
  clipboard:   FileTextOutlined,
  rows:        MenuOutlined,
  upload:      UploadOutlined,
  image:       PictureOutlined,
  download:    DownloadOutlined,
  users:       TeamOutlined,
  home:        HomeOutlined,
  building:    BankOutlined,
  search:      SearchOutlined,
  signout:     LogoutOutlined,
  eye:         EyeOutlined,
  chevright:   RightOutlined,
  sparkle:     StarOutlined,
  flask:       ExperimentOutlined,
  zap:         ThunderboltOutlined,
  mic:         AudioOutlined,
  play:        CaretRightOutlined,
  pause:       PauseOutlined,
  coin:        DollarCircleOutlined,
  sliders:     SlidersOutlined,
  target:      AimOutlined,
  clock:       ClockCircleOutlined,
}

// Custom SVG fallbacks for icons with no good antd equivalent
const CUSTOM_SVG: Record<string, React.ReactNode> = {
  leaf: (
    <>
      <path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8a7 7 0 0 1-7 7h-3z" />
      <path d="M2 21c0-3 1.85-5.36 5.08-6" />
    </>
  ),
  spray: (
    <>
      <path d="M9 3h4v4H9z" />
      <path d="M9 7v14h4V7" />
      <path d="M15 4h2M15 7h3M17 10h2" />
    </>
  ),
  droplet: <path d="M12 2.7l5.5 6.6a7 7 0 1 1-11 0z" />,
}

interface IconProps {
  name: string
  size?: number
  className?: string
  style?: CSSProperties
}

export function Icon({ name, size = 20, className, style }: IconProps) {
  const AntIcon = ANTD_MAP[name]
  if (AntIcon) {
    return <AntIcon style={{ fontSize: size, ...style }} className={className} />
  }

  const customPaths = CUSTOM_SVG[name]
  if (customPaths) {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth={1.9}
        strokeLinecap="round"
        strokeLinejoin="round"
        style={style}
        className={className}
        aria-hidden="true"
      >
        {customPaths}
      </svg>
    )
  }

  return null
}
