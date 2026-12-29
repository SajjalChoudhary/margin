/** Slow, paper-soft animated backdrop that sits behind every route. */
export default function AmbientBackground() {
  return (
    <div className="ambient-bg" aria-hidden="true">
      <div className="ambient-grain" />
      <div className="ambient-grid" />
      <span className="ambient-orb ambient-orb-one" />
      <span className="ambient-orb ambient-orb-two" />
      <span className="ambient-orb ambient-orb-three" />
      <span className="ambient-ring" />
    </div>
  )
}
