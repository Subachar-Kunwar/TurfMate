// Top-down drawing of a futsal court. Shown on a venue card when the venue
// has no photo yet. It is decoration only, so it is hidden from screen readers.
function CourtPlaceholder() {
  return (
    <svg aria-hidden="true" className="court-placeholder" preserveAspectRatio="xMidYMid slice" viewBox="0 0 320 180">
      {/* The turf. */}
      <rect fill="#1d5b2c" height="180" width="320" />
      {/* Alternating stripes, like mown grass. */}
      <rect fill="#226633" height="180" width="40" x="40" />
      <rect fill="#226633" height="180" width="40" x="120" />
      <rect fill="#226633" height="180" width="40" x="200" />
      <rect fill="#226633" height="180" width="40" x="280" />
      {/* Court lines: boundary, halfway line, centre circle and the two boxes. */}
      <g fill="none" stroke="#ffffff" strokeOpacity="0.85" strokeWidth="2">
        <rect height="140" width="280" x="20" y="20" />
        <line x1="160" x2="160" y1="20" y2="160" />
        <circle cx="160" cy="90" r="24" />
        <path d="M20 55h34a35 35 0 0 1 0 70H20" />
        <path d="M300 55h-34a35 35 0 0 0 0 70h34" />
      </g>
      <circle cx="160" cy="90" fill="#ffffff" fillOpacity="0.85" r="3" />
    </svg>
  )
}

export default CourtPlaceholder
