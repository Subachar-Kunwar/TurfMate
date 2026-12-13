import { useState } from 'react'

const confirmedPlayers = ['RT', 'ST', 'BK', 'HD', 'AN', 'DP', 'KR', 'NB', 'PR', 'SN']
const TOTAL_SLOTS = 12

function PitchCard() {
  const [isIn, setIsIn] = useState(false)

  const confirmed = confirmedPlayers.length + (isIn ? 1 : 0)
  const slots = Array.from({ length: TOTAL_SLOTS }, (_, index) => {
    if (index < confirmedPlayers.length) return confirmedPlayers[index]
    if (index === confirmedPlayers.length && isIn) return 'YOU'
    return null
  })

  return (
    <div className="lp-card-wrap">
      <div className="lp-card">
        <p className="lp-card-label">Next match</p>
        <h3>Saturday &middot; 7:00 AM</h3>
        <p className="lp-card-venue">KickOff Futsal, Baluwatar</p>

        <div className="lp-dots" aria-label={`${confirmed} of ${TOTAL_SLOTS} confirmed`}>
          {slots.map((slot, index) => (
            <span
              className={`lp-dot${slot ? ' lp-dot-in' : ''}${slot === 'YOU' ? ' lp-dot-you' : ''}`}
              key={index}
              style={{ '--i': index }}
            >
              {slot}
            </span>
          ))}
        </div>

        <div className="lp-progress">
          <span style={{ width: `${(confirmed / TOTAL_SLOTS) * 100}%` }} />
        </div>
        <div className="lp-card-foot">
          <p>
            <strong>{confirmed}</strong> of {TOTAL_SLOTS} confirmed
          </p>
          <p className="lp-price">Rs. 150 each</p>
        </div>

        <button
          className={`lp-tap${isIn ? ' lp-tap-out' : ''}`}
          onClick={() => setIsIn((value) => !value)}
          type="button"
        >
          {isIn ? "You're IN \u2713  (tap to drop out)" : 'Tap to confirm IN'}
        </button>
      </div>

      <div className="lp-chip lp-chip-top">
        <span className="lp-chip-dot" /> Bikash dropped out &middot; Hari notified
      </div>
      <div className="lp-chip lp-chip-bottom">
        <span className="lp-chip-dot lp-chip-green" /> Rs. 1,800 split fairly
      </div>
    </div>
  )
}

export default PitchCard
