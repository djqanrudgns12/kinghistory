// 전역 앱 브랜드 아이콘 컴포넌트 (시안 08 — 밤의 교실 문틈 & 글리치 미스터리)

import type { CSSProperties } from 'react';
import { APP_NAME } from '../../01-domain/constants/appMetadata';

interface AppIconProps {
  size?: number;
  variant?: 'master' | 'favicon';
  rounded?: boolean;
  glow?: boolean;
  style?: CSSProperties;
}

export function AppIcon({
  size = 48,
  variant = 'master',
  rounded = true,
  glow = false,
  style,
}: AppIconProps) {
  const base = import.meta.env.BASE_URL || './';
  const src =
    variant === 'favicon'
      ? `${base}favicon.svg`
      : `${base}icons/icon-master.svg`;

  const radius = rounded ? `${Math.max(4, Math.round(size * 0.2))}px` : '0px';

  return (
    <img
      src={src}
      alt={`${APP_NAME} 앱 아이콘`}
      width={size}
      height={size}
      decoding="async"
      draggable={false}
      style={{
        width: `${size}px`,
        height: `${size}px`,
        display: 'block',
        flexShrink: 0,
        borderRadius: radius,
        border: '1px solid rgba(200, 168, 107, 0.42)',
        boxShadow: glow
          ? '0 8px 24px rgba(0, 0, 0, 0.65), -2px 0 10px rgba(0, 245, 255, 0.16), 2px 0 10px rgba(255, 0, 110, 0.16)'
          : '0 3px 10px rgba(0, 0, 0, 0.5)',
        imageRendering: 'auto',
        ...style,
      }}
    />
  );
}
