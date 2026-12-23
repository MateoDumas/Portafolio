import { PIPS } from '../lib/domino'

// Flat domino drawing. `a` and `b` are pip counts; `half` draws a single square.
function Domino({ a, b, vertical = false, half = false, className = '' }) {
  const box = half ? '0 0 100 100' : vertical ? '0 0 100 200' : '0 0 200 100'
  const [w, h] = box.split(' ').slice(2).map(Number)
  const dots = (count, cx, cy) =>
    PIPS[count].map(([x, y], i) => <circle key={`${cx}-${cy}-${i}`} cx={cx + x * 25} cy={cy + y * 25} r="9.5" />)
  return (
    <svg className={`domino ${className}`} viewBox={box} aria-hidden="true" focusable="false">
      <rect className="domino-body" x="1" y="1" width={w - 2} height={h - 2} rx="13" />
      {!half && (
        <path className="domino-line" d={vertical ? 'M14 100H86' : 'M100 14V86'} />
      )}
      <g className="domino-pips">
        {dots(a, 50, 50)}
        {!half && (vertical ? dots(b, 50, 150) : dots(b, 150, 50))}
      </g>
    </svg>
  )
}

export default Domino
