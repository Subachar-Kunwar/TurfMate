import { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import Logo from '../components/ui/Logo'

const LAST_UPDATED = 'October 7, 2026'

const SUMMARY = [
  'Give true information and keep your password safe.',
  'Confirm IN or OUT honestly. Late dropouts affect your reliability score.',
  'TurfMate calculates who owes what. It does not move money for you.',
  'Be respectful. Misuse can get your account suspended.',
]

const SECTIONS = [
  {
    id: 'use',
    nav: 'Using TurfMate',
    title: '1. Using TurfMate',
    intro:
      'By creating an account, you agree to these terms. TurfMate helps futsal groups organize games, confirm players, find substitutes and split expenses.',
    items: [
      'Provide accurate details and keep them up to date.',
      'Choose one role when you register: Organizer, Player or Substitute. Admins manage users and venues.',
      'You are responsible for your account and password. One person, one account.',
    ],
  },
  {
    id: 'games',
    nav: 'Games and confirmations',
    title: '2. Games and confirmations',
    items: [
      'Organizers set the date, time, venue, player limit and cost, and are responsible for keeping them accurate.',
      'Confirming IN is a commitment to attend and to pay your share. If you cannot play, switch to OUT as early as possible.',
      'Organizers may edit or cancel a game, and players will be notified. TurfMate does not book courts for you.',
    ],
  },
  {
    id: 'subs',
    nav: 'Substitutes',
    title: '3. Substitutes',
    items: [
      'When a player drops out, substitutes are notified in queue order and have a short window (for example, 5 minutes) to respond before the invitation moves on.',
      'Accepting a spot means you agree to play and pay your share.',
    ],
  },
  {
    id: 'money',
    nav: 'Expenses and payments',
    title: '4. Expenses and payments',
    items: [
      'Expenses such as court fees, water and snacks are recorded with who paid, then split among the players of that game.',
      'TurfMate suggests the fewest transfers needed to settle up. Check amounts and fix mistakes before settling.',
      {
        strong: 'TurfMate does not process, hold or transfer money.',
        rest: ' Payments are made directly between users, who then mark them as paid in the app.',
      },
      'Only mark a payment as settled if it has actually been made. Payment disputes are resolved between the people involved, with the Organizer’s help.',
    ],
  },
  {
    id: 'scores',
    nav: 'Reliability and playing time',
    title: '5. Reliability score and playing time',
    items: [
      'Your reliability score is calculated automatically from attendance, cancellations, punctuality and payment history. Organizers may use it to order substitute queues.',
      'Playing minutes are tracked to support fair rotation and are a guide only. If a record looks wrong, ask your Organizer to review it.',
    ],
  },
  {
    id: 'conduct',
    nav: 'Your conduct',
    title: '6. Your conduct',
    intro:
      'Do not give false information or fake confirmations and payments, harass other users, use someone else’s account, or misuse or try to break the platform. We may warn, suspend or remove accounts that break these rules, and Organizers may remove members from their groups.',
  },
  {
    id: 'data',
    nav: 'Data, liability and changes',
    title: '7. Your data, liability and changes',
    items: [
      'We collect only what the service needs, such as your name, email, role, game history, payment records and reliability score. Passwords are stored hashed, and we do not sell your data.',
      'Group members can see details needed for the game, such as your name, confirmation status, payment status and score. You can ask to correct or delete your data.',
      'TurfMate is provided "as is" and may not always be available. Futsal is a physical sport, so you play at your own risk. We are not responsible for injuries, unpaid balances, disputes between users or errors in information users enter.',
      'We may update these terms. The "last updated" date will change, and continued use means you accept the new version.',
    ],
  },
]

const css = `
.tm-terms{
  --pitch:#1b5e2b; --amber:#f5a623; --bg:#f6f8f5; --card:#ffffff;
  --text:#1d2a20; --muted:#5d6b61; --line:#dfe6df;
  background:var(--bg); color:var(--text); min-height:100vh;
  font-family:"Source Serif 4",Georgia,serif; font-size:17px; line-height:1.7;
}
@media (prefers-color-scheme: dark){
  .tm-terms{ --bg:#0e1710; --card:#15211a; --text:#e7eee8; --muted:#9bab9f; --line:#27382c; --pitch:#5fbf77; }
}
.tm-terms *{ box-sizing:border-box; }
.tm-terms .tm-head{ background:#123f1d; color:#fff; padding:3.5rem 1.25rem 3rem; position:relative; overflow:hidden; }
.tm-terms .tm-head::after{ content:""; position:absolute; right:-90px; top:-90px; width:300px; height:300px; border:2px solid rgba(255,255,255,.12); border-radius:50%; }
.tm-terms .tm-head::before{ content:""; position:absolute; right:59px; top:-90px; width:2px; height:300px; background:rgba(255,255,255,.12); }
.tm-terms .tm-wrap{ max-width:980px; margin:0 auto; position:relative; z-index:1; }
.tm-terms .tm-back{ display:inline-flex; align-items:center; gap:.55rem; margin-bottom:1.5rem; padding:.7rem 1.1rem; border:1px solid var(--amber); border-radius:999px; background:var(--amber); box-shadow:0 3px 10px rgba(0,0,0,.2); color:#173d20; font-family:Poppins,sans-serif; font-size:.95rem; font-weight:700; text-decoration:none; transition:background-color 140ms ease, transform 140ms ease; }
.tm-terms .tm-back svg{ width:18px; height:18px; flex:none; stroke:currentColor; stroke-width:2; stroke-linecap:round; stroke-linejoin:round; }
.tm-terms .tm-back:hover{ background:#ffc34a; transform:translateY(-1px); }
.tm-terms .tm-back:focus-visible{ outline:3px solid #fff; outline-offset:3px; }
.tm-terms .tm-brand{ display:inline-block; margin-bottom:.25rem; padding:.2rem .7rem; border-radius:10px; background:#fff; }
.tm-terms h1{ font-family:Poppins,sans-serif; font-weight:700; font-size:clamp(2rem,5vw,3rem); line-height:1.15; margin:1.5rem 0 .5rem; }
.tm-terms .tm-sub{ margin:0; color:#cfe3d3; max-width:52ch; }
.tm-terms .tm-updated{ margin-top:1rem; font-size:.9rem; color:#a9c7b0; }
.tm-terms .tm-main{ max-width:980px; margin:0 auto; padding:2rem 1.25rem 4rem; display:grid; grid-template-columns:220px 1fr; gap:2.5rem; }
.tm-terms nav{ position:sticky; top:1rem; align-self:start; font-family:Poppins,sans-serif; font-size:.85rem; }
.tm-terms nav p{ margin:0 0 .5rem; font-weight:600; color:var(--muted); }
.tm-terms nav a{ display:block; padding:.3rem 0 .3rem .8rem; color:var(--muted); text-decoration:none; border-left:2px solid var(--line); }
.tm-terms nav a:hover, .tm-terms nav a:focus-visible{ color:var(--pitch); border-left-color:var(--amber); outline:none; }
.tm-terms .tm-summary{ background:var(--card); border:1px solid var(--line); border-left:5px solid var(--amber); border-radius:6px; padding:1.1rem 1.3rem; margin-bottom:2rem; }
.tm-terms section{ margin-bottom:1.75rem; scroll-margin-top:1rem; }
.tm-terms h2{ font-family:Poppins,sans-serif; font-size:1.25rem; font-weight:600; color:var(--pitch); margin:0 0 .5rem; }
.tm-terms .tm-summary h2{ margin-top:0; }
.tm-terms p{ margin:.4rem 0; }
.tm-terms ul{ margin:.4rem 0; padding-left:1.3rem; }
.tm-terms li{ margin:.25rem 0; }
.tm-terms a{ color:var(--pitch); }
.tm-terms .tm-foot{ border-top:1px solid var(--line); padding:1.5rem 1.25rem; text-align:center; color:var(--muted); font-size:.9rem; }
@media (max-width:760px){
  .tm-terms .tm-main{ grid-template-columns:1fr; gap:1rem; }
  .tm-terms nav{ display:none; }
  .tm-terms{ font-size:16px; }
}
@media (prefers-reduced-motion:reduce){ .tm-terms{ scroll-behavior:auto; } }
html{ scroll-behavior:smooth; }
@media (prefers-reduced-motion:reduce){ html{ scroll-behavior:auto; } }
`

function renderItem(item, index) {
  if (typeof item === 'string') {
    return <li key={index}>{item}</li>
  }

  return (
    <li key={index}>
      <strong>{item.strong}</strong>
      {item.rest}
    </li>
  )
}

export default function TermsAndConditions() {
  const location = useLocation()
  // Remember where the visitor came from (kept even if they click in-page section links).
  const [cameFrom] = useState(() => location.state?.from)
  const backToSignUp = cameFrom === '/register'
  return (
    <div className="tm-terms">
      <style>{css}</style>
      <link
        href="https://fonts.googleapis.com/css2?family=Poppins:wght@500;600;700&family=Source+Serif+4:wght@400;600&display=swap"
        rel="stylesheet"
      />

      <header className="tm-head">
        <div className="tm-wrap">
          <Link className="tm-back" to={backToSignUp ? '/register' : '/'}>
            <svg aria-hidden="true" fill="none" viewBox="0 0 24 24">
              <path d="M19 12H5m0 0 6 6m-6-6 6-6" />
            </svg>
            {backToSignUp ? 'Back to sign up' : 'Back to home'}
          </Link>
          <div className="tm-brand">
            <Logo />
          </div>
          <h1>Terms &amp; Conditions</h1>
          <p className="tm-sub">
            The simple rules for organizing games, confirming spots and settling expenses on TurfMate.
          </p>
          <div className="tm-updated">Last updated: {LAST_UPDATED}</div>
        </div>
      </header>

      <div className="tm-main">
        <nav aria-label="Sections">
          <p>On this page</p>
          {SECTIONS.map((section) => (
            <a href={`#${section.id}`} key={section.id}>
              {section.nav}
            </a>
          ))}
        </nav>

        <article>
          <div className="tm-summary">
            <h2>The short version</h2>
            <ul>
              {SUMMARY.map((line) => (
                <li key={line}>{line}</li>
              ))}
            </ul>
          </div>

          {SECTIONS.map((section) => (
            <section id={section.id} key={section.id}>
              <h2>{section.title}</h2>
              {section.intro && <p>{section.intro}</p>}
              {section.items && <ul>{section.items.map(renderItem)}</ul>}
            </section>
          ))}
        </article>
      </div>

      <footer className="tm-foot">&copy; 2026 TurfMate. Play. Split. Settle.</footer>
    </div>
  )
}
