/**
 * AmbientOverlay — 氛围叠加层
 *
 * 暗角 + 微噪点，增强非网页的"空间"质感。
 */
export function AmbientOverlay() {
  return (
    <div className="fixed inset-0 pointer-events-none" aria-hidden>
      {/* Vignette */}
      <div
        className="absolute inset-0"
        style={{
          boxShadow: "inset 0 0 200px 60px rgba(0,0,0,0.6)",
        }}
      />

      {/* Micro grain via SVG noise */}
      <svg
        className="absolute inset-0 w-full h-full"
        style={{ opacity: 0.025, mixBlendMode: "overlay" }}
      >
        <filter id="noise">
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.8"
            numOctaves="3"
            stitchTiles="stitch"
          />
          <feColorMatrix type="saturate" values="0" />
        </filter>
        <rect width="100%" height="100%" filter="url(#noise)" />
      </svg>
    </div>
  );
}
