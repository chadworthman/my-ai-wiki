export type Placement = { name: string; x: number; y: number; kind: string; note: string; icon: string; frontier: number };

// Gartner-style 2×2 of models: x = capability, y = value. Pure HTML/CSS.
export function Quadrant({ rows, asOf }: { rows: Placement[]; asOf: string }) {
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
          {rows.map((r) => (
            <div class={"qdot qk-" + r.kind + (r.x > 72 ? " qflip" : "") + (r.frontier === 1 ? " qfront" : "")} style={{ left: r.x + "%", bottom: r.y + "%" }} title={r.name + ": " + r.note} tabindex="0">
              {r.icon !== "" ? <img src={r.icon} alt="" width="22" height="22" /> : <span class="qpip"></span>}
              <span class="qname">{r.name}</span>
            </div>
          ))}
        </div>
        <div class="qaxis-x"><i>low</i><span>capability (independent leaderboards) →</span><i>high</i></div>
      </div>
      <p class="qlegend"><span class="qk-closed">● closed</span> <span class="qk-open">● open weights</span> · leaders: capable and practical · visionaries: most capable, pricier or limited · challengers: great value, a step behind · hover for best use</p>
    </section>
  );
}
