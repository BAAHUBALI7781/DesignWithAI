const PATHS = {
  note: 'M5 3h10l4 4v14H5zM9 12h6M9 16h6',
  client: 'M12 4a4 4 0 1 0 0 8 4 4 0 0 0 0-8M4 21a8 8 0 0 1 16 0',
  apigateway: 'M12 3l8 3v6c0 5-4 8-8 9-4-1-8-4-8-9V6z',
  loadbalancer: 'M12 4v6M5 20v-4l7-6 7 6v4M12 10v10',
  server: 'M4 4h16v7H4zM4 13h16v7H4zM8 7.5h.01M8 16.5h.01',
  cache: 'M13 3L5 14h6l-1 7 8-11h-6z',
  database: 'M5 6c0-4 14-4 14 0s-14 4-14 0v12c0 4 14 4 14 0V6M5 12c0 4 14 4 14 0',
  queue: 'M4 6v12M9 6v12M14 6v12M17 12h4M19 10l2 2-2 2',
  cdn: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18M3 12h18M12 3c6 5 6 13 0 18-6-5-6-13 0-18',
  pan: 'M12 3v18M3 12h18M9 6l3-3 3 3M9 18l3 3 3-3M6 9l-3 3 3 3M18 9l3 3-3 3',
  select: 'M6 3l12 9-6 1-3 6z',
  left: 'M20 12H4M10 6l-6 6 6 6',
  both: 'M4 12h16M8 8l-4 4 4 4M16 8l4 4-4 4',
  right: 'M4 12h16M14 6l6 6-6 6',
  sun: 'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M5 19l2-2M17 7l2-2',
  moon: 'M20 14A8 8 0 0 1 10 4a8 8 0 1 0 10 10z',
  sparkle: 'M12 3l2 7 7 2-7 2-2 7-2-7-7-2 7-2z',
  close: 'M6 6l12 12M18 6L6 18',
};

export default function Icon({ name, size = 16, color = 'currentColor' }) {
  return (
    <svg
      aria-hidden="true"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke={color}
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      style={{ flexShrink: 0 }}
    >
      <path d={PATHS[name]} />
    </svg>
  );
}
