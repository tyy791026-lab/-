import { useMemo, useRef, useState } from 'react';
import logo from '../assets/brand-logo-cutout.webp';

export default function HeroLogo() {
  const ref = useRef(null);
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const [hovered, setHovered] = useState(false);

  const transform = useMemo(() => {
    const scale = hovered ? 1.06 : 1;
    return `translate(-50%, -50%) perspective(1100px) rotateX(${tilt.x}deg) rotateY(${tilt.y}deg) scale(${scale})`;
  }, [hovered, tilt]);

  const handleMove = (event) => {
    const rect = ref.current?.getBoundingClientRect();
    if (!rect) return;
    const px = (event.clientX - rect.left) / rect.width - 0.5;
    const py = (event.clientY - rect.top) / rect.height - 0.5;
    setTilt({
      x: Math.max(-8, Math.min(8, py * -16)),
      y: Math.max(-8, Math.min(8, px * 16)),
    });
  };

  return (
    <>
      <div
        className="hero-logo-wrap pointer-events-none absolute left-1/2 top-[50%] z-0 grid aspect-[1.95/1] w-[min(88vw,920px)] -translate-x-1/2 -translate-y-1/2 place-items-center"
        style={{ transform }}
        aria-hidden="true"
      >
        <img src={logo} alt="" className="hero-logo-img h-full w-full object-contain" draggable="false" />
      </div>
      <div
        ref={ref}
        onMouseMove={handleMove}
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => {
          setHovered(false);
          setTilt({ x: 0, y: 0 });
        }}
        className="absolute inset-0 z-0"
        aria-hidden="true"
      />
    </>
  );
}
