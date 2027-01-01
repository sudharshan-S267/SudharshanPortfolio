interface CurvedRiseProps {
  fill: string;
  underBg?: string;
}

export function CurvedRise({ fill, underBg = '#07080c' }: CurvedRiseProps) {
  return (
    <div
      className="pointer-events-none relative w-full overflow-hidden"
      style={{ height: '14vh', minHeight: '64px', backgroundColor: underBg }}
      aria-hidden="true"
    >
      <svg
        viewBox="0 0 1440 160"
        preserveAspectRatio="none"
        className="absolute bottom-0 left-0 h-full w-full"
      >
        <path d="M0,160 Q720,-40 1440,160 L1440,160 L0,160 Z" fill={fill} />
      </svg>
    </div>
  );
}
