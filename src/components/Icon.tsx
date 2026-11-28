import React from 'react';
import Svg, { Circle, Line, Path, Rect } from 'react-native-svg';
import { colors } from '../theme/tokens';

export type IconName =
  | 'menu'
  | 'close'
  | 'calendar'
  | 'star'
  | 'task'
  | 'timer'
  | 'chart'
  | 'heart'
  | 'user'
  | 'target'
  | 'check'
  | 'chevronRight'
  | 'chevronLeft'
  | 'chevronDown'
  | 'chevronUp'
  | 'pencil'
  | 'trash'
  | 'plus'
  | 'minus'
  | 'arrowLeft'
  | 'mail'
  | 'lock'
  | 'eye'
  | 'eyeOff'
  | 'book'
  | 'video'
  | 'exercise'
  | 'clock'
  | 'trophy'
  | 'graduation'
  | 'alert'
  | 'info'
  | 'logout'
  | 'key'
  | 'settings'
  | 'bell'
  | 'filter'
  | 'sparkle'
  | 'dots'
  | 'search'
  | 'home'
  | 'bulb'
  | 'play'
  | 'pause'
  | 'stop'
  | 'skip'
  | 'maximize'
  | 'minimize';

interface IconProps {
  name: IconName;
  size?: number;
  color?: string;
  strokeWidth?: number;
  filled?: boolean;
  style?: object;
}

export function Icon({
  name,
  size = 24,
  color = colors.primary,
  strokeWidth = 1.8,
  filled = false,
  style,
}: IconProps) {
  const common = {
    stroke: color,
    strokeWidth,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
    fill: 'none' as const,
  };

  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" style={style}>
      {name === 'menu' && <Path d="M4 7h16M4 12h16M4 17h16" {...common} />}
      {name === 'close' && <Path d="M6 6l12 12M18 6L6 18" {...common} />}
      {name === 'calendar' && (
        <>
          <Rect x="3" y="5" width="18" height="16" rx="2.5" {...common} />
          <Line x1="8" y1="3" x2="8" y2="7" {...common} />
          <Line x1="16" y1="3" x2="16" y2="7" {...common} />
          <Line x1="3" y1="11" x2="21" y2="11" {...common} />
        </>
      )}
      {name === 'star' && (
        <Path
          d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1-5.4-2.9-5.4 2.9 1-6.1L3.2 9.5l6.1-.9L12 3z"
          {...common}
          fill={filled ? color : 'none'}
        />
      )}
      {name === 'task' && (
        <>
          <Path d="M7 3h7l4 4v14H7z" {...common} />
          <Path d="M14 3v4h4" {...common} />
          <Path d="M10 12h5M10 16h5" {...common} />
        </>
      )}
      {name === 'timer' && (
        <>
          <Circle cx="12" cy="13" r="8" {...common} />
          <Path d="M12 9v4l2.5 1.5" {...common} />
          <Path d="M9 2h6" {...common} />
        </>
      )}
      {name === 'chart' && (
        <Path d="M4 20V10M10 20V4M16 20v-7M22 20V8" {...common} />
      )}
      {name === 'heart' && (
        <Path
          d="M12 20s-7-4.4-7-9a4 4 0 0 1 7-2.6A4 4 0 0 1 19 11c0 4.6-7 9-7 9z"
          {...common}
          fill={filled ? color : 'none'}
        />
      )}
      {name === 'user' && (
        <>
          <Circle cx="12" cy="8" r="4" {...common} />
          <Path d="M4 21c0-4 3.6-6 8-6s8 2 8 6" {...common} />
        </>
      )}
      {name === 'target' && (
        <>
          <Circle cx="12" cy="12" r="9" {...common} />
          <Circle cx="12" cy="12" r="4.5" {...common} />
          <Circle cx="12" cy="12" r="1" fill={color} stroke="none" />
        </>
      )}
      {name === 'check' && <Path d="M5 12l4 4L19 6" {...common} />}
      {name === 'chevronRight' && <Path d="M9 6l6 6-6 6" {...common} />}
      {name === 'chevronLeft' && <Path d="M15 6l-6 6 6 6" {...common} />}
      {name === 'chevronDown' && <Path d="M6 9l6 6 6-6" {...common} />}
      {name === 'chevronUp' && <Path d="M6 15l6-6 6 6" {...common} />}
      {name === 'pencil' && (
        <>
          <Path d="M4 20h4L19 9l-4-4L4 16v4z" {...common} />
          <Path d="M14 5l4 4" {...common} />
        </>
      )}
      {name === 'trash' && (
        <>
          <Path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13" {...common} />
          <Path d="M10 11v5M14 11v5" {...common} />
        </>
      )}
      {name === 'plus' && <Path d="M12 5v14M5 12h14" {...common} />}
      {name === 'minus' && <Path d="M5 12h14" {...common} />}
      {name === 'arrowLeft' && <Path d="M19 12H5M11 6l-6 6 6 6" {...common} />}
      {name === 'mail' && (
        <>
          <Rect x="3" y="5" width="18" height="14" rx="2.5" {...common} />
          <Path d="M3 7l9 6 9-6" {...common} />
        </>
      )}
      {name === 'lock' && (
        <>
          <Rect x="5" y="11" width="14" height="10" rx="2.5" {...common} />
          <Path d="M8 11V8a4 4 0 0 1 8 0v3" {...common} />
        </>
      )}
      {name === 'eye' && (
        <>
          <Path d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6S2 12 2 12z" {...common} />
          <Circle cx="12" cy="12" r="3" {...common} />
        </>
      )}
      {name === 'eyeOff' && (
        <>
          <Path d="M3 3l18 18" {...common} />
          <Path d="M10.6 6.2A9.8 9.8 0 0 1 12 6c6.5 0 10 6 10 6a17 17 0 0 1-3 3.6" {...common} />
          <Path d="M6.3 6.3A17 17 0 0 0 2 12s3.5 6 10 6a9.6 9.6 0 0 0 3.5-.6" {...common} />
          <Path d="M9.9 9.9a3 3 0 0 0 4.2 4.2" {...common} />
        </>
      )}
      {name === 'book' && (
        <>
          <Path d="M4 4h6a3 3 0 0 1 3 3v13a2.5 2.5 0 0 0-2.5-2.5H4z" {...common} />
          <Path d="M20 4h-2a3 3 0 0 0-3 3v13a2.5 2.5 0 0 1 2.5-2.5H20z" {...common} />
        </>
      )}
      {name === 'video' && (
        <>
          <Rect x="3" y="6" width="13" height="12" rx="2.5" {...common} />
          <Path d="M16 10l5-3v10l-5-3" {...common} />
        </>
      )}
      {name === 'exercise' && (
        <>
          <Path d="M6 8v8M3 10v4M18 8v8M21 10v4M6 12h12" {...common} />
        </>
      )}
      {name === 'clock' && (
        <>
          <Circle cx="12" cy="12" r="9" {...common} />
          <Path d="M12 7v5l3 2" {...common} />
        </>
      )}
      {name === 'trophy' && (
        <>
          <Path d="M8 4h8v5a4 4 0 0 1-8 0z" {...common} />
          <Path d="M8 6H5a3 3 0 0 0 3 5M16 6h3a3 3 0 0 1-3 5" {...common} />
          <Path d="M12 13v4M8 21h8M9 21v-2h6v2" {...common} />
        </>
      )}
      {name === 'graduation' && (
        <>
          <Path d="M2 9l10-5 10 5-10 5z" {...common} />
          <Path d="M6 11v5c0 1.5 3 3 6 3s6-1.5 6-3v-5" {...common} />
          <Path d="M22 9v6" {...common} />
        </>
      )}
      {name === 'alert' && (
        <>
          <Circle cx="12" cy="12" r="9" {...common} />
          <Path d="M12 7v6M12 17h.01" {...common} />
        </>
      )}
      {name === 'info' && (
        <>
          <Circle cx="12" cy="12" r="9" {...common} />
          <Path d="M12 11v5M12 8h.01" {...common} />
        </>
      )}
      {name === 'logout' && (
        <>
          <Path d="M15 4h4a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1h-4" {...common} />
          <Path d="M10 8l-4 4 4 4M6 12h11" {...common} />
        </>
      )}
      {name === 'key' && (
        <>
          <Circle cx="8" cy="8" r="4" {...common} />
          <Path d="M11 11l9 9M17 17l2-2M14 14l2-2" {...common} />
        </>
      )}
      {name === 'settings' && (
        <>
          <Circle cx="12" cy="12" r="3" {...common} />
          <Path
            d="M19.4 15a1.6 1.6 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.6 1.6 0 0 0-1.8-.3 1.6 1.6 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.6 1.6 0 0 0-1-1.5 1.6 1.6 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.6 1.6 0 0 0 .3-1.8 1.6 1.6 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.6 1.6 0 0 0 1.5-1 1.6 1.6 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.6 1.6 0 0 0 1.8.3H9a1.6 1.6 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.6 1.6 0 0 0 1 1.5 1.6 1.6 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.6 1.6 0 0 0-.3 1.8V9a1.6 1.6 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.6 1.6 0 0 0-1.5 1z"
            {...common}
          />
        </>
      )}
      {name === 'bell' && (
        <>
          <Path d="M18 8a6 6 0 1 0-12 0c0 7-3 9-3 9h18s-3-2-3-9" {...common} />
          <Path d="M13.7 21a2 2 0 0 1-3.4 0" {...common} />
        </>
      )}
      {name === 'filter' && <Path d="M3 5h18l-7 8v6l-4-2v-4z" {...common} />}
      {name === 'sparkle' && (
        <Path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z" {...common} />
      )}
      {name === 'dots' && (
        <>
          <Circle cx="5" cy="12" r="1.4" fill={color} stroke="none" />
          <Circle cx="12" cy="12" r="1.4" fill={color} stroke="none" />
          <Circle cx="19" cy="12" r="1.4" fill={color} stroke="none" />
        </>
      )}
      {name === 'search' && (
        <>
          <Circle cx="11" cy="11" r="7" {...common} />
          <Path d="M20 20l-4-4" {...common} />
        </>
      )}
      {name === 'home' && (
        <>
          <Path d="M3 11l9-8 9 8" {...common} />
          <Path d="M5 10v10h14V10" {...common} />
        </>
      )}
      {name === 'bulb' && (
        <>
          <Path d="M9 18h6M10 21h4" {...common} />
          <Path
            d="M12 3a6 6 0 0 0-3.5 10.9c.4.3.5.7.5 1.1V16h6v-1c0-.4.1-.8.5-1.1A6 6 0 0 0 12 3z"
            {...common}
          />
        </>
      )}
      {name === 'play' && <Path d="M8 5.5v13l11-6.5z" {...common} fill={color} />}
      {name === 'pause' && (
        <>
          <Rect x="7" y="5" width="3.5" height="14" rx="1" {...common} fill={color} />
          <Rect x="13.5" y="5" width="3.5" height="14" rx="1" {...common} fill={color} />
        </>
      )}
      {name === 'stop' && <Rect x="6" y="6" width="12" height="12" rx="2.5" {...common} fill={color} />}
      {name === 'skip' && (
        <>
          <Path d="M6 6l9 6-9 6z" {...common} fill={color} />
          <Line x1="18" y1="6" x2="18" y2="18" {...common} />
        </>
      )}
      {name === 'maximize' && (
        <>
          <Path d="M9 4H4v5M15 4h5v5M9 20H4v-5M15 20h5v-5" {...common} />
        </>
      )}
      {name === 'minimize' && (
        <>
          <Path d="M4 9h5V4M20 9h-5V4M4 15h5v5M20 15h-5v5" {...common} />
        </>
      )}
    </Svg>
  );
}

export const ICON_NAMES = [
  'menu',
  'calendar',
  'star',
  'task',
  'timer',
  'chart',
  'heart',
  'user',
] as const;
