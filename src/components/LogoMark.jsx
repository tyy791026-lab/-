export default function LogoMark({ className = '', showBars = true }) {
  const dots = [];
  const startX = 112;
  const startY = 24;
  const gap = 20;

  for (let row = 0; row < 5; row += 1) {
    for (let col = 0; col < 5; col += 1) {
      dots.push(
        <circle
          key={`${row}-${col}`}
          cx={startX + col * gap}
          cy={startY + row * gap}
          r={6.5}
          fill="currentColor"
          opacity={row === 4 && col > 2 ? 0.48 : 0.92}
        />,
      );
    }
  }

  return (
    <svg
      viewBox="0 0 275 128"
      className={className}
      role="img"
      aria-label="AI学科导航台 Logo"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path
        d="M28 13h70v32H58c-16 0-26 10-26 26v1c0 16 10 26 26 26h40v32H28C12 130 0 118 0 102V41C0 25 12 13 28 13Z"
        fill="currentColor"
      />
      <path d="M58 45h44v33H58c-8 0-13-5-13-12v-9c0-7 5-12 13-12Z" fill="currentColor" opacity="0.14" />
      {dots}
      {showBars ? (
        <>
          <rect x="214" y="35" width="60" height="13" rx="1" fill="currentColor" opacity="0.16" />
          <rect x="214" y="72" width="60" height="13" rx="1" fill="currentColor" opacity="0.16" />
        </>
      ) : null}
    </svg>
  );
}
