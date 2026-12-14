// 앱 전용 일러스트 (파랑·분홍·흰색). 나중에 ChatGPT 그림으로 바꾸려면 IMG에 파일 경로를 넣으면 됨
const B = "#3D6BFF", BL = "#DCE6FF", BD = "#1F3F9E", P = "#FF6FA3", PL = "#FFE1EC", Y = "#FFD166", W = "#fff";
const IMG = {}; // 예: { calc: "/illust/calc.webp" }

const blob = (c = BL) => <path d="M18 62C8 40 26 14 54 12c30-2 52 14 54 38 2 26-22 44-50 44C36 94 24 80 18 62z" fill={c} />;
const spark = (x, y, c = P, s = 1) => <path transform={`translate(${x} ${y}) scale(${s})`} d="M0-6L1.6-1.6 6 0 1.6 1.6 0 6-1.6 1.6-6 0-1.6-1.6z" fill={c} />;
const coin = (x, y, r = 8) => (<g><circle cx={x} cy={y} r={r} fill={Y} /><circle cx={x} cy={y} r={r - 3} fill="none" stroke="#E0A800" strokeWidth="1.5" /></g>);

const ART = {
  calc: (<>{blob()}<rect x="34" y="20" width="44" height="60" rx="10" fill={B} /><rect x="40" y="27" width="32" height="13" rx="4" fill={W} />
    <rect x="56" y="31" width="12" height="5" rx="2" fill={P} />{[0, 1, 2].map((r) => [0, 1, 2].map((c) => <rect key={`${r}${c}`} x={41 + c * 11} y={45 + r * 10} width="8" height="7" rx="2.5" fill={r === 2 && c === 2 ? P : W} opacity={r === 2 && c === 2 ? 1 : .9} />))}
    {coin(88, 68)}{coin(94, 58, 6)}{spark(26, 30)}{spark(90, 26, B, .8)}</>),
  folder: (<>{blob()}<path d="M26 34h22l6 7h38v38a6 6 0 0 1-6 6H32a6 6 0 0 1-6-6z" fill={B} /><rect x="30" y="30" width="56" height="10" rx="3" fill={W} opacity=".6" />
    <path d="M26 46h66v33a6 6 0 0 1-6 6H32a6 6 0 0 1-6-6z" fill="#5A82FF" /><circle cx="59" cy="64" r="13" fill={BD} /><path d="M59 57v13M53 65l6 6 6-6" stroke={W} strokeWidth="3" fill="none" strokeLinecap="round" strokeLinejoin="round" />{spark(96, 30)}{spark(20, 70, B, .8)}</>),
  umbrella: (<>{blob()}<path d="M24 50a35 35 0 0 1 70 0z" fill={B} /><path d="M24 50q8.75-7 17.5 0q8.75-7 17.5 0q8.75-7 17.5 0q8.75-7 17.5 0" fill="#6E8FFF" />
    <path d="M59 50v28a6 6 0 0 1-12 0" stroke={BD} strokeWidth="3" fill="none" strokeLinecap="round" />{coin(76, 80)}{coin(88, 80)}{coin(82, 71)}{spark(100, 22, B)}{spark(18, 30, P, .8)}</>),
  chat: (<>{blob()}<rect x="18" y="22" width="56" height="36" rx="14" fill={B} /><path d="M30 56l-4 12 14-10z" fill={B} />
    {[34, 46, 58].map((x) => <circle key={x} cx={x} cy="40" r="3.5" fill={W} />)}<rect x="52" y="48" width="50" height="32" rx="13" fill="#7EA0FF" /><path d="M90 78l4 10-12-8z" fill="#7EA0FF" />
    <path d="M66 64l6 6 12-12" stroke={W} strokeWidth="3.5" fill="none" strokeLinecap="round" strokeLinejoin="round" />{spark(104, 30, B, .8)}</>),
  calendar: (<>{blob()}<rect x="28" y="24" width="62" height="58" rx="10" fill={W} stroke={B} strokeWidth="3" /><path d="M28 34a10 10 0 0 1 10-10h42a10 10 0 0 1 10 10v8H28z" fill={B} />
    <rect x="40" y="18" width="5" height="12" rx="2.5" fill={BD} /><rect x="73" y="18" width="5" height="12" rx="2.5" fill={BD} />
    {[0, 1, 2].map((r) => [0, 1, 2, 3].map((c) => <rect key={`${r}${c}`} x={36 + c * 12} y={49 + r * 10} width="8" height="6" rx="2" fill={r === 1 && c === 2 ? P : BL} />))}{spark(98, 74)}{spark(20, 40, P, .7)}</>),
  play: (<>{blob()}<rect x="40" y="14" width="40" height="72" rx="9" fill={BD} /><rect x="44" y="20" width="32" height="58" rx="5" fill={W} />
    <circle cx="60" cy="49" r="13" fill={B} /><path d="M56 42v14l12-7z" fill={W} />{spark(28, 30, B)}{spark(92, 64)}{spark(96, 26, B, .7)}</>),
  book: (<>{blob()}<path d="M60 32c-10-7-24-8-36-5v48c12-3 26-2 36 5z" fill={W} stroke={B} strokeWidth="3" strokeLinejoin="round" />
    <path d="M60 32c10-7 24-8 36-5v48c-12-3-26-2-36 5z" fill={BL} stroke={B} strokeWidth="3" strokeLinejoin="round" />
    {[42, 50, 58].map((y) => <path key={y} d={`M32 ${y}h20`} stroke={BL} strokeWidth="3" strokeLinecap="round" />)}{[42, 50].map((y) => <path key={y} d={`M68 ${y}h20`} stroke="#B9CBFF" strokeWidth="3" strokeLinecap="round" />)}{spark(100, 22, B)}</>),
  link: (<>{blob()}<circle cx="56" cy="52" r="28" fill={B} /><path d="M28 52h56M56 24c-10 10-10 46 0 56M56 24c10 10 10 46 0 56" stroke={W} strokeWidth="2.5" fill="none" opacity=".8" />
    <circle cx="88" cy="26" r="12" fill={BD} /><path d="M83 31l10-10M86 21h7v7" stroke={W} strokeWidth="2.6" fill="none" strokeLinecap="round" strokeLinejoin="round" />{spark(22, 80)}</>),
  hero: (<>{blob()}<rect x="30" y="16" width="46" height="78" rx="10" fill={BD} /><rect x="34" y="22" width="38" height="64" rx="6" fill={W} />
    {[[40, 62, 14], [49, 54, 22], [58, 46, 30]].map(([x, y, h]) => <rect key={x} x={x} y={y} width="7" height={h} rx="3" fill={x === 58 ? BD : B} />)}<rect x="39" y="28" width="22" height="5" rx="2.5" fill={BL} />
    <path d="M84 40a14 14 0 1 1 0 .1" fill={B} /><path d="M80 40h8M84 36v8" stroke={W} strokeWidth="2.6" strokeLinecap="round" />{coin(96, 76, 9)}{coin(86, 86, 7)}{spark(20, 30, B)}{spark(104, 18)}</>),
};
export default function Illust({ name, size = 88, className = "" }) {
  if (IMG[name]) return <img src={IMG[name]} alt="" width={size} height={size} className={`ill ${className}`} />;
  return <svg viewBox="0 0 120 100" width={size} height={size * 100 / 120} style={{ width: size, height: size * 100 / 120 }} className={`ill ${className}`} aria-hidden="true">{ART[name] || ART.calc}</svg>;
}
