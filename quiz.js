/* ==========================================================================
   Chapter 8 Exam Simulator: Curated Test Questions + Infinite Numerical Drill
   ========================================================================== */

(function () {
  "use strict";

  const QUESTIONS = [
    {
      topic: "Sec 8.1 — VCS Basis",
      q: "To form a LEFT-HANDED view plane coordinate system [Ip, Jq, N] from the unit normal N and up-projection unit vector Jq, which formula computes Ip?",
      opts: [
        "Ip = (N × Jq) / |N × Jq|",
        "Ip = (Jq × N) / |Jq × N|",
        "Ip = U − (N · U)N",
        "Ip = (N · Jq) N",
      ],
      ans: 0,
      why: "By convention in Chapter 8, Ip = (N × Jq) / |N × Jq| produces a LEFT-handed triad [Ip, Jq, N]. Quick check using Example 1: with N = −K and Jq = J, (−K) × J = +I = Ip!",
    },
    {
      topic: "Sec 8.1 — Intuition",
      q: "Why is a LEFT-HANDED viewing coordinate system traditionally chosen for the view plane?",
      opts: [
        "Because right-handed systems cannot represent 3D rotations.",
        "So that with p right and q up on the display screen, +N points AWAY from the observer (increasing depth).",
        "Because cross products only work in left-handed systems.",
        "So that parallel and perspective projections share the same projection matrix.",
      ],
      ans: 1,
      why: "If p points right and q points up on your monitor face, a left-handed third axis N points INTO the screen (away from your eyes), so larger z means farther away!",
    },
    {
      topic: "Sec 8.1 — Up Vector",
      q: "Given view plane unit normal N and arbitrary reference up vector U, how is the vector Uq (projection of U onto the view plane) calculated?",
      opts: [
        "Uq = U + (N · U)N",
        "Uq = U − (N · U)N",
        "Uq = N − (N · U)U",
        "Uq = N × U",
      ],
      ans: 1,
      why: "(N · U)N is the component of U perpendicular to the view plane. Subtracting it leaves Uq lying flat inside the view plane; then Jq = Uq / |Uq|.",
    },
    {
      topic: "Prob 8.1 — Coords",
      q: "A view plane has R₀(1, 2, 0), Ip = (1, 0, 0), and Jq = (0, 0, 1). What are the world coordinates of the view-plane point P(3, 4)v?",
      opts: [
        "(4, 6, 0)",
        "(4, 2, 4)",
        "(3, 2, 4)",
        "(1, 5, 4)",
      ],
      ans: 1,
      why: "Using W = R₀ + p·Ip + q·Jq = (1,2,0) + 3(1,0,0) + 4(0,0,1) = (1+3, 2+0, 0+4) = (4, 2, 4).",
    },
    {
      topic: "Prob 8.3 — Matrix Order",
      q: "Which matrix product correctly represents Twv (transforming right-handed World Coordinates to left-handed View Plane Coordinates)?",
      opts: [
        "Twv = <span class='m'><i>T</i><sub>−<i>R</i><sub>0</sub></sub></span> · <span class='m'><i>A</i><sub><b>N</b>,−<b>K</b></sub></span> · <span class='m'><i>R</i><sub><i>θ</i>,<b>K</b></sub></span> · <span class='m'><i>T</i><sub>RL</sub></span>",
        "Twv = <span class='m'><i>T</i><sub>RL</sub></span> · <span class='m'><i>R</i><sub><i>θ</i>,<b>K</b></sub></span> · <span class='m'><i>A</i><sub><b>N</b>,−<b>K</b></sub></span> · <span class='m'><i>T</i><sub>−<i>R</i><sub>0</sub></sub></span>",
        "Twv = <span class='m'><i>R</i><sub><i>θ</i>,<b>K</b></sub></span> · <span class='m'><i>T</i><sub>RL</sub></span> · <span class='m'><i>A</i><sub><b>N</b>,−<b>K</b></sub></span> · <span class='m'><i>T</i><sub>−<i>R</i><sub>0</sub></sub></span>",
        "Twv = <span class='m'><i>T</i><sub>RL</sub></span> · <span class='m'><i>A</i><sub><b>N</b>,−<b>K</b></sub></span> · <span class='m'><i>R</i><sub><i>θ</i>,<b>K</b></sub></span> · <span class='m'><i>T</i><sub>−<i>C</i></sub></span>",
      ],
      ans: 1,
      why: "Matrices apply RIGHT-TO-LEFT on column vectors: 1st translate R₀ to origin (<span class='m'><i>T</i><sub>−<i>R</i><sub>0</sub></sub></span>), 2nd align N to −K (<span class='m'><i>A</i><sub><b>N</b>,−<b>K</b></sub></span>), 3rd rotate <span class='m'><b>I</b>′<sub><i>p</i></sub></span> to +I (<span class='m'><i>R</i><sub><i>θ</i>,<b>K</b></sub></span>), 4th flip right-handed to left-handed (<span class='m'><i>T</i><sub>RL</sub></span>).",
    },
    {
      topic: "Sec 8.2 — Finite View Volume",
      q: "Why do we bound a perspective view volume with BOTH front (near) and back (far) clipping planes?",
      opts: [
        "Only to make the math easier; there is no visual reason.",
        "Distant objects project to indistinguishable spots, objects too close to COP appear disjointed/distorted, and it limits the number of points to project.",
        "Because perspective view volumes are parallel prisms.",
        "To eliminate the need for a view plane window.",
      ],
      ans: 1,
      why: "Section 8.2 explicitly lists three reasons: limiting points to project, avoiding indistinguishable far spots, and avoiding disjointed structures very near (or anomalies behind) the COP.",
    },
    {
      topic: "Probs 8.5 vs 8.6 — Key Trap",
      q: "What is the FIRST translation step difference between Parallel Normalization (<span class='m'><i>N</i><sub>par</sub></span>) and Perspective Normalization (<span class='m'><i>N</i><sub>per</sub></span>)?",
      opts: [
        "<span class='m'><i>N</i><sub>par</sub></span> translates R₀ to the origin (<span class='m'><i>T</i><sub>−<i>R</i><sub>0</sub></sub></span>), while <span class='m'><i>N</i><sub>per</sub></span> translates the Center of Projection C to the origin (<span class='m'><i>T</i><sub>−<i>C</i></sub></span>).",
        "<span class='m'><i>N</i><sub>par</sub></span> translates C to the origin, while <span class='m'><i>N</i><sub>per</sub></span> translates R₀ to the origin.",
        "Both translate R₀ to the origin.",
        "Neither requires a translation step.",
      ],
      ans: 0,
      why: "Classic exam trap! Parallel projection has no COP, so <span class='m'><i>N</i><sub>par</sub></span> starts with <span class='m'><i>T</i><sub>−<i>R</i><sub>0</sub></sub></span>. Perspective needs the pyramid's apex (COP C) at the origin (0,0,0), so <span class='m'><i>N</i><sub>per</sub></span> starts with <span class='m'><i>T</i><sub>−<i>C</i></sub></span>!",
    },
    {
      topic: "Prob 8.5 — Canonical Parallel",
      q: "What are the 6 bounding planes of the canonical PARALLEL view volume after applying <span class='m'><i>N</i><sub>par</sub></span>?",
      opts: [
        "x = ±1, y = ±1, z = ±1",
        "x = 0, x = 1, y = 0, y = 1, z = 0, z = 1 (the unit cube)",
        "x = ±z, y = ±z, z = zf, z = 1",
        "x = <span class='m'><i>p</i><sub>min</sub></span>, x = <span class='m'><i>p</i><sub>max</sub></span>, y = <span class='m'><i>q</i><sub>min</sub></span>, y = <span class='m'><i>q</i><sub>max</sub></span>, z = f, z = b",
      ],
      ans: 1,
      why: "In Schaum's Chapter 8, the canonical parallel view volume is the unit cube [0,1]³ bounded by x=0, x=1, y=0, y=1, z=0, z=1.",
    },
    {
      topic: "Prob 8.6 — Canonical Perspective",
      q: "In <span class='m'><i>N</i><sub>per</sub></span> (Perspective Normalization), where does the front clipping plane land after scaling into the canonical truncated pyramid?",
      opts: [
        "<span class='m'><i>z</i><sub><i>f</i></sub></span> = −f / (b − f)",
        "<span class='m'><i>z</i><sub><i>f</i></sub></span> = (<span class='m'><i>c</i>′<sub><i>z</i></sub></span> + f) / (<span class='m'><i>c</i>′<sub><i>z</i></sub></span> + b)",
        "<span class='m'><i>z</i><sub><i>f</i></sub></span> = <span class='m'><i>c</i>′<sub><i>z</i></sub></span> / (<span class='m'><i>c</i>′<sub><i>z</i></sub></span> + b)",
        "<span class='m'><i>z</i><sub><i>f</i></sub></span> = 0",
      ],
      ans: 1,
      why: "After shearing, the front plane is at <span class='m'><i>c</i>′<sub><i>z</i></sub></span> + f and the back plane is at <span class='m'><i>c</i>′<sub><i>z</i></sub></span> + b. Scaling z by 1/(<span class='m'><i>c</i>′<sub><i>z</i></sub></span> + b) maps the back plane to 1, the view plane to <span class='m'><i>c</i>′<sub><i>z</i></sub></span>/(<span class='m'><i>c</i>′<sub><i>z</i></sub></span>+b), and the front plane to <span class='m'><i>z</i><sub><i>f</i></sub></span> = (<span class='m'><i>c</i>′<sub><i>z</i></sub></span> + f)/(<span class='m'><i>c</i>′<sub><i>z</i></sub></span> + b).",
    },
    {
      topic: "Prob 8.5 — Shear Matrix",
      q: "In <span class='m'><i>N</i><sub>par</sub></span>, after aligning the view plane and flipping to left-handed coordinates, the direction of projection is V' = (<span class='m'><i>v</i>′<sub><i>x</i></sub></span>, <span class='m'><i>v</i>′<sub><i>y</i></sub></span>, <span class='m'><i>v</i>′<sub><i>z</i></sub></span>). What are the top-two entries in column 3 of the shear matrix Sh?",
      opts: [
        "<span class='m'><i>v</i>′<sub><i>x</i></sub></span> / <span class='m'><i>v</i>′<sub><i>z</i></sub></span>  and  <span class='m'><i>v</i>′<sub><i>y</i></sub></span> / <span class='m'><i>v</i>′<sub><i>z</i></sub></span>",
        "−<span class='m'><i>v</i>′<sub><i>x</i></sub></span> / <span class='m'><i>v</i>′<sub><i>z</i></sub></span>  and  −<span class='m'><i>v</i>′<sub><i>y</i></sub></span> / <span class='m'><i>v</i>′<sub><i>z</i></sub></span>",
        "−<span class='m'><i>v</i>′<sub><i>z</i></sub></span> / <span class='m'><i>v</i>′<sub><i>x</i></sub></span>  and  −<span class='m'><i>v</i>′<sub><i>z</i></sub></span> / <span class='m'><i>v</i>′<sub><i>y</i></sub></span>",
        "−<span class='m'><i>c</i>′<sub><i>x</i></sub></span> / <span class='m'><i>c</i>′<sub><i>z</i></sub></span>  and  −<span class='m'><i>c</i>′<sub><i>y</i></sub></span> / <span class='m'><i>c</i>′<sub><i>z</i></sub></span>",
      ],
      ans: 1,
      why: "Multiplying Sh · [<span class='m'><i>v</i>′<sub><i>x</i></sub></span>, <span class='m'><i>v</i>′<sub><i>y</i></sub></span>, <span class='m'><i>v</i>′<sub><i>z</i></sub></span>, 1]<sup>T</sup> must cancel the x and y components: <span class='m'><i>v</i>′<sub><i>x</i></sub></span> + (−<span class='m'><i>v</i>′<sub><i>x</i></sub></span>/<span class='m'><i>v</i>′<sub><i>z</i></sub></span>)·<span class='m'><i>v</i>′<sub><i>z</i></sub></span> = 0 and <span class='m'><i>v</i>′<sub><i>y</i></sub></span> + (−<span class='m'><i>v</i>′<sub><i>y</i></sub></span>/<span class='m'><i>v</i>′<sub><i>z</i></sub></span>)·<span class='m'><i>v</i>′<sub><i>z</i></sub></span> = 0, shearing V' onto <span class='m'><i>v</i>′<sub><i>z</i></sub></span> K!",
    },
    {
      topic: "Prob 8.8 — 3D Cohen-Sutherland",
      q: "In the canonical PARALLEL view volume [0,1]³, what is the 6-bit region code (Bit1 Top, Bit2 Bottom, Bit3 Right, Bit4 Left, Bit5 Back, Bit6 Front) for P(1.4, −0.2, 0.5)?",
      opts: [
        "011000",
        "100100",
        "010100",
        "011010",
      ],
      ans: 0,
      why: "Check each bit (1 if strictly > 0): Bit1(y−1 = −1.2)→0; Bit2(−y = +0.2)→1; Bit3(x−1 = +0.4)→1; Bit4(−x = −1.4)→0; Bit5(z−1 = −0.5)→0; Bit6(−z = −0.5)→0. Code = 011000!",
    },
    {
      topic: "Prob 8.8 — 3D Cohen-Sutherland",
      q: "In the canonical PERSPECTIVE view volume (−z ≤ x,y ≤ z, <span class='m'><i>z</i><sub><i>f</i></sub></span> = 0.2 ≤ z ≤ 1), what is the 6-bit code for P(0.6, 0.2, 0.5)?",
      opts: [
        "000000",
        "001000",
        "101000",
        "001001",
      ],
      ans: 1,
      why: "Bit1(y−z = 0.2−0.5 = −0.3)→0; Bit2(−z−y = −0.7)→0; Bit3(x−z = 0.6−0.5 = +0.1)→1 (Right!); Bit4(−z−x = −1.1)→0; Bit5(z−1 = −0.5)→0; Bit6(zf−z = 0.2−0.5 = −0.3)→0. Code = 001000.",
    },
    {
      topic: "Prob 8.8 — Visibility Decision",
      q: "Two line endpoints have 6-bit region codes 001000 and 100000. How does 3D Cohen-Sutherland classify this line segment?",
      opts: [
        "Trivially visible",
        "Trivially not visible (rejected)",
        "Clipping candidate (requires intersection testing)",
        "Invalid region codes",
      ],
      ans: 2,
      why: "Not both 000000 (so not trivially visible). Bitwise AND: 001000 & 100000 = 000000 (not on the same outside side!). Therefore it is a CLIPPING CANDIDATE (it might clip through the corner, or it might still miss).",
    },
    {
      topic: "Prob 8.10 — 3D Liang-Barsky",
      q: "In 3D Liang-Barsky for the canonical PERSPECTIVE volume, which (<span class='m'><i>p</i><sub><i>k</i></sub></span>, <span class='m'><i>q</i><sub><i>k</i></sub></span>) pair corresponds to the RIGHT plane (x ≤ z)?",
      opts: [
        "p₂ = Δx − Δz,   q₂ = z₁ − x₁",
        "p₂ = −Δx − Δz,  q₂ = x₁ + z₁",
        "p₂ = Δx,        q₂ = 1 − x₁",
        "p₂ = Δx + Δz,   q₂ = x₁ − z₁",
      ],
      ans: 0,
      why: "Start from x₁ + Δx·u ≤ z₁ + Δz·u. Move u-terms left and constants right: (Δx − Δz)u ≤ z₁ − x₁. Thus p₂ = Δx − Δz and q₂ = z₁ − x₁!",
    },
    {
      topic: "Prob 8.9 — Line-Plane Intersection",
      q: "What is the parametric intersection <span class='m'><i>t</i><sub><i>i</i></sub></span> of line P(t) = P₁ + (P₂ − P₁)t with the canonical perspective plane x = z?",
      opts: [
        "<span class='m'><i>t</i><sub><i>i</i></sub></span> = (1 − x₁) / (x₂ − x₁)",
        "<span class='m'><i>t</i><sub><i>i</i></sub></span> = (z₁ − x₁) / [(x₂ − x₁) − (z₂ − z₁)]",
        "<span class='m'><i>t</i><sub><i>i</i></sub></span> = (x₁ + z₁) / [(x₂ − x₁) + (z₂ − z₁)]",
        "<span class='m'><i>t</i><sub><i>i</i></sub></span> = −x₁ / (x₂ − x₁)",
      ],
      ans: 1,
      why: "Plane x − z = 0 has N = I − K and R₀ = (0,0,0). Substituting into <span class='m'><i>t</i><sub><i>i</i></sub></span> = −N·(P₁−R₀) / N·(P₂−P₁) gives −(x₁−z₁) / [(x₂−x₁)−(z₂−z₁)] = (z₁−x₁) / [(x₂−x₁)−(z₂−z₁)].",
    },
    {
      topic: "Sec 8.3 — Complete Viewing Chain",
      q: "After canonical clipping (CL) in normalized viewing coordinates, what is the complete Viewing Transformation VT for perspective projection?",
      opts: [
        "VT = <span class='m'><i>N</i><sub>per</sub></span> · CL · Per · V₂",
        "VT = V₂ · Per · CL · <span class='m'><i>N</i><sub>per</sub></span>",
        "VT = Per · V₂ · <span class='m'><i>N</i><sub>per</sub></span> · CL",
        "VT = V₂ · CL · Per · <span class='m'><i>N</i><sub>per</sub></span>",
      ],
      ans: 1,
      why: "Order of operations (right-to-left): 1st Normalize (<span class='m'><i>N</i><sub>per</sub></span>), 2nd Clip in canonical volume (CL), 3rd Project onto screen plane (Per), 4th Map 2D window to viewport (V₂) → VT = V₂ · Per · CL · <span class='m'><i>N</i><sub>per</sub></span>.",
    },
    {
      topic: "Sec 8.4 — System Calls",
      q: "In the system call perspective(a, aw, zf, zb), what do the four arguments specify?",
      opts: [
        "a = roll angle, aw = width, zf = focal length, zb = base",
        "a = angle between top & bottom clipping planes (vertical FOV), aw = window aspect ratio, zf = distance to front plane, zb = distance to back plane",
        "a = left plane, aw = right plane, zf = bottom plane, zb = top plane",
        "a = <span class='m'><i>x</i><sub><i>c</i></sub></span>, aw = <span class='m'><i>y</i><sub><i>c</i></sub></span>, zf = <span class='m'><i>z</i><sub><i>c</i></sub></span>, zb = distance to target",
      ],
      ans: 1,
      why: "Section 8.4: perspective(a, aw, zf, zb) assumes COP at origin looking down −z, with vertical FOV angle a, window aspect ratio aw, front distance zf, and back distance zb.",
    },
  ];

  function initQuiz() {
    const container = document.getElementById("quiz-app");
    if (!container) return;

    let idx = 0;
    let score = 0;
    let answered = new Array(QUESTIONS.length).fill(null);

    function render() {
      const q = QUESTIONS[idx];
      const pick = answered[idx];
      const totalDone = answered.filter((x) => x !== null).length;

      container.innerHTML = `
        <div class="quiz-meta">
          <div>
            <span class="lab-pill">${q.topic}</span>
            <span style="margin-left:8px;font-size:0.84rem;color:var(--text-muted);">Question <strong>${idx + 1}</strong> of ${QUESTIONS.length}</span>
          </div>
          <div style="font-family:var(--font-mono);font-size:0.86rem;">
            Score: <strong style="color:var(--emerald)">${score}</strong> / ${totalDone}
          </div>
        </div>
        <div class="quiz-question">${q.q}</div>
        <div class="quiz-options">
          ${q.opts
            .map((opt, i) => {
              let cls = "quiz-opt";
              if (pick !== null) {
                if (i === q.ans) cls += " correct";
                else if (i === pick) cls += " wrong";
              }
              return `<button class="${cls}" data-opt="${i}" ${pick !== null ? "disabled" : ""}>
                <strong style="margin-right:8px;font-family:var(--font-mono);">${String.fromCharCode(65 + i)}.</strong>${opt}
              </button>`;
            })
            .join("")}
        </div>
        ${
          pick !== null
            ? `<div class="quiz-explanation">
                 <strong style="color:${pick === q.ans ? "var(--emerald)" : "var(--coral)"}">
                   ${pick === q.ans ? "✓ Correct!" : "✗ Not quite — review this before tomorrow:"}
                 </strong> ${q.why}
               </div>`
            : ""
        }
        <div style="display:flex;justify-content:space-between;align-items:center;margin-top:16px;flex-wrap:wrap;gap:8px;">
          <div class="btn-row">
            <button class="btn btn-sm" id="q-prev" ${idx === 0 ? "disabled" : ""}>← Previous</button>
            <button class="btn btn-sm btn-primary" id="q-next" ${idx === QUESTIONS.length - 1 ? "disabled" : ""}>Next Question →</button>
          </div>
          <button class="btn btn-sm" id="q-reset">↺ Restart Quiz</button>
        </div>
      `;

      container.querySelectorAll(".quiz-opt").forEach((btn) => {
        btn.addEventListener("click", () => {
          const chosen = +btn.dataset.opt;
          answered[idx] = chosen;
          if (chosen === q.ans) score++;
          render();
        });
      });

      const prevBtn = document.getElementById("q-prev");
      const nextBtn = document.getElementById("q-next");
      const resetBtn = document.getElementById("q-reset");
      if (prevBtn) prevBtn.addEventListener("click", () => { idx--; render(); });
      if (nextBtn) nextBtn.addEventListener("click", () => { idx++; render(); });
      if (resetBtn) {
        resetBtn.addEventListener("click", () => {
          idx = 0;
          score = 0;
          answered = new Array(QUESTIONS.length).fill(null);
          render();
        });
      }
    }

    render();
  }

  /* ------------------------------------------------------------------------
     Infinite 6-Bit Region Code Numerical Drill Generator
     ------------------------------------------------------------------------ */
  function initCodeDrill() {
    const box = document.getElementById("drill-app");
    if (!box) return;

    let problem = null;
    let streak = 0;

    const r1 = (min, max) => Math.round((min + Math.random() * (max - min)) * 10) / 10;

    function nextProblem() {
      const isPar = Math.random() < 0.5;
      const x = r1(-0.8, 1.4);
      const y = r1(-0.8, 1.4);
      const z = r1(-0.3, 1.3);
      const zf = 0.2;
      const s = (v) => (v > 1e-6 ? 1 : 0);
      const bits = isPar
        ? [s(y - 1), s(-y), s(x - 1), s(-x), s(z - 1), s(-z)]
        : [s(y - z), s(-z - y), s(x - z), s(-z - x), s(z - 1), s(zf - z)];

      problem = {
        isPar, x, y, z, zf,
        answer: bits.join(""),
        checked: false,
        userVal: "",
      };
      render();
    }

    function render() {
      const p = problem;
      const formulaHint = p.isPar
        ? `Parallel Unit Cube [0,1]³ → B1: sign(y−1), B2: sign(−y), B3: sign(x−1), B4: sign(−x), B5: sign(z−1), B6: sign(−z)`
        : `Perspective Frustum (<span class="m"><i>z</i><sub><i>f</i></sub></span> = 0.2) → B1: sign(y−z), B2: sign(−z−y), B3: sign(x−z), B4: sign(−z−x), B5: sign(z−1), B6: sign(0.2−z)`;

      box.innerHTML = `
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:10px;">
          <span class="lab-pill">${p.isPar ? "Canonical Parallel [0,1]³" : "Canonical Perspective (<span class='m'><i>z</i><sub><i>f</i></sub></span> = 0.2)"}</span>
          <span style="font-family:var(--font-mono);font-size:0.84rem;color:var(--emerald);">Streak: <strong>${streak}</strong> 🔥</span>
        </div>
        <p style="margin:0 0 8px;font-size:0.96rem;">
          Compute the <strong>6-bit Cohen-Sutherland region code</strong> (Bit 1 → Bit 6) for point
          <code style="font-size:1rem;">P(${p.x.toFixed(1)}, ${p.y.toFixed(1)}, ${p.z.toFixed(1)})</code>:
        </p>
        <div style="font-size:0.78rem;color:var(--text-muted);margin-bottom:12px;">${formulaHint}</div>
        <div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center;">
          <input type="text" id="drill-in" class="drill-input" maxlength="6" placeholder="e.g. 011000" value="${p.userVal}" ${p.checked ? "disabled" : ""}>
          <button class="btn btn-primary btn-sm" id="drill-check" ${p.checked ? "disabled" : ""}>Check Answer</button>
          <button class="btn btn-sm" id="drill-new">Generate New Point →</button>
        </div>
        ${
          p.checked
            ? `<div class="quiz-explanation" style="margin-top:12px;">
                 ${
                   p.userVal === p.answer
                     ? `<strong style="color:var(--emerald)">✓ Exact match! ${p.answer}</strong>`
                     : `<strong style="color:var(--coral)">✗ You entered ${p.userVal || "(blank)"} — Correct code is <span class="m">${p.answer}</span></strong>`
                 }
                 <div class="readout-mono" style="margin-top:6px;">
                   ${
                     p.isPar
                       ? `B1(y−1=${(p.y - 1).toFixed(1)})=${p.answer[0]} | B2(−y=${(-p.y).toFixed(1)})=${p.answer[1]} | B3(x−1=${(p.x - 1).toFixed(1)})=${p.answer[2]} | B4(−x=${(-p.x).toFixed(1)})=${p.answer[3]} | B5(z−1=${(p.z - 1).toFixed(1)})=${p.answer[4]} | B6(−z=${(-p.z).toFixed(1)})=${p.answer[5]}`
                       : `B1(y−z=${(p.y - p.z).toFixed(1)})=${p.answer[0]} | B2(−z−y=${(-p.z - p.y).toFixed(1)})=${p.answer[1]} | B3(x−z=${(p.x - p.z).toFixed(1)})=${p.answer[2]} | B4(−z−x=${(-p.z - p.x).toFixed(1)})=${p.answer[3]} | B5(z−1=${(p.z - 1).toFixed(1)})=${p.answer[4]} | B6(0.2−z=${(0.2 - p.z).toFixed(1)})=${p.answer[5]}`
                   }
                 </div>
               </div>`
            : ""
        }
      `;

      const inp = document.getElementById("drill-in");
      const checkBtn = document.getElementById("drill-check");
      const newBtn = document.getElementById("drill-new");

      const doCheck = () => {
        p.userVal = inp.value.trim();
        p.checked = true;
        if (p.userVal === p.answer) streak++;
        else streak = 0;
        render();
      };

      if (checkBtn) checkBtn.addEventListener("click", doCheck);
      if (inp) inp.addEventListener("keydown", (e) => { if (e.key === "Enter" && !p.checked) doCheck(); });
      if (newBtn) newBtn.addEventListener("click", nextProblem);
    }

    nextProblem();
  }

  document.addEventListener("DOMContentLoaded", () => {
    initQuiz();
    initCodeDrill();
  });
})();
