export type Placement = { name: string; x: number; y: number; kind: string; note: string; icon: string; frontier: number };

type Box = { x1: number; x2: number; y1: number; y2: number };
type Laid = { p: Placement; dx: number; dy: number; lx: number; ly: number; yc: number; right: boolean; ax: number; shown: boolean };

// Plot is laid out in percent. Label sizes are estimated for a ~1200×480 px plot (12px text, about 7px a character).
const LH = 4.8; // label height, % of plot height
const DOTX = 0.9;
const DOTY = 2.6;

function hits(a: Box, b: Box): boolean {
  return a.x1 < b.x2 && a.x2 > b.x1 && a.y1 < b.y2 && a.y2 > b.y1;
}

// Two-pass layout. Pass 1 places every dot so no two overlap (smallest nudge to the
// nearest free spot). Pass 2 places every label so it avoids ALL dots and labels,
// trying the closest positions first; a leader line joins each label to its dot.
function layout(rows: Placement[]): Laid[] {
  const order = rows.slice().sort((a, b) => b.frontier - a.frontier || b.x - a.x);
  const DW = 1.2; // dot half-width (% of plot width)
  const DH = 3.0; // dot half-height (% of plot height)
  const dotPos: { dx: number; dy: number }[] = [];
  const dotBoxes: Box[] = [];
  const nudges: { x: number; y: number }[] = [
    { x: 0, y: 0 }, { x: 0, y: -6.2 }, { x: 0, y: 6.2 }, { x: 2.6, y: 0 }, { x: -2.6, y: 0 },
    { x: 2.6, y: -6.2 }, { x: -2.6, y: -6.2 }, { x: 2.6, y: 6.2 }, { x: -2.6, y: 6.2 }, { x: 0, y: -12.4 }, { x: 0, y: 12.4 },
  ];
  for (const p of order) {
    let dx = p.x;
    let dy = p.y;
    for (const n of nudges) {
      const cx = p.x + n.x;
      const cy = p.y + n.y;
      const box: Box = { x1: cx - DW, x2: cx + DW, y1: cy - DH, y2: cy + DH };
      if (cx < 1 || cx > 99 || cy < 2 || cy > 98) continue;
      if (dotBoxes.some((b) => hits(b, box))) continue;
      dx = cx;
      dy = cy;
      break;
    }
    dotPos.push({ dx: dx, dy: dy });
    dotBoxes.push({ x1: dx - DW, x2: dx + DW, y1: dy - DH, y2: dy + DH });
  }
  const labels: Box[] = [];
  const out: Laid[] = [];
  const offsets = [0, 5.5, -5.5, 11, -11, 16.5, -16.5, 22, -22];
  let k = 0;
  for (const p of order) {
    const pos = dotPos[k];
    k = k + 1;
    const dx = pos ? pos.dx : p.x;
    const dy = pos ? pos.dy : p.y;
    const w = (p.name.length * 7 + 14) / 12;
    const prefRight = dx + 1.6 + w < 99.5;
    let best: Box = { x1: dx + 1.6, x2: dx + 1.6 + w, y1: dy - LH / 2, y2: dy + LH / 2 };
    let bestYc = dy;
    let bestRight = prefRight;
    let found = false;
    for (const oy of offsets) {
      if (found) break;
      for (let s = 0; s < 2; s++) {
        const right = s === 0 ? prefRight : !prefRight;
        const x1 = right ? dx + 1.6 : dx - 1.6 - w;
        const yc = dy + oy;
        const box: Box = { x1: x1, x2: x1 + w, y1: yc - LH / 2, y2: yc + LH / 2 };
        if (box.x1 < 0.3 || box.x2 > 99.7 || box.y1 < 0.5 || box.y2 > 99.5) continue;
        if (labels.some((b) => hits(b, box)) || dotBoxes.some((b) => hits(b, box))) continue;
        best = box;
        bestYc = yc;
        bestRight = right;
        found = true;
        break;
      }
    }
    // no clear spot: leave the label off rather than draw it over another (the dot still names itself on hover or tap)
    if (found) labels.push(best);
    out.push({ p: p, dx: dx, dy: dy, lx: bestRight ? best.x1 : best.x2, ly: best.y1, yc: bestYc, right: bestRight, ax: bestRight ? best.x1 : best.x2, shown: found });
  }
  return out;
}

// Gartner-style 2×2 of models: x = capability, y = value. Pure HTML/CSS.
export function Quadrant({ rows, asOf }: { rows: Placement[]; asOf: string }) {
  const laid = layout(rows);
  return (
    <section class="box quad">
      <form class="qform">
      <input type="checkbox" id="qf-closed" class="qf" />
      <input type="checkbox" id="qf-open" class="qf" />
      <input type="checkbox" id="qf-front" class="qf" />
      <h2>models, magic-quadrant style · opinionated · as of {asOf}</h2>
      <div class="qwrap">
        <div class="qaxis-y"><i>low</i><span>value: price-performance, speed, access →</span><i>high</i></div>
        <div class="qplot">
          <div class="qq q-ch"><span>challengers</span></div>
          <div class="qq q-le"><span>leaders</span></div>
          <div class="qq q-ni"><span>niche</span><small>empty for now: weaker, pricier models get retired</small></div>
          <div class="qq q-vi"><span>visionaries</span></div>
          <svg class="qlines" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
            {laid.filter((l) => l.shown).map((l) => (
              <line class={"qk-" + l.p.kind + (l.p.frontier === 1 ? "" : " qnf")} x1={l.dx} y1={100 - l.dy} x2={l.ax} y2={100 - l.yc} />
            ))}
          </svg>
          {laid.map((l) => (
            <div class={"qdot2 qk-" + l.p.kind + (l.p.frontier === 1 ? " qfront" : " qnf")} style={{ left: l.dx + "%", bottom: l.dy + "%" }} title={l.p.name + ": " + l.p.note} data-name={l.p.name} tabindex="0">
              {l.p.icon !== "" ? <img src={l.p.icon} alt="" width="20" height="20" /> : <span class="qpip"></span>}
            </div>
          ))}
          {laid.filter((l) => l.shown).map((l) => (
            <span class={"qlbl qk-" + l.p.kind + (l.p.frontier === 1 ? "" : " qnf")} style={{ left: l.right ? l.lx + "%" : "auto", right: l.right ? "auto" : 100 - l.lx + "%", bottom: l.ly + "%" }} title={l.p.note}>{l.p.name}</span>
          ))}
        </div>
        <div class="qaxis-x"><i>low</i><span>capability (independent leaderboards) →</span><i>high</i></div>
      </div>
      <p class="qlegend"><label for="qf-closed" class="qfl qk-closed" title="show only closed models">● closed only</label> <label for="qf-open" class="qfl qk-open" title="show only open-weights models">● open weights only</label> <label for="qf-front" class="qfl qfl-front" title="show only frontier models">◎ frontier only</label> <button type="reset" class="qreset">reset</button> · ringed = frontier · leaders: capable and practical · visionaries: most capable, pricier or limited · challengers: great value, a step behind · hover for best use</p>
      <p class="qhowp"><button type="button" class="qhowbtn" popovertarget="qhowpop">ⓘ how it's scored</button></p>
      <div id="qhowpop" class="qpop" popover="auto">
        <button type="button" class="qpopx" popovertarget="qhowpop" popovertargetaction="hide" aria-label="Close">×</button>
        <h3>How the quadrant is scored</h3>
          <p><b>Across (capability, 0–100):</b> how capable a model is relative to the other current models, judged from independent leaderboards (Artificial Analysis, LMArena, SWE-bench, ARC) rather than vendor claims.</p>
          <p><b>Up (value, 0–100):</b> price-performance, speed and access. Cheap, fast and open-weights models score higher; expensive, slow, waitlisted or region-limited ones lower.</p>
          <p><b>Quadrants</b> split at 50: leaders are capable and practical, visionaries are the most capable but pricier or limited, challengers are great value a step behind, niche is neither.</p>
          <p><b>Updates:</b> re-checked daily. New models are placed on release; existing ones move at most 10 points a day unless something big happens. Positions are opinionated (Claude's judgement from the evidence), not a measured benchmark. Dots that would collide are nudged a few points apart.</p>
        </div>
      </form>
    </section>
  );
}
