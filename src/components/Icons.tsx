import type { ReactElement } from 'react';

const P = { fill: 'none', stroke: 'currentColor', strokeWidth: 2.6, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const };
const paths: Record<string, ReactElement> = {
  camera: <><path {...P} d="M4 8h3l2-3h6l2 3h3v11H4z" /><circle {...P} cx="12" cy="13" r="3.6" /></>,
  play: <path fill="currentColor" d="M8 5l11 7-11 7z" />,
  back: <path {...P} d="M15 5l-7 7 7 7" />,
  home: <path {...P} d="M3 11l9-7 9 7v9h-6v-6H9v6H3z" />,
  undo: <path {...P} d="M9 7L4 12l5 5M4 12h10a6 6 0 010 12" transform="translate(0 -3)" />,
  trash: <path {...P} d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13" />,
  plus: <path {...P} d="M12 5v14M5 12h14" />,
  minus: <path {...P} d="M5 12h14" />,
  rotL: <path {...P} d="M4 4v6h6M5 10a8 8 0 112 7" />,
  rotR: <path {...P} d="M20 4v6h-6M19 10a8 8 0 10-2 7" />,
  check: <path {...P} d="M4 12l5 5L20 6" />,
  star: <path fill="currentColor" d="M12 2l3 7 7 .6-5.3 4.6 1.6 7.1L12 17.6 5.7 21.3l1.6-7.1L2 9.6 9 9z" />,
  brush: <path {...P} d="M14 4l6 6-9 9H5v-6zM12 6l6 6" />,
  eraser: <path {...P} d="M8 20h12M4 15l9-9 6 6-7 7H8z" />,
  text: <path {...P} d="M5 6V4h14v2M12 4v16M9 20h6" />,
  sticker: <><path {...P} d="M5 4h10l4 4v12H5z" /><path {...P} d="M9 13c1 1.5 5 1.5 6 0M9.5 10h.01M14.5 10h.01" /></>,
  frame: <><rect {...P} x="3" y="3" width="18" height="18" rx="3" /><rect {...P} x="7" y="7" width="10" height="10" rx="1" /></>,
  share: <path {...P} d="M12 3v12M7 8l5-5 5 5M5 13v7h14v-7" />,
  gallery: <><rect {...P} x="3" y="3" width="8" height="8" rx="2" /><rect {...P} x="13" y="3" width="8" height="8" rx="2" /><rect {...P} x="3" y="13" width="8" height="8" rx="2" /><rect {...P} x="13" y="13" width="8" height="8" rx="2" /></>,
  gear: <><circle {...P} cx="12" cy="12" r="3" /><path {...P} d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M5 19l2-2M17 7l2-2" /></>,
  sound: <path {...P} d="M4 9h4l5-4v14l-5-4H4zM16 9a4 4 0 010 6M18.5 6.5a8 8 0 010 11" />,
  zip: <path {...P} d="M6 3h9l4 4v14H6zM11 3v2M11 7v2M11 11v2M10 15h2v3h-2z" />,
  close: <path {...P} d="M6 6l12 12M18 6L6 18" />,
  refresh: <path {...P} d="M20 11a8 8 0 10-2.3 5.7M20 4v7h-7" />,
};

export function Icon({ name, size = 32 }: { name: keyof typeof paths | string; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
      {paths[name] ?? null}
    </svg>
  );
}
