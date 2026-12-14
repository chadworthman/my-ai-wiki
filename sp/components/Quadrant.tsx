export type Placement = { name: string; x: number; y: number; kind: string; note: string; icon: string; frontier: number };

type Box = { x1: number; x2: number; y1: number; y2: number };
type Laid = { p: Placement; dx: number; dy: number; lx: number; ly: number; yc: number; right: boolean; ax: number };

// Plot is laid out in percent. Label sizes are estimated for a ~1400×480 px plot.
const LH = 4.8; // label height, % of plot height
const DOTX = 0.9;
const DOTY = 2.6;

function hits(a: Box, b: Box): boolean {
  return a.x1 < b.x2 && a.x2 > b.x1 && a.y1 < b.y2 && a.y2 > b.y1;
}

// Greedy label placement: important models first; each label tries beside its dot,
// then the other side, then nudged up/down, and takes the first spot with no collision.
function layout(rows: Placement[]): Laid[] {
  const order = rows.slice().sort((a, b) => b.frontier - a.frontier || b.x - a.x);
  const dots: Box[] = [];
  const labels: Box[] = [];
  const out: Laid[] = [];
  for (const p of order) {
    let dx = p.x;
    let dy = p.y;
    for (let t = 0; t < 6; t++) {
      const clash = dots.some((d) => Math.abs((d.x1 + d.x2) / 2 - dx) < 1.8 && Math.abs((d.y1 + d.y2) / 2 - dy) < 4.4);
      if (!clash) break;
      dy = dy > 8 ? dy - 4.4 : dy + 4.4;
    }
    const dot: Box = { x1: dx - DOTX, x2: dx + DOTX, y1: dy - DOTY, y2: dy + DOTY };
    const w = (p.name.length * 6.6 + 16) / 14;
    const prefRight = dx + 1.4 + w < 99.5;
    const offsets = [0, 5, -5, 10, -10, 15, -15, 20, -20];
    let best: Box = { x1: dx + 1.4, x2: dx + 1.4 + w, y1: dy - LH / 2, y2: dy + LH / 2 };
    let bestYc = dy;
    let bestRight = prefRight;
    let found = false;
    for (const oy of offsets) {
      if (found) break;
      for (let s = 0; s < 2; s++) {
        const right = s === 0 ? prefRight : !prefRight;
        const x1 = right ? dx + 1.4 : dx - 1.4 - w;
        const yc = dy + oy;
        const box: Box = { x1: x1, x2: x1 + w, y1: yc - LH / 2, y2: yc + LH / 2 };
        if (box.x1 < 0.3 || box.x2 > 99.7 || box.y1 < 0.5 || box.y2 > 99.5) continue;
        if (labels.some((b) => hits(b, box)) || dots.some((b) => hits(b, box))) continue;
        best = box;
        bestYc = yc;
        bestRight = right;
        found = true;
        break;
      }
    }
    dots.push(dot);
    labels.push(best);
    // anchor = the label edge nearest its dot; left labels are positioned by their right edge
    out.push({ p: p, dx: dx, dy: dy, lx: bestRight ? best.x1 : best.x2, ly: best.y1, yc: bestYc, right: bestRight, ax: bestRight ? best.x1 : best.x2 });
  }
  return out;
}

// Gartner-style 2×2 of models: x = capability, y = value. Pure HTML/CSS.
export function Quadrant({ rows, asOf }: { rows: Placement[]; asOf: string }) {
  const laid = layout(rows);
  return (
    <section class="box quad">
      <h2>models, magic-quadrant style · opinionated · as of {asOf}</h2>
      <div class="qwrap">
        <div class="qaxis-y"><i>low</i><span>value: price-performance, speed, access →</span><i>high</i></div>
        <div class="qplot">
          <div class="qq q-ch"><span>challengers</span></div>
          <div class="qq q-le"><span>leaders</span></div>
          <div class="qq q-ni"><span>niche</span></div>
          <div class="qq q-vi"><span>visionaries</span></div>
          <svg class="qlines" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
            {laid.map((l) => (
              <line x1={l.dx} y1={100 - l.dy} x2={l.ax} y2={100 - l.yc} />
            ))}
          </svg>
          {laid.map((l) => (
            <div class={"qdot2 qk-" + l.p.kind + (l.p.frontier === 1 ? " qfront" : "")} style={{ left: l.dx + "%", bottom: l.dy + "%" }} title={l.p.name + ": " + l.p.note} tabindex="0">
              {l.p.icon !== "" ? <img src={l.p.icon} alt="" width="20" height="20" /> : <span class="qpip"></span>}
            </div>
          ))}
          {laid.map((l) => (
            <span class={"qlbl qk-" + l.p.kind} style={{ left: l.right ? l.lx + "%" : "auto", right: l.right ? "auto" : 100 - l.lx + "%", bottom: l.ly + "%" }} title={l.p.note}>{l.p.name}</span>
          ))}
        </div>
        <div class="qaxis-x"><i>low</i><span>capability (independent leaderboards) →</span><i>high</i></div>
      </div>
      <p class="qlegend"><span class="qk-closed">● closed</span> <span class="qk-open">● open weights</span> · ringed = frontier · leaders: capable and practical · visionaries: most capable, pricier or limited · challengers: great value, a step behind · hover for best use</p>
    </section>
  );
}
