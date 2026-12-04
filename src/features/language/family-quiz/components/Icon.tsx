import type { ReactNode } from "react";

const paths: Record<string, ReactNode> = {
  train: <><rect x="5" y="3" width="14" height="14" rx="3"/><path d="M5 10h14M8 17l-2 4m10-4 2 4M8 21h8"/><circle cx="9" cy="13.5" r=".6"/><circle cx="15" cy="13.5" r=".6"/></>,
  compass: <><circle cx="12" cy="12" r="9"/><path d="m15.5 8.5-2 5-5 2 2-5z"/></>,
  drop: <path d="M12 3c-3 5-6 7.8-6 11a6 6 0 0 0 12 0c0-3.2-3-6-6-11Z"/>,
  crown: <path d="m3 7 5 3 4-5 4 5 5-3-2 10H5zM5 21h14"/>,
  anchor: <><circle cx="12" cy="5" r="2"/><path d="M12 7v13m-5-9h10m-13 4v1a8 5 0 0 0 16 0v-1m-18 1 2-2 2 2m12 0 2-2 2 2"/></>,
  wave: <><path d="M3 9c3-5 6 5 9 0s6 5 9 0M3 15c3-5 6 5 9 0s6 5 9 0"/></>,
  flag: <path d="M5 21V4m0 1h7l2 2h5v9h-6l-2-2H5"/>,
  tower: <path d="M3 21c5-4 7-10 8-18h2c1 8 3 14 8 18m-13-6h8m-10 4h12m-9-8h6"/>,
  spark: <path d="m12 2 2.7 7.3L22 12l-7.3 2.7L12 22l-2.7-7.3L2 12l7.3-2.7Z"/>,
  bolt: <path d="m13 2-8 12h6l-1 8 9-12h-6z"/>,
  fork: <path d="M5 3v6a3 3 0 0 0 6 0V3M8 3v18m11 0V3c-3 2-4 7-4 11h4"/>,
  link: <path d="m9 13 6-6m-7 9-1 1a3 3 0 0 1-4-4l4-4a3 3 0 0 1 4 0m2 2a3 3 0 0 0 4 0l4-4a3 3 0 0 0-4-4l-1 1"/>,
  lock: <><rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 1 1 8 0v3m-4 4v3"/></>,
  book: <path d="M12 5a8 8 0 0 0-8-1v15a8 8 0 0 1 8 1 8 8 0 0 1 8-1V4a8 8 0 0 0-8 1Zm0 0v15"/>,
  sort: <path d="M7 4v16m-4-4 4 4 4-4m6 4V4m-4 4 4-4 4 4"/>,
  signal: <path d="M4 20v-4m5 4v-7m5 7V9m5 11V4"/>,
  route: <><circle cx="6" cy="17" r="2"/><circle cx="18" cy="7" r="2"/><path d="M8 17h7a3 3 0 1 0 0-6H9a2 2 0 1 1 0-4h7"/></>,
  check: <path d="m5 12 4 4L19 6"/>,
  chest: <><path d="M4 10V7l2-3h12l2 3v3m-16 0h16v9H4zM4 10h16m-8 0v4"/><path d="M8 5v5m8-5v5"/></>,
  trophy: <path d="M8 4h8v9a4 4 0 0 1-8 0zm0 2H3v2a4 4 0 0 0 5 4m8-6h5v2a4 4 0 0 1-5 4m-4 5v4m-4 0h8"/>,
  clock: <><circle cx="12" cy="12" r="9"/><path d="M12 6v6l4 2"/></>,
};

export function Icon({ name, size = 22 }: { name: string; size?: number }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7"
    strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[name] ?? paths.spark}</svg>;
}
