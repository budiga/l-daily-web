const paths = {
  book: "M12 6C9 4 6 4 2 4.5v14c4-.5 7-.5 10 1.5 3-2 6-2 10-1.5v-14C18 4 15 4 12 6Zm0 0v14",
  plus: "M5 12h14M12 5v14",
  feather: "M3 21 16 8m-9 9v-6l7-7a4.3 4.3 0 0 1 6 6l-2 2h-4l2 2-3 3H7Z",
  download: "M12 3v12m-5-5 5 5 5-5M4 15v4a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-4",
  upload: "M12 15V3m-5 5 5-5 5 5M4 15v4a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-4",
  install:
    "M12 3H4a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-2M8 21h8m-4-4v4M18 2v10m-4-4 4 4 4-4",
  lock: "M7 10V7a5 5 0 0 1 10 0v3M6 10h12a2 2 0 0 1 2 2v7a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2Zm6 4v3",
  down: "m6 9 6 6 6-6",
  back: "M20 12H4m7-7-7 7 7 7",
  trash: "M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15m-9 4v7m4-7v7",
};

export function Icon({
  name,
  size = 18,
}: {
  name: keyof typeof paths;
  size?: number;
}) {
  return (
    <svg
      aria-hidden="true"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={paths[name]} />
    </svg>
  );
}
