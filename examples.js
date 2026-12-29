/* ==========================================================================
   Chapter 8 Additional Interactive Visual Examples (Examples A through E)
   - Example A: Right-Handed WCS vs Left-Handed VCS + T_RL Depth Flip (Fig 8-3, Ex 1)
   - Example B: Perspective Anomaly ("Behind the Eye" Inversion!) (Sec 8.2)
   - Example C: Half-Space Inside/Outside Test & Line-Plane Intersection (Probs 8.7, 8.9, 8.12)
   - Example D: Parallel (Par) vs Perspective (Per) Railroad Tracks & Foreshortening (Sec 8.3)
   - Example E: Worked Problem 8.2 — Unit Cube Projection & Vanishing Points (Fig 8-14)
   ========================================================================== */

(function () {
  "use strict";

  const { V3, Scene3D } = window.CG3D;
  const fmt = (n, d = 2) => {
    const v = Math.abs(n) < 1e-4 ? 0 : n;
    return v.toFixed(d);
  };
  const fmtVec = (v) => `(${fmt(v[0])}, ${fmt(v[1])}, ${fmt(v[2])})`;

  function setup2DCanvas(canvas, minH = 340) {
    const ctx = canvas.getContext("2d");
    const rect = canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = Math.max(260, rect.width || 380);
    const h = Math.max(minH, rect.height || minH);
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    return { ctx, w, h };
  }

  /* ------------------------------------------------------------------------
     VISUAL EXAMPLE A: Right-Handed WCS vs Left-Handed VCS & T_RL Flip
     (Sec 8.1 Example 1, Fig 8-3)
     ------------------------------------------------------------------------ */
  function initHandednessExample() {
    const canvas = document.getElementById("canvas-ex-hand");
    if (!canvas) return;

    let flipTarget = 0; // 0 = Right-Handed WCS, 1 = Left-Handed VCS
    let flipT = 0;
    let animating = false;
    let sampleZ = -2.0; // World Z of P(1.2, 0.8, z_w)

    const btnWcs = document.getElementById("hand-btn-wcs");
    const btnVcs = document.getElementById("hand-btn-vcs");
    const elZ = document.getElementById("hand-z");
    const readout = document.getElementById("hand-readout");

    const scene = new Scene3D(canvas, {
      yaw: 0.72,
      pitch: 0.34,
      dist: 7.5,
      onRender(s) {
        s.drawGrid(3, 1, -1.5);

        // Interpolate Z-axis direction from +K (right-handed, flipT=0) to -K (left-handed, flipT=1)
        const zSign = 1 - 2 * flipT; // +1 -> -1
        const zTip = [0, 0, 2.5 * zSign];

        // Draw display screen (xy plane z = 0)
        s.addPoly(
          [[-1.8, -1.3, 0], [1.8, -1.3, 0], [1.8, 1.3, 0], [-1.8, 1.3, 0]],
          { fill: "rgba(56,189,248,0.12)", stroke: "#38bdf8", width: 2 }
        );
        s.addLabel([-1.6, 1.25, 0], "Display Screen (xy view plane)", { color: "#38bdf8" });

        // Observer eye sitting in front of screen (+Z in WCS)
        s.addPoint([0, 0.1, 2.2], { color: "#fbbf24", r: 6.5, label: "Observer Eye" });
        s.addArrow([0, 0.1, 1.95], [0, 0.1, 0.4], { color: "rgba(251,191,36,0.7)", width: 2, dash: [4, 3], label: "Line of Sight" });

        // X and Y stay fixed; Z flips!
        s.addArrow([0, 0, 0], [2.4, 0, 0], { color: "#fb7185", width: 2.6, label: flipT < 0.5 ? "+X (I)" : "+p (Ip = I)" });
        s.addArrow([0, 0, 0], [0, 2.2, 0], { color: "#34d399", width: 2.6, label: flipT < 0.5 ? "+Y (J)" : "+q (Jq = J)" });
        s.addArrow([0, 0, 0], zTip, {
          color: "#a78bfa",
          width: 3,
          label: flipT < 0.5 ? "+Z (K) — Toward Eye" : "+N (= −K) — Depth Away!",
        });

        // 3 depth markers behind the screen at world z = -0.8, -1.8, -2.8
        const spheres = [
          { p: [-1.0, -0.5, -0.8], name: "Near" },
          { p: [0.0, -0.5, -1.8], name: "Mid" },
          { p: [1.0, -0.5, -2.8], name: "Far" },
        ];
        for (const sp of spheres) {
          const shownZ = flipT < 0.5 ? sp.p[2] : -sp.p[2];
          s.addPoint(sp.p, {
            color: "#38bdf8",
            r: 5,
            label: `${sp.name} (z=${fmt(shownZ, 1)})`,
          });
        }

        // Interactive point P(1.2, 0.8, sampleZ)
        const P = [1.2, 0.8, sampleZ];
        const dispZ = flipT < 0.5 ? sampleZ : -sampleZ;
        s.addLine([1.2, 0.8, 0], P, { color: "#fb7185", width: 2, dash: [4, 3] });
        s.addPoint(P, {
          color: "#fb7185",
          r: 6,
          label: `P(1.2, 0.8, ${fmt(dispZ, 1)})${flipT < 0.5 ? "w" : "v"}`,
        });
      },
    });

    function sync() {
      btnWcs.classList.toggle("active-tab", flipTarget === 0);
      btnVcs.classList.toggle("active-tab", flipTarget === 1);
      document.getElementById("hand-z-val").textContent = fmt(sampleZ, 1);

      const zv = -sampleZ;
      const sideText =
        zv > 0
          ? "IN FRONT of the observer (deeper behind the monitor screen)"
          : zv < 0
          ? "BETWEEN the screen and the observer (closer than the view plane)"
          : "RIGHT ON the view plane (z = 0)";

      readout.innerHTML = `
        <div class="readout-mono">
          <div>Right-Handed WCS: <strong>P(1.2, 0.8, ${fmt(sampleZ, 1)})<sub>w</sub></strong></div>
          <div>Apply T<sub>RL</sub> (z' = −z): <strong style="color:var(--emerald)">P(1.2, 0.8, ${fmt(zv, 1)})<sub>v</sub></strong></div>
        </div>
        <p style="margin:8px 0 0;font-size:0.83rem;">
          <strong>Depth meaning:</strong> Because <strong>N = −K</strong> points into the screen,
          <code>z<sub>v</sub> = ${fmt(zv, 1)}</code> means P is <strong>${sideText}</strong>.
          Notice how Near → Mid → Far increases from <code>+0.8 → +1.8 → +2.8</code> in Left-Handed VCS!
        </p>
      `;
      scene.render();
    }

    function animateTo(target) {
      flipTarget = target;
      sync();
      if (animating) return;
      animating = true;
      function step() {
        const diff = flipTarget - flipT;
        if (Math.abs(diff) < 0.02) {
          flipT = flipTarget;
          animating = false;
          sync();
          return;
        }
        flipT += diff * 0.14;
        scene.render();
        requestAnimationFrame(step);
      }
      requestAnimationFrame(step);
    }

    btnWcs.addEventListener("click", () => animateTo(0));
    btnVcs.addEventListener("click", () => animateTo(1));
    elZ.addEventListener("input", () => { sampleZ = +elZ.value; sync(); });
    sync();
  }

  /* ------------------------------------------------------------------------
     VISUAL EXAMPLE B: Perspective Anomaly ("Behind the Eye" Inversion!)
     (Sec 8.2 — Why we MUST clip before perspective projection!)
     ------------------------------------------------------------------------ */
  function initAnomalyExample() {
    const topCanvas = document.getElementById("canvas-anom-top");
    const scrCanvas = document.getElementById("canvas-anom-screen");
    if (!topCanvas || !scrCanvas) return;

    let clipOn = false;
    let z2 = -0.8; // endpoint B moves from in front of eye (+2.5) to behind eye (-1.5)!
    let zNear = 0.6;

    const btnBroken = document.getElementById("anom-btn-off");
    const btnFixed = document.getElementById("anom-btn-on");
    const elZ2 = document.getElementById("anom-z2");
    const elNear = document.getElementById("anom-near");
    const readout = document.getElementById("anom-readout");

    // 2D Top-Down world (x horizontal, z depth going up from eye at (0,0))
    const A = [-0.8, 2.4]; // always cleanly in front & left

    function render() {
      const B = [0.7, z2];
      const dScreen = 1.4; // view plane z = dScreen

      // ---- LEFT CANVAS: Top-Down Ray Diagram (x vs z) ----
      {
        const { ctx, w, h } = setup2DCanvas(topCanvas, 340);
        ctx.fillStyle = "#070c17";
        ctx.fillRect(0, 0, w, h);

        const toPx = (x, z) => [w * 0.5 + x * (w * 0.16), h * 0.68 - z * (h * 0.19)];

        // Subtle grid & Z=0 eye line
        const [, eyeY] = toPx(0, 0);
        ctx.fillStyle = "rgba(251,113,133,0.07)";
        ctx.fillRect(0, eyeY, w, h - eyeY);

        ctx.strokeStyle = "rgba(251,113,133,0.4)";
        ctx.setLineDash([5, 4]);
        ctx.beginPath();
        ctx.moveTo(0, eyeY);
        ctx.lineTo(w, eyeY);
        ctx.stroke();
        ctx.setLineDash([]);

        ctx.fillStyle = "rgba(251,113,133,0.85)";
        ctx.font = '700 11px "JetBrains Mono", sans-serif';
        ctx.fillText("BEHIND VIEWPOINT (z < 0) — Danger Zone!", 12, eyeY + 18);

        // Frustum cone (x = ±z)
        const pO = toPx(0, 0);
        const pFL = toPx(-3.2, 3.2);
        const pFR = toPx(3.2, 3.2);
        ctx.beginPath();
        ctx.moveTo(pO[0], pO[1]);
        ctx.lineTo(pFL[0], pFL[1]);
        ctx.lineTo(pFR[0], pFR[1]);
        ctx.closePath();
        ctx.fillStyle = "rgba(56,189,248,0.08)";
        ctx.fill();
        ctx.strokeStyle = "rgba(56,189,248,0.45)";
        ctx.lineWidth = 1.3;
        ctx.stroke();

        // View plane line (z = dScreen)
        const vpL = toPx(-dScreen, dScreen);
        const vpR = toPx(dScreen, dScreen);
        ctx.strokeStyle = "#38bdf8";
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(vpL[0], vpL[1]);
        ctx.lineTo(vpR[0], vpR[1]);
        ctx.stroke();
        ctx.fillStyle = "#38bdf8";
        ctx.fillText("View Plane", vpR[0] + 6, vpR[1] + 4);

        // Near clipping plane (z = zNear)
        const nL = toPx(-zNear - 0.5, zNear);
        const nR = toPx(zNear + 0.5, zNear);
        ctx.strokeStyle = clipOn ? "#34d399" : "rgba(52,211,153,0.35)";
        ctx.lineWidth = clipOn ? 2.5 : 1.2;
        ctx.setLineDash([4, 3]);
        ctx.beginPath();
        ctx.moveTo(nL[0], nL[1]);
        ctx.lineTo(nR[0], nR[1]);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.fillStyle = "#34d399";
        ctx.fillText(`Near Plane (zᶠ = ${fmt(zNear, 1)})`, nR[0] + 6, nR[1] + 4);

        // Original 3D segment A -> B
        const pA = toPx(A[0], A[1]);
        const pB = toPx(B[0], B[1]);

        // Compute clipped endpoint at z = zNear
        let Bclip = B;
        if (B[1] < zNear) {
          const t = (zNear - A[1]) / (B[1] - A[1]);
          Bclip = [A[0] + (B[0] - A[0]) * t, zNear];
        }
        const pBc = toPx(Bclip[0], Bclip[1]);

        // Draw full segment (dashed coral if clipped part)
        ctx.strokeStyle = clipOn ? "rgba(251,113,133,0.45)" : "#fb7185";
        ctx.lineWidth = 2.5;
        ctx.setLineDash(clipOn ? [5, 4] : []);
        ctx.beginPath();
        ctx.moveTo(pA[0], pA[1]);
        ctx.lineTo(pB[0], pB[1]);
        ctx.stroke();
        ctx.setLineDash([]);

        if (clipOn) {
          ctx.strokeStyle = "#34d399";
          ctx.lineWidth = 4;
          ctx.beginPath();
          ctx.moveTo(pA[0], pA[1]);
          ctx.lineTo(pBc[0], pBc[1]);
          ctx.stroke();
        }

        // Draw rays from Eye (0,0) through A and B (or Bclip)
        const drawRay = (pt, col) => {
          const p = toPx(pt[0], pt[1]);
          const pxScreen = Math.abs(pt[1]) > 0.05 ? (dScreen * pt[0]) / pt[1] : null;
          ctx.strokeStyle = col;
          ctx.lineWidth = 1.4;
          ctx.setLineDash([3, 3]);
          ctx.beginPath();
          ctx.moveTo(pO[0], pO[1]);
          ctx.lineTo(p[0], p[1]);
          if (pxScreen !== null && Math.abs(pxScreen) < 5) {
            const pScr = toPx(pxScreen, dScreen);
            ctx.moveTo(pO[0], pO[1]);
            ctx.lineTo(pScr[0], pScr[1]);
          }
          ctx.stroke();
          ctx.setLineDash([]);
          if (pxScreen !== null && Math.abs(pxScreen) < 5) {
            const pScr = toPx(pxScreen, dScreen);
            ctx.fillStyle = col;
            ctx.beginPath();
            ctx.arc(pScr[0], pScr[1], 4.5, 0, Math.PI * 2);
            ctx.fill();
          }
        };

        drawRay(A, "#38bdf8");
        drawRay(clipOn ? Bclip : B, clipOn ? "#34d399" : "#fbbf24");

        // Points A, B, COP
        const dot = (pt, col, lbl) => {
          ctx.fillStyle = col;
          ctx.beginPath();
          ctx.arc(pt[0], pt[1], 5.5, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = "#f8fafc";
          ctx.fillText(lbl, pt[0] + 8, pt[1] - 6);
        };
        dot(pO, "#fbbf24", "C (Eye / COP)");
        dot(pA, "#38bdf8", `A(${A[0]}, ${A[1]})`);
        dot(pB, z2 <= 0 ? "#fb7185" : "#34d399", `B(${B[0]}, ${fmt(z2, 1)})`);
        if (clipOn && B[1] < zNear) dot(pBc, "#34d399", "B clipped");

        ctx.fillStyle = "#e2e8f0";
        ctx.font = '700 12px "Inter", sans-serif';
        ctx.fillText("Top-Down Ray View (X vs. Z)", 12, 22);
      }

      // ---- RIGHT CANVAS: Resulting 2D Screen Projection ----
      {
        const { ctx, w, h } = setup2DCanvas(scrCanvas, 340);
        ctx.fillStyle = "#070c17";
        ctx.fillRect(0, 0, w, h);

        // Draw screen frame
        const pad = 26;
        const sw = w - pad * 2;
        const sh = h - 76;
        const ox = pad;
        const oy = 44;

        ctx.strokeStyle = "rgba(56,189,248,0.6)";
        ctx.lineWidth = 2;
        ctx.strokeRect(ox, oy, sw, sh);

        // Center crosshair
        ctx.strokeStyle = "rgba(148,163,184,0.2)";
        ctx.beginPath();
        ctx.moveTo(ox + sw * 0.5, oy);
        ctx.lineTo(ox + sw * 0.5, oy + sh);
        ctx.moveTo(ox, oy + sh * 0.5);
        ctx.lineTo(ox + sw, oy + sh * 0.5);
        ctx.stroke();

        // Map screen x in [-dScreen, +dScreen] to frame
        const sx = (xVal) => ox + (0.5 + (xVal / dScreen) * 0.5) * sw;
        const sy = (yVal) => oy + (0.5 - (yVal / dScreen) * 0.5) * sh;

        // Give A y = +0.5 (upper left) and B y = -0.35 (lower right) in 3D!
        const Ay = 0.5, By = -0.35;
        const projA = [(dScreen * A[0]) / A[1], (dScreen * Ay) / A[1]];

        let Buse = [B[0], By, B[1]];
        if (clipOn && B[1] < zNear) {
          const t = (zNear - A[1]) / (B[1] - A[1]);
          Buse = [A[0] + (B[0] - A[0]) * t, Ay + (By - Ay) * t, zNear];
        }

        const safeZ = Math.abs(Buse[2]) < 0.06 ? (Buse[2] < 0 ? -0.06 : 0.06) : Buse[2];
        const projB = [(dScreen * Buse[0]) / safeZ, (dScreen * Buse[1]) / safeZ];

        ctx.save();
        ctx.beginPath();
        ctx.rect(ox, oy, sw, sh);
        ctx.clip();

        const pA2 = [sx(projA[0]), sy(projA[1])];
        const pB2 = [sx(projB[0]), sy(projB[1])];

        const isBroken = !clipOn && z2 <= 0.05;
        ctx.strokeStyle = isBroken ? "#fb7185" : "#34d399";
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(pA2[0], pA2[1]);
        ctx.lineTo(pB2[0], pB2[1]);
        ctx.stroke();

        ctx.fillStyle = "#38bdf8";
        ctx.beginPath();
        ctx.arc(pA2[0], pA2[1], 5.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#f8fafc";
        ctx.font = '700 11px "JetBrains Mono", sans-serif';
        ctx.fillText("A' (Left-Top)", pA2[0] + 8, pA2[1] - 4);

        ctx.fillStyle = isBroken ? "#fb7185" : "#34d399";
        ctx.beginPath();
        ctx.arc(pB2[0], pB2[1], 5.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#f8fafc";
        ctx.fillText(isBroken ? "B' INVERTED!" : clipOn && z2 < zNear ? "B′ clipped (Right-Bot)" : "B' (Right-Bot)", Math.max(ox + 6, Math.min(ox + sw - 115, pB2[0] + 8)), Math.max(oy + 16, Math.min(oy + sh - 10, pB2[1] + 14)));
        ctx.restore();

        ctx.fillStyle = isBroken ? "#fb7185" : "#34d399";
        ctx.font = '700 12px "Inter", sans-serif';
        ctx.fillText(
          isBroken
            ? "Screen Output: CORRUPTED! (Flipped to Left-Top!)"
            : "Screen Output: Correct Perspective Projection",
          14,
          24
        );
      }

      btnBroken.classList.toggle("active-tab", !clipOn);
      btnFixed.classList.toggle("active-tab", clipOn);
      document.getElementById("anom-z2-val").textContent = fmt(z2, 2);
      document.getElementById("anom-near-val").textContent = fmt(zNear, 2);

      const xBproj = Math.abs(z2) > 0.04 ? (1.4 * 0.7) / z2 : Infinity;
      readout.innerHTML =
        !clipOn && z2 < 0
          ? `<span style="color:var(--coral)"><strong>🚨 ANOMALY TRIGGERED!</strong></span> Because <span class="m"><i>B</i></span> is behind the eye (<span class="m"><i>z</i> = ${fmt(z2, 2)} &lt; 0</span>) and we divided by negative <span class="m"><i>z</i></span>: <span class="m"><i>x</i>′<sub><i>B</i></sub> = <i>d</i>·<i>x</i>/<i>z</i> = 1.4 × 0.7 / (${fmt(z2, 2)}) = <strong>${fmt(xBproj, 2)}</strong></span>! A point on the RIGHT jumped to the LEFT and upside-down! Now click <strong>"3D Clipping ON"</strong> to fix it.`
          : !clipOn && Math.abs(z2) <= 0.15
          ? `<span style="color:var(--amber)"><strong>⚠️ EXPLODING COORDINATES!</strong></span> Near <span class="m"><i>z</i> ≈ 0</span>, dividing by <span class="m"><i>z</i></span> shoots <span class="m"><i>x</i>′<sub><i>B</i></sub> → ∞</span> (disjointed structure!).`
          : clipOn && z2 < zNear
          ? `<span style="color:var(--emerald)"><strong>✓ FIXED BY 3D CLIPPING!</strong></span> The segment was trimmed at the front plane <span class="m"><i>z</i><sub><i>f</i></sub> = ${fmt(zNear, 2)}</span> BEFORE dividing by <span class="m"><i>z</i></span>, so the line exits cleanly toward the lower-right edge of the screen!`
          : `Slide <strong><span class="m"><i>B</i></span>'s depth <span class="m"><i>z</i></span></strong> below <span class="m">0.0</span> with Clipping OFF to watch the perspective anomaly happen live!`;
    }

    btnBroken.addEventListener("click", () => { clipOn = false; render(); });
    btnFixed.addEventListener("click", () => { clipOn = true; render(); });
    elZ2.addEventListener("input", () => { z2 = +elZ2.value; render(); });
    elNear.addEventListener("input", () => { zNear = +elNear.value; render(); });
    window.addEventListener("resize", render);
    render();
  }

  /* ------------------------------------------------------------------------
     VISUAL EXAMPLE C: Half-Space Test (Prob 8.7) & Line-Plane Intersection
     (Probs 8.9 & 8.12)
     ------------------------------------------------------------------------ */
  function initPlaneTestExample() {
    const canvas = document.getElementById("canvas-ex-plane");
    if (!canvas) return;

    const st = {
      p1x: -1.4,
      p2x: 1.5,
      p2z: 0.9,
      planeTilt: 24, // degrees tilt of clipping plane
    };

    const elP1x = document.getElementById("pl-p1x");
    const elP2x = document.getElementById("pl-p2x");
    const elTilt = document.getElementById("pl-tilt");
    const readout = document.getElementById("pl-readout");

    const R0 = [0.2, 0.0, 0.0];
    const Lref = [-1.1, 0.0, 0.0]; // guaranteed interior reference point

    function calc() {
      const ang = (st.planeTilt * Math.PI) / 180;
      // Plane normal N pointing toward outside (+X tilted by ang)
      const N = V3.norm([Math.cos(ang), 0.15, Math.sin(ang)]);
      const P1 = [st.p1x, -0.45, -0.35];
      const P2 = [st.p2x, 0.55, st.p2z];
      const f = (P) => V3.dot(N, V3.sub(P, R0));
      const fL = f(Lref);
      const fP1 = f(P1);
      const fP2 = f(P2);
      const in1 = Math.sign(fP1) === Math.sign(fL);
      const in2 = Math.sign(fP2) === Math.sign(fL);

      const dir = V3.sub(P2, P1);
      const denom = V3.dot(N, dir);
      const num = -fP1;
      const ti = Math.abs(denom) > 1e-6 ? num / denom : null;
      const hitOnSeg = ti !== null && ti >= 0 && ti <= 1;
      const hitPt = ti !== null ? V3.add(P1, V3.scale(dir, ti)) : null;

      return { N, P1, P2, fL, fP1, fP2, in1, in2, ti, hitOnSeg, hitPt, denom };
    }

    const scene = new Scene3D(canvas, {
      yaw: 0.55,
      pitch: 0.42,
      dist: 6.4,
      onRender(s) {
        s.drawGrid(3, 1, -1.2);
        const { N, P1, P2, in1, in2, ti, hitOnSeg, hitPt } = calc();

        // Construct orthonormal basis (U1, U2) on the plane for drawing
        const up = [0, 1, 0];
        const U1 = V3.norm(V3.cross(N, up));
        const U2 = V3.norm(V3.cross(U1, N));
        const sz = 1.45;
        const corners = [
          V3.add(V3.add(R0, V3.scale(U1, -sz)), V3.scale(U2, -sz)),
          V3.add(V3.add(R0, V3.scale(U1, sz)), V3.scale(U2, -sz)),
          V3.add(V3.add(R0, V3.scale(U1, sz)), V3.scale(U2, sz)),
          V3.add(V3.add(R0, V3.scale(U1, -sz)), V3.scale(U2, sz)),
        ];
        s.addPoly(corners, {
          fill: "rgba(251,191,36,0.16)",
          stroke: "#fbbf24",
          width: 2,
        });

        // Plane Normal N and Reference R0 + Interior reference L
        s.addPoint(R0, { color: "#fbbf24", r: 4.5, label: "R₀ (on plane)" });
        s.addArrow(R0, V3.add(R0, V3.scale(N, 1.3)), { color: "#fbbf24", width: 2.6, label: "N (normal)" });
        s.addPoint(Lref, { color: "#34d399", r: 5.5, label: "L (Inside Ref)" });

        // Line P1 -> P2
        if (hitOnSeg && hitPt) {
          s.addLine(P1, hitPt, { color: in1 ? "#34d399" : "#fb7185", width: 3.5 });
          s.addLine(hitPt, P2, { color: in2 ? "#34d399" : "#fb7185", width: 3.5, dash: in2 ? null : [6, 4] });
          s.addPoint(hitPt, { color: "#38bdf8", r: 6.5, label: `Hit! t_i = ${fmt(ti, 2)}` });
        } else {
          s.addLine(P1, P2, { color: in1 && in2 ? "#34d399" : "#fb7185", width: 3.2, dash: in1 && in2 ? null : [6, 4] });
          if (hitPt && Math.abs(ti) < 4) {
            s.addLine(P2, hitPt, { color: "rgba(148,163,184,0.45)", dash: [3, 3] });
            s.addPoint(hitPt, { color: "#94a3b8", r: 4.5, label: `Extended hit (t_i=${fmt(ti, 2)})` });
          }
        }

        s.addPoint(P1, { color: in1 ? "#34d399" : "#fb7185", r: 5.5, label: `P₁ (${in1 ? "IN" : "OUT"})` });
        s.addPoint(P2, { color: in2 ? "#34d399" : "#fb7185", r: 5.5, label: `P₂ (${in2 ? "IN" : "OUT"})` });
      },
    });

    function sync() {
      document.getElementById("pl-p1x-val").textContent = fmt(st.p1x, 2);
      document.getElementById("pl-p2x-val").textContent = fmt(st.p2x, 2);
      document.getElementById("pl-tilt-val").textContent = `${st.planeTilt}°`;

      const { N, fL, fP1, fP2, in1, in2, ti, hitOnSeg, hitPt, denom } = calc();
      readout.innerHTML = `
        <div class="readout-mono">
          <div><strong>Prob 8.7 (Half-Space Test):</strong> f(P) = N · (P − R₀)</div>
          <div>N = ${fmtVec(N)} | ref f(L) = <strong>${fmt(fL, 2)}</strong> (${fL < 0 ? "−" : "+"})</div>
          <div>f(P₁) = ${fmt(fP1, 2)} → <strong style="color:${in1 ? "var(--emerald)" : "var(--coral)"}">${in1 ? "SAME SIGN (INSIDE)" : "OPPOSITE SIGN (OUTSIDE)"}</strong></div>
          <div>f(P₂) = ${fmt(fP2, 2)} → <strong style="color:${in2 ? "var(--emerald)" : "var(--coral)"}">${in2 ? "SAME SIGN (INSIDE)" : "OPPOSITE SIGN (OUTSIDE)"}</strong></div>
          <hr style="border:none;border-top:1px solid var(--border);margin:7px 0;">
          <div><strong>Probs 8.9 &amp; 8.12 (Intersection):</strong></div>
          <div>t<sub>i</sub> = −f(P₁) / [N·(P₂−P₁)] = ${fmt(-fP1, 2)} / ${fmt(denom, 2)} = <strong style="color:var(--accent)">${ti !== null ? fmt(ti, 3) : "∞ (Parallel)"}</strong></div>
          <div>${
            hitOnSeg
              ? `<span style="color:var(--emerald)">0 ≤ t<sub>i</sub> ≤ 1 → Segment PIERCES plane at ${fmtVec(hitPt)}!</span>`
              : `<span style="color:var(--amber)">t<sub>i</sub> outside [0, 1] → Finite segment does NOT cross the plane.</span>`
          }</div>
        </div>
      `;
      scene.render();
    }

    elP1x.addEventListener("input", () => { st.p1x = +elP1x.value; sync(); });
    elP2x.addEventListener("input", () => { st.p2x = +elP2x.value; sync(); });
    elTilt.addEventListener("input", () => { st.planeTilt = +elTilt.value; sync(); });
    sync();
  }

  /* ------------------------------------------------------------------------
     VISUAL EXAMPLE D: Parallel (Par) vs Perspective (Per) Projection Output
     (Sec 8.3 — Railroad Tracks & Equal-Sized Cubes at Near vs Far Depth)
     ------------------------------------------------------------------------ */
  function initParVsPerExample() {
    const cPar = document.getElementById("canvas-proj-par");
    const cPer = document.getElementById("canvas-proj-per");
    if (!cPar || !cPer) return;

    const st = { cubeDepth: 0.85, screenD: 0.45 };
    const elDepth = document.getElementById("proj-depth");
    const elD = document.getElementById("proj-d");
    const readout = document.getElementById("proj-readout");

    // Equal-sized cubes in normalized space: Near cube fixed at z=0.35, Far cube movable z=cubeDepth
    function makeCube(cx, cy, cz, s) {
      const h = s * 0.5;
      const v = [
        [cx - h, cy - h, cz - h], [cx + h, cy - h, cz - h], [cx + h, cy + h, cz - h], [cx - h, cy + h, cz - h],
        [cx - h, cy - h, cz + h], [cx + h, cy - h, cz + h], [cx + h, cy + h, cz + h], [cx - h, cy + h, cz + h],
      ];
      const e = [
        [0, 1], [1, 2], [2, 3], [3, 0],
        [4, 5], [5, 6], [6, 7], [7, 4],
        [0, 4], [1, 5], [2, 6], [3, 7],
      ];
      return { v, e };
    }

    function drawView(canvas, isPer) {
      const { ctx, w, h } = setup2DCanvas(canvas, 320);
      ctx.fillStyle = "#070c17";
      ctx.fillRect(0, 0, w, h);

      const scale = Math.min(w, h) * 0.38;
      const cx = w * 0.5;
      const cy = h * 0.56;

      const project = (pt) => {
        if (!isPer) {
          // Par: drops Z completely! (small elevation offset for clarity of tracks)
          return [cx + pt[0] * scale, cy - pt[1] * scale];
        } else {
          // Per: x' = d*x/z, y' = d*y/z
          const z = Math.max(0.12, pt[2]);
          return [cx + ((st.screenD * pt[0]) / z) * scale * 1.45, cy - ((st.screenD * pt[1]) / z) * scale * 1.45];
        }
      };

      const drawSeg = (a, b, col, width = 2) => {
        const pa = project(a);
        const pb = project(b);
        ctx.strokeStyle = col;
        ctx.lineWidth = width;
        ctx.beginPath();
        ctx.moveTo(pa[0], pa[1]);
        ctx.lineTo(pb[0], pb[1]);
        ctx.stroke();
      };

      // Horizon / Vanishing point in Perspective
      if (isPer) {
        const vp = [cx, cy];
        ctx.strokeStyle = "rgba(148,163,184,0.22)";
        ctx.setLineDash([4, 4]);
        ctx.beginPath();
        ctx.moveTo(0, cy);
        ctx.lineTo(w, cy);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.fillStyle = "#fbbf24";
        ctx.beginPath();
        ctx.arc(vp[0], vp[1], 4, 0, Math.PI * 2);
        ctx.fill();
        ctx.font = '700 11px "JetBrains Mono", sans-serif';
        ctx.fillText("Vanishing Point (0,0)", vp[0] + 8, vp[1] - 6);
      }

      // Railroad rails (y = -0.35, x = ±0.35, z from 0.25 to 1.0)
      drawSeg([-0.35, -0.35, 0.25], [-0.35, -0.35, 1.0], "#38bdf8", 2.4);
      drawSeg([0.35, -0.35, 0.25], [0.35, -0.35, 1.0], "#38bdf8", 2.4);
      for (let z = 0.28; z <= 1.0; z += 0.12) {
        drawSeg([-0.42, -0.35, z], [0.42, -0.35, z], "rgba(56,189,248,0.45)", 1.5);
      }

      // Near Cube (Left, z = 0.35) & Far Cube (Right, z = st.cubeDepth) — IDENTICAL 3D SIZE (0.24)
      const nearCube = makeCube(-0.32, 0.12, 0.35, 0.24);
      const farCube = makeCube(0.32, 0.12, st.cubeDepth, 0.24);

      for (const [i, j] of farCube.e) drawSeg(farCube.v[i], farCube.v[j], "#fbbf24", 2.2);
      for (const [i, j] of nearCube.e) drawSeg(nearCube.v[i], nearCube.v[j], "#34d399", 2.4);

      const pNearLbl = project([-0.32, 0.32, 0.35]);
      const pFarLbl = project([0.32, 0.32, st.cubeDepth]);
      ctx.font = '700 11px "JetBrains Mono", sans-serif';
      ctx.fillStyle = "#34d399";
      ctx.fillText("Near Cube (z=0.35)", pNearLbl[0] - 58, pNearLbl[1] - 6);
      ctx.fillStyle = "#fbbf24";
      ctx.fillText(`Far Cube (z=${fmt(st.cubeDepth, 2)})`, pFarLbl[0] - 46, pFarLbl[1] - 6);

      // Header label
      ctx.fillStyle = isPer ? "#a78bfa" : "#38bdf8";
      ctx.font = '800 13px "Inter", sans-serif';
      ctx.fillText(isPer ? "Perspective: Per (x' = d·x/z)" : "Parallel: Par (drops Z!)", 14, 24);
      ctx.fillStyle = "rgba(226,232,240,0.7)";
      ctx.font = '600 11px "JetBrains Mono", sans-serif';
      ctx.fillText(
        isPer ? "Parallel rails CONVERGE; far cube shrinks!" : "Both equal 3D cubes project to IDENTICAL size!",
        14,
        42
      );
    }

    function sync() {
      document.getElementById("proj-depth-val").textContent = fmt(st.cubeDepth, 2);
      document.getElementById("proj-d-val").textContent = fmt(st.screenD, 2);
      drawView(cPar, false);
      drawView(cPer, true);

      const ratio = (0.35 / st.cubeDepth) * 100;
      readout.innerHTML = `
        Both cubes have the <strong>exact same 3D size (0.24)</strong>!
        Under <strong>Par</strong>, Z is dropped (<span class="m">z → 0</span>), so the yellow cube stays <strong>100% the same size</strong> no matter how far back you slide it!
        Under <strong>Per</strong>, dividing by <span class="m">z</span> shrinks the yellow cube at <span class="m">z = ${fmt(st.cubeDepth, 2)}</span> to <strong>${fmt(ratio, 0)}%</strong> of the green cube's apparent width — and changing screen plane <span class="m">d = <span class="m"><i>c</i>′<sub><i>z</i></sub></span>/(<span class="m"><i>c</i>′<sub><i>z</i></sub></span>+b) = ${fmt(st.screenD, 2)}</span> acts like zooming the lens!
      `;
    }

    elDepth.addEventListener("input", () => { st.cubeDepth = +elDepth.value; sync(); });
    elD.addEventListener("input", () => { st.screenD = +elD.value; sync(); });
    window.addEventListener("resize", sync);
    sync();
  }

  /* ------------------------------------------------------------------------
     VISUAL EXAMPLE E: Worked Problem 8.2 — Unit Cube Projection & Fig 8-14
     (Shows exact textbook geometry: 3D rays + 2D (p,q)v plot + VP1 & VP2!)
     ------------------------------------------------------------------------ */
  function initProb82Example() {
    const c3d = document.getElementById("canvas-p82-3d");
    const c2d = document.getElementById("canvas-p82-2d");
    if (!c3d || !c2d) return;

    const s3 = Math.sqrt(3);
    // Exact textbook parameters from Prob. 8.2 / Prob. 7.9:
    const R0 = [1, 1, 0];
    const N = [s3 / 2, 0.5, 0];
    const Jq = [0, 0, 1];
    const Ip = [0.5, -s3 / 2, 0]; // N x Jq

    // Unit cube vertices A..H
    const cubeVerts = [
      { name: "A", p: [0, 0, 0] },
      { name: "B", p: [1, 0, 0] },
      { name: "C", p: [1, 1, 0] },
      { name: "D", p: [0, 1, 0] },
      { name: "E", p: [0, 0, 1] },
      { name: "F", p: [1, 0, 1] },
      { name: "G", p: [1, 1, 1] },
      { name: "H", p: [0, 1, 1] },
    ];
    const cubeEdges = [
      [0, 1], [1, 2], [2, 3], [3, 0],
      [4, 5], [5, 6], [6, 7], [7, 4],
      [0, 4], [1, 5], [2, 6], [3, 7],
    ];

    let selectedIdx = 0; // Highlighted vertex A..H
    let copDist = 2.0;   // Distance of C from view plane along +N (exact textbook: C=(2, 1+1/√3, 1/2)? Let's place C cleanly along +N from R0!)

    // Compute exact COP C matching Prob 8.2:
    // Let's verify: In Prob 8.2, C'(0,0) and H'(0,1) lie right ON the view plane (since C(1,1,0)=R0 and H(1,1,1)=R0+K!).
    // Wait: vertex C in unit cube is (1,1,0)=R0 and G(1,1,1) is on the view plane!
    // Check Prob 8.2 p.162: C'(1,1,0) -> (0,0)v and H'=(0,1)v! (In Schaum's cube ordering, C=(1,1,0) and G/H=(1,1,1)).
    // Let's compute C(a,b,c) from exact textbook p.162-163:
    // With C at (1 + copDist*N_x, 1 + copDist*N_y, 0.5):
    function getProjection() {
      // Exact COP along N from (1,1,0.5) so rays pierce view plane cleanly
      const C = [1 + copDist * N[0], 1 + copDist * N[1], 0.5];

      // Intersect ray C -> P with view plane (X - R0) . N = 0
      const projPoint = (P) => {
        const dir = V3.sub(P, C);
        const denom = V3.dot(dir, N);
        const t = V3.dot(V3.sub(R0, C), N) / denom;
        const W = V3.add(C, V3.scale(dir, t));
        // Exact Prob 8.2 equations: p = 2(x - 1), q = z (verify: (W - R0) . Ip and (W - R0) . Jq!)
        const pCoord = V3.dot(V3.sub(W, R0), Ip);
        const qCoord = V3.dot(V3.sub(W, R0), Jq);
        return { W, pq: [pCoord, qCoord] };
      };

      const projected = cubeVerts.map((v) => ({
        name: v.name,
        w3d: v.p,
        ...projPoint(v.p),
      }));

      // Vanishing points for X-axis edges (dir = [1,0,0]) and Y-axis edges (dir = [0,1,0]):
      // Ray from C in direction d hits view plane at t = (R0 - C).N / (d.N)
      const vpForDir = (d) => {
        const t = V3.dot(V3.sub(R0, C), N) / V3.dot(d, N);
        const W = V3.add(C, V3.scale(d, t));
        return { W, pq: [V3.dot(V3.sub(W, R0), Ip), V3.dot(V3.sub(W, R0), Jq)] };
      };
      const VP1 = vpForDir([-1, 0, 0]); // X-parallel edges vanish here
      const VP2 = vpForDir([0, -1, 0]); // Y-parallel edges vanish here

      return { C, projected, VP1, VP2 };
    }

    const scene3d = new Scene3D(c3d, {
      yaw: 0.72,
      pitch: 0.42,
      dist: 6.2,
      target: [0.85, 0.7, 0.45],
      onRender(s) {
        s.drawGrid(3, 1, 0);
        s.drawAxes(1.6, ["X", "Y", "Z (U=K)"], [0, 0, 0]);

        const { C, projected } = getProjection();

        // Draw view plane patch passing through R0(1,1,0)
        const c0 = V3.add(V3.add(R0, V3.scale(Ip, -1.6)), V3.scale(Jq, -0.35));
        const c1 = V3.add(V3.add(R0, V3.scale(Ip, 1.5)), V3.scale(Jq, -0.35));
        const c2 = V3.add(V3.add(R0, V3.scale(Ip, 1.5)), V3.scale(Jq, 1.5));
        const c3 = V3.add(V3.add(R0, V3.scale(Ip, -1.6)), V3.scale(Jq, 1.5));
        s.addPoly([c0, c1, c2, c3], {
          fill: "rgba(56,189,248,0.14)",
          stroke: "#38bdf8",
          width: 1.8,
        });

        // Draw basis Ip, Jq, N at R0
        s.addArrow(R0, V3.add(R0, V3.scale(Ip, 0.9)), { color: "#34d399", width: 2.2, label: "Ip" });
        s.addArrow(R0, V3.add(R0, V3.scale(Jq, 0.9)), { color: "#fbbf24", width: 2.2, label: "Jq=K" });
        s.addArrow(R0, V3.add(R0, V3.scale(N, 0.9)), { color: "#a78bfa", width: 2.2, label: "N" });

        // Original 3D Unit Cube (emerald)
        for (const [i, j] of cubeEdges) {
          s.addLine(cubeVerts[i].p, cubeVerts[j].p, { color: "#34d399", width: 2 });
        }

        // Projected flat cube ON the view plane (cyan)
        for (const [i, j] of cubeEdges) {
          s.addLine(projected[i].W, projected[j].W, { color: "#38bdf8", width: 2.4 });
        }

        // Rays from COP C to all vertices (highlight selected vertex!)
        projected.forEach((pv, i) => {
          const sel = i === selectedIdx;
          s.addLine(C, pv.w3d, {
            color: sel ? "#fbbf24" : "rgba(251,113,133,0.22)",
            width: sel ? 2.4 : 1,
            dash: sel ? null : [3, 3],
          });
          if (sel) {
            s.addPoint(pv.w3d, { color: "#fbbf24", r: 6, label: `${pv.name} (3D)` });
            s.addPoint(pv.W, { color: "#38bdf8", r: 6, label: `${pv.name}' (on plane)` });
          }
        });

        s.addPoint(C, { color: "#fb7185", r: 6, label: "C (COP)" });
      },
    });

    function draw2DPlot() {
      const { ctx, w, h } = setup2DCanvas(c2d, 360);
      ctx.fillStyle = "#070c17";
      ctx.fillRect(0, 0, w, h);

      const { projected, VP1, VP2 } = getProjection();

      // Determine bounds covering cube + vanishing points gracefully
      const scale = Math.min(w / 5.2, h / 2.2);
      const ox = w * 0.55;
      const oy = h * 0.72;
      const to2 = ([p, q]) => [ox + p * scale, oy - q * scale];

      // p and q axes on the view plane
      ctx.strokeStyle = "rgba(148,163,184,0.25)";
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(16, oy); ctx.lineTo(w - 16, oy);
      ctx.moveTo(ox, 28); ctx.lineTo(ox, h - 16);
      ctx.stroke();

      ctx.fillStyle = "#34d399";
      ctx.font = '700 11px "JetBrains Mono", sans-serif';
      ctx.fillText("+p (Ip)", w - 58, oy - 6);
      ctx.fillStyle = "#fbbf24";
      ctx.fillText("+q (Jq)", ox + 6, 40);

      // Dashed perspective convergence lines to VP1 and VP2 (just like Fig. 8-14!)
      const pVP1 = to2(VP1.pq);
      const pVP2 = to2(VP2.pq);
      const drawConv = (idx, vpPx, col) => {
        const pt = to2(projected[idx].pq);
        ctx.strokeStyle = col;
        ctx.lineWidth = 1.1;
        ctx.setLineDash([4, 4]);
        ctx.beginPath();
        ctx.moveTo(pt[0], pt[1]);
        ctx.lineTo(vpPx[0], vpPx[1]);
        ctx.stroke();
        ctx.setLineDash([]);
      };
      // Edges along X (C->D, G->H, B->A, F->E) converge to VP1
      [2, 6, 1, 5].forEach((i) => drawConv(i, pVP1, "rgba(167,139,250,0.45)"));
      // Edges along Y (C->B, G->F, D->A, H->E) converge to VP2
      [2, 6, 3, 7].forEach((i) => drawConv(i, pVP2, "rgba(251,113,133,0.45)"));

      // Projected 2D Cube edges
      for (const [i, j] of cubeEdges) {
        const pa = to2(projected[i].pq);
        const pb = to2(projected[j].pq);
        ctx.strokeStyle = "#38bdf8";
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.moveTo(pa[0], pa[1]);
        ctx.lineTo(pb[0], pb[1]);
        ctx.stroke();
      }

      // Draw vertices A'..H'
      projected.forEach((pv, i) => {
        const pt = to2(pv.pq);
        const sel = i === selectedIdx;
        ctx.fillStyle = sel ? "#fbbf24" : "#f8fafc";
        ctx.beginPath();
        ctx.arc(pt[0], pt[1], sel ? 6 : 3.8, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = sel ? "#fbbf24" : "#e2e8f0";
        ctx.fillText(`${pv.name}'`, pt[0] + 6, pt[1] - 5);
      });

      // Draw VP1 & VP2
      const drawVP = (px, lbl, col) => {
        if (px[0] > 8 && px[0] < w - 8 && px[1] > 8 && px[1] < h - 8) {
          ctx.fillStyle = col;
          ctx.beginPath();
          ctx.arc(px[0], px[1], 5, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillText(lbl, px[0] - 12, px[1] - 10);
        }
      };
      drawVP(pVP1, "VP₁", "#a78bfa");
      drawVP(pVP2, "VP₂", "#fb7185");

      ctx.fillStyle = "#e2e8f0";
      ctx.font = '700 12px "Inter", sans-serif';
      ctx.fillText("2D View Plane Plot (p, q)v — Fig. 8-14", 12, 22);
    }

    const chipsEl = document.getElementById("p82-chips");
    const elDist = document.getElementById("p82-dist");
    const readout = document.getElementById("p82-readout");

    function sync() {
      document.getElementById("p82-dist-val").textContent = fmt(copDist, 2);
      chipsEl.innerHTML = cubeVerts
        .map(
          (v, i) =>
            `<button class="vertex-chip ${i === selectedIdx ? "active" : ""}" data-vi="${i}">${v.name}</button>`
        )
        .join("");
      chipsEl.querySelectorAll(".vertex-chip").forEach((b) => {
        b.addEventListener("click", () => {
          selectedIdx = +b.dataset.vi;
          sync();
        });
      });

      const { projected, VP1, VP2 } = getProjection();
      const pv = projected[selectedIdx];
      readout.innerHTML = `
        <div class="readout-mono">
          <div>Selected Vertex <strong>${pv.name}</strong> in 3D WCS: <span class="m">${fmtVec(pv.w3d)}</span></div>
          <div>1. Projected onto View Plane (3D): <span class="m">${pv.name}' = ${fmtVec(pv.W)}<sub>w</sub></span></div>
          <div>2. Inverse Prob. 8.1 (<span class="m">p = 2(x−1), q = z</span>): <strong style="color:var(--amber)">${pv.name}'(${fmt(pv.pq[0], 2)}, ${fmt(pv.pq[1], 2)})<sub>v</sub></strong></div>
          <div style="margin-top:5px;color:var(--text-muted);">
            Two-Point Perspective Vanishing Points: <code>VP₁(${fmt(VP1.pq[0], 2)}, ${fmt(VP1.pq[1], 2)})</code> &amp; <code>VP₂(${fmt(VP2.pq[0], 2)}, ${fmt(VP2.pq[1], 2)})</code>
          </div>
        </div>
      `;
      scene3d.render();
      draw2DPlot();
    }

    elDist.addEventListener("input", () => { copDist = +elDist.value; sync(); });
    window.addEventListener("resize", draw2DPlot);
    sync();
  }

  /* ------------------------------------------------------------------------
     VISUAL EXAMPLE 1.2: Up Vector U — Pick ANY U (I, J, K, Tilted) & ANY Aim N!
     Shows BOTH the 3D world + camera frame AND the live 2D Photo Output!
     ------------------------------------------------------------------------ */
  function initUpVectorLab() {
    const c3d = document.getElementById("canvas-up-3d");
    const cPhoto = document.getElementById("canvas-up-photo");
    if (!c3d || !cPhoto) return;

    const st = {
      uPreset: "J",     // "I" | "J" | "K" | "TILT"
      aimPreset: "front", // "front" (-K) | "down" (-J) | "side" (-I) | "diag" | "custom"
      rollDeg: 0,       // extra roll around N!
      pitchDeg: 0,      // 0° = level, 90° = straight down (-J)
      yawDeg: 0,        // 0° = from +Z looking -K, 90° = from +X looking -I
    };

    const elRoll = document.getElementById("up-roll");
    const elPitch = document.getElementById("up-pitch");
    const elYaw = document.getElementById("up-yaw");
    const readout = document.getElementById("up-readout");

    const uBtns = {
      I: document.getElementById("up-u-i"),
      J: document.getElementById("up-u-j"),
      K: document.getElementById("up-u-k"),
      TILT: document.getElementById("up-u-tilt"),
    };
    const aimBtns = {
      front: document.getElementById("up-aim-front"),
      down: document.getElementById("up-aim-down"),
      side: document.getElementById("up-aim-side"),
      diag: document.getElementById("up-aim-diag"),
    };

    // Recognizable 3D House + Door + Chimney + Sun centered at (0, 0, 0)
    const houseVerts = [
      [-0.75, 0, -0.65], [0.75, 0, -0.65], [0.75, 0, 0.65], [-0.75, 0, 0.65],
      [-0.75, 0.9, -0.65], [0.75, 0.9, -0.65], [0.75, 0.9, 0.65], [-0.75, 0.9, 0.65],
      [0, 1.55, -0.65], [0, 1.55, 0.65],
      [-0.2, 0, 0.65], [0.2, 0, 0.65], [0.2, 0.55, 0.65], [-0.2, 0.55, 0.65],
      [0.35, 1.25, -0.15], [0.55, 1.25, -0.15], [0.55, 1.75, -0.15], [0.35, 1.75, -0.15],
    ];
    const houseEdges = [
      [0, 1], [1, 2], [2, 3], [3, 0],
      [4, 5], [5, 6], [6, 7], [7, 4],
      [0, 4], [1, 5], [2, 6], [3, 7],
      [4, 8], [5, 8], [7, 9], [6, 9], [8, 9],
      [10, 13], [13, 12], [12, 11],
      [14, 17], [17, 16], [16, 15],
    ];
    const sunPos = [1.45, 2.05, -0.8];

    function rotateVecAroundAxis(v, axis, deg) {
      if (Math.abs(deg) < 1e-4) return v;
      const rad = (deg * Math.PI) / 180;
      const k = V3.norm(axis);
      const c = Math.cos(rad);
      const s = Math.sin(rad);
      // Rodrigues rotation formula: v*c + (k x v)*s + k*(k.v)*(1-c)
      const kxv = V3.cross(k, v);
      const kdv = V3.dot(k, v);
      return [
        v[0] * c + kxv[0] * s + k[0] * kdv * (1 - c),
        v[1] * c + kxv[1] * s + k[1] * kdv * (1 - c),
        v[2] * c + kxv[2] * s + k[2] * kdv * (1 - c),
      ];
    }

    function computeCamera() {
      const target = [0, 0.65, 0];
      const pitch = (st.pitchDeg * Math.PI) / 180;
      const yaw = (st.yawDeg * Math.PI) / 180;
      const dist = 3.8;
      // Camera position C orbits house by yaw & pitch
      const C = [
        target[0] + dist * Math.cos(pitch) * Math.sin(yaw),
        target[1] + dist * Math.sin(pitch),
        target[2] + dist * Math.cos(pitch) * Math.cos(yaw),
      ];
      // View normal N points FROM camera C TOWARD house target (+depth)
      const N = V3.norm(V3.sub(target, C));

      // Base chosen Up Vector U (user can literally pick I, J, K, or Tilted!)
      let baseU;
      if (st.uPreset === "I") baseU = [1, 0, 0];
      else if (st.uPreset === "K") baseU = [0, 0, 1];
      else if (st.uPreset === "TILT") baseU = V3.norm([0.6, 0.8, 0]);
      else baseU = [0, 1, 0];

      // Apply optional roll rotation of U around aim vector N!
      const U = V3.norm(rotateVecAroundAxis(baseU, N, st.rollDeg));

      const ndotu = V3.dot(N, U);
      const Uq = V3.sub(U, V3.scale(N, ndotu));
      const uqLen = V3.len(Uq);
      const crashed = uqLen < 0.035;
      const Jq = crashed ? [0, 0, 0] : V3.scale(Uq, 1 / uqLen);
      const Ip = crashed ? [0, 0, 0] : V3.norm(V3.cross(N, Jq));

      return { C, target, N, U, ndotu, Uq, uqLen, Jq, Ip, crashed };
    }

    const scene3d = new Scene3D(c3d, {
      yaw: 0.72,
      pitch: 0.36,
      dist: 8.8,
      target: [0, 0.8, 0.2],
      onRender(s) {
        s.drawGrid(3, 1, 0);
        // Clear labeled World Axes I, J, K!
        s.drawAxes(1.75, ["+X (I)", "+Y (J)", "+Z (K)"], [-2.4, 0, -2.4]);

        // Draw House + Sun
        for (const [i, j] of houseEdges) {
          const isDoor = i >= 10 && i <= 13;
          s.addLine(houseVerts[i], houseVerts[j], {
            color: isDoor ? "#fbbf24" : "#34d399",
            width: isDoor ? 2.4 : 2.1,
          });
        }
        s.addPoint(sunPos, { color: "#fbbf24", r: 7, label: "Sun" });

        const cam = computeCamera();
        s.addPoint(cam.C, { color: "#fb7185", r: 5.5, label: "Camera C" });
        s.addLine(cam.C, cam.target, { color: "rgba(167,139,250,0.45)", dash: [5, 4], width: 1.5 });

        // Aim vector N
        s.addArrow(cam.C, V3.add(cam.C, V3.scale(cam.N, 1.35)), {
          color: "#a78bfa",
          width: 2.8,
          label: "N (Aim)",
        });

        // Chosen Up vector U (white dashed)
        const tipU = V3.add(cam.C, V3.scale(cam.U, 1.6));
        s.addArrow(cam.C, tipU, {
          color: "#f8fafc",
          width: 2.6,
          dash: [5, 3],
          label: `U=${st.uPreset}`,
        });

        // Draw 3D camera frame with GOLD top edge (+q)
        const R0 = V3.add(cam.C, V3.scale(cam.N, 0.9));
        if (!cam.crashed) {
          const hw = 0.72;
          const hh = 0.5;
          const c0 = V3.add(V3.add(R0, V3.scale(cam.Ip, -hw)), V3.scale(cam.Jq, -hh));
          const c1 = V3.add(V3.add(R0, V3.scale(cam.Ip, hw)), V3.scale(cam.Jq, -hh));
          const c2 = V3.add(V3.add(R0, V3.scale(cam.Ip, hw)), V3.scale(cam.Jq, hh));
          const c3 = V3.add(V3.add(R0, V3.scale(cam.Ip, -hw)), V3.scale(cam.Jq, hh));

          s.addPoly([c0, c1, c2, c3], {
            fill: "rgba(56,189,248,0.16)",
            stroke: "#38bdf8",
            width: 1.8,
          });
          s.addLine(c3, c2, { color: "#fbbf24", width: 4.5 });

          // Shadow arrow Uq (gold)
          const tipUq = V3.add(cam.C, V3.scale(cam.Uq, 1.6));
          s.addArrow(cam.C, tipUq, {
            color: "#fbbf24",
            width: 3.2,
            label: `Uq (len=${fmt(cam.uqLen, 2)})`,
          });
          s.addArrow(R0, V3.add(R0, V3.scale(cam.Ip, 0.85)), {
            color: "#34d399",
            width: 2.2,
            label: "+p",
          });
          s.addLine(tipU, tipUq, { color: "#fb7185", width: 1.6, dash: [3, 3] });
        } else {
          s.addPoint(cam.C, { color: "#fb7185", r: 9, label: "💥 U ∥ N → Uq = 0!" });
        }
      },
    });

    function renderPhoto() {
      const { ctx, w, h } = setup2DCanvas(cPhoto, 360);
      ctx.fillStyle = "#070c17";
      ctx.fillRect(0, 0, w, h);

      const cam = computeCamera();
      const pad = 26;
      const pw = w - pad * 2;
      const ph = h - 72;
      const ox = pad;
      const oy = 42;

      ctx.strokeStyle = cam.crashed ? "#fb7185" : "#38bdf8";
      ctx.lineWidth = 2.2;
      ctx.strokeRect(ox, oy, pw, ph);

      ctx.fillStyle = cam.crashed ? "#fb7185" : "#fbbf24";
      ctx.fillRect(ox, oy - 3, pw, 6);

      ctx.font = '800 12px "Inter", sans-serif';
      ctx.fillStyle = cam.crashed ? "#fb7185" : "#fbbf24";
      ctx.fillText(
        cam.crashed ? "💥 CAMERA CRASHED (U is parallel to N!)" : `📸 Live Photo — Top of Screen (+q) follows U = ${st.uPreset}`,
        ox,
        24
      );

      if (cam.crashed) {
        ctx.fillStyle = "rgba(251,113,133,0.12)";
        ctx.fillRect(ox, oy, pw, ph);
        ctx.fillStyle = "#fb7185";
        ctx.font = '800 18px "JetBrains Mono", sans-serif';
        ctx.textAlign = "center";
        ctx.fillText("DIVIDE BY ZERO (0 / 0)!", ox + pw * 0.5, oy + ph * 0.40);
        ctx.fillStyle = "#e2e8f0";
        ctx.font = '600 12px "Inter", sans-serif';
        ctx.fillText(`N = ${fmtVec(cam.N)}  and  U = ${fmtVec(cam.U)}`, ox + pw * 0.5, oy + ph * 0.53);
        ctx.fillText("They point along the SAME line → Uq = (0, 0, 0)!", ox + pw * 0.5, oy + ph * 0.64);
        ctx.fillStyle = "#34d399";
        ctx.fillText("Click a DIFFERENT Up vector (I, J, or K) below to fix!", ox + pw * 0.5, oy + ph * 0.78);
        ctx.textAlign = "left";
        return;
      }

      ctx.save();
      ctx.beginPath();
      ctx.rect(ox, oy, pw, ph);
      ctx.clip();

      const proj = (pt) => {
        const d = V3.sub(pt, cam.C);
        const x = V3.dot(d, cam.Ip);
        const y = V3.dot(d, cam.Jq);
        const z = V3.dot(d, cam.N);
        if (z < 0.2) return null;
        const focal = Math.min(pw, ph) * 0.85;
        return [ox + pw * 0.5 + (x / z) * focal, oy + ph * 0.5 - (y / z) * focal];
      };

      // Ground grid
      ctx.strokeStyle = "rgba(148,163,184,0.22)";
      ctx.lineWidth = 1;
      for (let i = -3; i <= 3; i++) {
        const a1 = proj([i, 0, -3]), b1 = proj([i, 0, 3]);
        if (a1 && b1) { ctx.beginPath(); ctx.moveTo(a1[0], a1[1]); ctx.lineTo(b1[0], b1[1]); ctx.stroke(); }
        const a2 = proj([-3, 0, i]), b2 = proj([3, 0, i]);
        if (a2 && b2) { ctx.beginPath(); ctx.moveTo(a2[0], a2[1]); ctx.lineTo(b2[0], b2[1]); ctx.stroke(); }
      }

      // House
      for (const [i, j] of houseEdges) {
        const pa = proj(houseVerts[i]);
        const pb = proj(houseVerts[j]);
        if (!pa || !pb) continue;
        const isDoor = i >= 10 && i <= 13;
        ctx.strokeStyle = isDoor ? "#fbbf24" : "#34d399";
        ctx.lineWidth = isDoor ? 3 : 2.5;
        ctx.beginPath();
        ctx.moveTo(pa[0], pa[1]);
        ctx.lineTo(pb[0], pb[1]);
        ctx.stroke();
      }

      // Sun
      const pSun = proj(sunPos);
      if (pSun) {
        ctx.fillStyle = "#fbbf24";
        ctx.beginPath();
        ctx.arc(pSun[0], pSun[1], 10, 0, Math.PI * 2);
        ctx.fill();
        ctx.font = '700 10px "JetBrains Mono", sans-serif';
        ctx.fillText("SUN", pSun[0] + 13, pSun[1] + 4);
      }

      ctx.fillStyle = "rgba(251,191,36,0.9)";
      ctx.font = '700 10.5px "JetBrains Mono", sans-serif';
      ctx.fillText(`▲ +q (Top = ${fmtVec(cam.Jq)})`, ox + 8, oy + 18);
      ctx.fillStyle = "rgba(52,211,153,0.9)";
      ctx.fillText("+p (Right) ▶", ox + pw - 86, oy + ph - 10);

      ctx.restore();
    }

    function sync() {
      elRoll.value = st.rollDeg;
      elPitch.value = st.pitchDeg;
      elYaw.value = st.yawDeg;
      document.getElementById("up-roll-val").textContent = `${st.rollDeg}°`;
      document.getElementById("up-pitch-val").textContent = `${st.pitchDeg}°`;
      document.getElementById("up-yaw-val").textContent = `${st.yawDeg}°`;

      Object.entries(uBtns).forEach(([k, b]) => b && b.classList.toggle("active-tab", st.uPreset === k));
      Object.entries(aimBtns).forEach(([k, b]) => b && b.classList.toggle("active-tab", st.aimPreset === k));

      const cam = computeCamera();
      if (cam.crashed) {
        readout.innerHTML = `<span style="color:var(--coral)"><strong>💥 CRASH! U is parallel to N!</strong></span>
          <span class="m">N = ${fmtVec(cam.N)}</span> and <span class="m">U = ${fmtVec(cam.U)}</span> lie on the exact same line, so <span class="m">N·U = ${fmt(cam.ndotu, 2)}</span> and <span class="m">U<sub>q</sub> = U − (N·U)N = (0, 0, 0)</span> → <strong><span class="m">J<sub>q</sub> = 0/0</span></strong>!<br>
          <strong>Try clicking a different Up Vector button in Step A</strong> (e.g. if <span class="m">N = −K</span>, pick <span class="m">U = J</span> or <span class="m">U = I</span> instead of <span class="m">K</span>!) and watch the photo come right back!`;
      } else {
        readout.innerHTML = `<div class="readout-mono">
          <div>Aim <strong>N</strong> = ${fmtVec(cam.N)} | Chosen <strong>U</strong> = ${fmtVec(cam.U)} | <strong>N·U</strong> = ${fmt(cam.ndotu, 2)}</div>
          <div>Resulting Screen Top <strong>Jq</strong> = <strong style="color:var(--amber)">${fmtVec(cam.Jq)}</strong> (<span class="m">|U<sub>q</sub>| = ${fmt(cam.uqLen, 2)}</span>)</div>
        </div>
        <div style="margin-top:6px;font-size:0.83rem;">
          <strong>Try this 3-click experiment:</strong> Keep <em>Front (N = −K)</em> and click <strong>U = J</strong> (upright) → <strong>U = I</strong> (90° sideways!) → <strong>U = K</strong> (💥 CRASH!).
          Then switch to <em>Top-Down (N = −J)</em> and click <strong>U = J</strong> (💥 CRASH!) → <strong>U = K</strong> (✓ clean map!).
        </div>`;
      }

      scene3d.render();
      renderPhoto();
    }

    uBtns.I.addEventListener("click", () => { st.uPreset = "I"; st.rollDeg = 0; sync(); });
    uBtns.J.addEventListener("click", () => { st.uPreset = "J"; st.rollDeg = 0; sync(); });
    uBtns.K.addEventListener("click", () => { st.uPreset = "K"; st.rollDeg = 0; sync(); });
    uBtns.TILT.addEventListener("click", () => { st.uPreset = "TILT"; st.rollDeg = 0; sync(); });

    aimBtns.front.addEventListener("click", () => { st.aimPreset = "front"; st.pitchDeg = 0; st.yawDeg = 0; sync(); });
    aimBtns.down.addEventListener("click", () => { st.aimPreset = "down"; st.pitchDeg = 90; st.yawDeg = 0; sync(); });
    aimBtns.side.addEventListener("click", () => { st.aimPreset = "side"; st.pitchDeg = 0; st.yawDeg = 90; sync(); });
    aimBtns.diag.addEventListener("click", () => { st.aimPreset = "diag"; st.pitchDeg = 32; st.yawDeg = 40; sync(); });

    elRoll.addEventListener("input", () => { st.rollDeg = +elRoll.value; sync(); });
    elPitch.addEventListener("input", () => { st.aimPreset = "custom"; st.pitchDeg = +elPitch.value; sync(); });
    elYaw.addEventListener("input", () => { st.aimPreset = "custom"; st.yawDeg = +elYaw.value; sync(); });

    window.addEventListener("resize", renderPhoto);
    sync();
  }

  document.addEventListener("DOMContentLoaded", () => {
    initUpVectorLab();
    initHandednessExample();
    initAnomalyExample();
    initPlaneTestExample();
    initParVsPerExample();
    initProb82Example();
  });
})();
