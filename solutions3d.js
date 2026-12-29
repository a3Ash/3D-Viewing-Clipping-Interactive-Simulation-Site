/* ==========================================================================
   Chapter 8 Interactive 3D Figures for Solved & Supplementary Problems
   Problems 8.1, 8.3, 8.4, 8.5, 8.6, 8.7, 8.8, 8.9, 8.10, 8.11, 8.12
   (Problem 8.2 uses the dedicated dual-view Visual Example E directly above!)
   All canvases use CG3D.Scene3D → drag to orbit, scroll to zoom, synced
   global Labels ON/OFF switch, and auto-resize when <details> opens!
   ========================================================================== */

(function () {
  "use strict";

  const { V3, Scene3D } = window.CG3D;

  function makeSolScene(id, opts) {
    const canvas = document.getElementById(id);
    if (!canvas) return null;
    const scene = new Scene3D(canvas, opts);
    // Auto-resize & repaint whenever parent <details> accordion is opened!
    const details = canvas.closest && canvas.closest("details");
    if (details) {
      details.addEventListener("toggle", () => {
        if (details.open) {
          requestAnimationFrame(() => scene.resize());
        }
      });
    }
    return scene;
  }

  function initSolutionFigures() {
    /* ----------------------------------------------------------------------
       Prob 8.1 — Fig 8-13: W = R + p*Ip + q*Jq
       ---------------------------------------------------------------------- */
    makeSolScene("canvas-sol-81", {
      yaw: 0.56,
      pitch: 0.36,
      dist: 6.4,
      target: [0.6, 0.5, 0.3],
      onRender(s) {
        s.drawGrid(2, 1, 0);
        s.drawAxes(1.6, ["X (I)", "Y (J)", "Z (K)"], [0, 0, 0], [
          "rgba(251,113,133,0.55)",
          "rgba(52,211,153,0.55)",
          "rgba(56,189,248,0.55)",
        ]);
        const R0 = [0.7, 0.5, 0.4];
        const N = V3.norm([-0.35, 0.2, -0.91]);
        const Jq = V3.norm(V3.sub([0, 1, 0], V3.scale(N, V3.dot(N, [0, 1, 0]))));
        const Ip = V3.norm(V3.cross(N, Jq));

        // View plane patch
        const hw = 1.4, hh = 1.1;
        const c0 = V3.add(V3.add(R0, V3.scale(Ip, -0.4)), V3.scale(Jq, -0.35));
        const c1 = V3.add(V3.add(R0, V3.scale(Ip, hw)), V3.scale(Jq, -0.35));
        const c2 = V3.add(V3.add(R0, V3.scale(Ip, hw)), V3.scale(Jq, hh));
        const c3 = V3.add(V3.add(R0, V3.scale(Ip, -0.4)), V3.scale(Jq, hh));
        s.addPoly([c0, c1, c2, c3], { fill: "rgba(56,189,248,0.14)", stroke: "#38bdf8", width: 1.7 });

        const p = 0.95, q = 0.75;
        const stepP = V3.add(R0, V3.scale(Ip, p));
        const P = V3.add(stepP, V3.scale(Jq, q));

        // Position vectors R, V, W
        s.addArrow([0, 0, 0], R0, { color: "#cbd5e1", width: 2.3, label: "R" });
        s.addArrow(R0, stepP, { color: "#34d399", width: 2.6, label: "p·I_p" });
        s.addArrow(stepP, P, { color: "#fbbf24", width: 2.6, label: "q·J_q" });
        s.addArrow(R0, P, { color: "#38bdf8", width: 1.8, dash: [4, 3], label: "V" });
        s.addArrow([0, 0, 0], P, { color: "#fb7185", width: 2.8, label: "W = R + V" });
        s.addPoint(R0, { color: "#f8fafc", r: 4.5, label: "R_0" });
        s.addPoint(P, { color: "#fb7185", r: 5.5, label: "P(p,q)_v" });
      },
    });

    /* ----------------------------------------------------------------------
       Prob 8.3 — Fig 8-3(a)/(c): WCS [I,J,K] -> VCS [Ip,Jq,N] via T_wv
       ---------------------------------------------------------------------- */
    makeSolScene("canvas-sol-83", {
      yaw: 0.65,
      pitch: 0.35,
      dist: 6.8,
      target: [0.6, 0.5, 0.3],
      onRender(s) {
        s.drawGrid(3, 1, -0.6);
        // Right-handed World axes at origin
        s.drawAxes(1.6, ["I (+X_w)", "J (+Y_w)", "K (+Z_w)"], [0, 0, 0]);
        s.addPoint([0, 0, 0], { color: "#f8fafc", r: 4, label: "O_w" });

        // Tilted Left-handed View Plane System at R0
        const R0 = [1.3, 0.85, 0.6];
        const N = V3.norm([-0.4, 0.25, -0.88]);
        const Jq = V3.norm(V3.sub([0.25, 0.96, 0], V3.scale(N, V3.dot(N, [0.25, 0.96, 0]))));
        const Ip = V3.norm(V3.cross(N, Jq));

        const hw = 0.85, hh = 0.65;
        s.addPoly([
          V3.add(V3.add(R0, V3.scale(Ip, -hw)), V3.scale(Jq, -hh)),
          V3.add(V3.add(R0, V3.scale(Ip, hw)), V3.scale(Jq, -hh)),
          V3.add(V3.add(R0, V3.scale(Ip, hw)), V3.scale(Jq, hh)),
          V3.add(V3.add(R0, V3.scale(Ip, -hw)), V3.scale(Jq, hh)),
        ], { fill: "rgba(167,139,250,0.14)", stroke: "#a78bfa", width: 1.7 });

        s.addArrow(R0, V3.add(R0, V3.scale(Ip, 1.3)), { color: "#34d399", width: 2.7, label: "I_p" });
        s.addArrow(R0, V3.add(R0, V3.scale(Jq, 1.3)), { color: "#fbbf24", width: 2.7, label: "J_q" });
        s.addArrow(R0, V3.add(R0, V3.scale(N, 1.35)), { color: "#a78bfa", width: 2.7, label: "N" });
        s.addPoint(R0, { color: "#f8fafc", r: 4.5, label: "R_0" });

        // Dashed translation vector T_{-R0} from R0 back to origin
        s.addArrow(R0, [0.1, 0.08, 0.05], { color: "#38bdf8", width: 2, dash: [5, 4], label: "T_{-R0}" });
      },
    });

    /* ----------------------------------------------------------------------
       Prob 8.4 — Fig 8-8: 6 Planes of General Parallel View Volume
       ---------------------------------------------------------------------- */
    makeSolScene("canvas-sol-84", {
      yaw: 0.72,
      pitch: 0.36,
      dist: 7.4,
      target: [0.2, 0.1, 0.7],
      leftHandedDisplay: true,
      onRender(s) {
        s.drawAxes(1.4, ["I_p", "J_q", "N"], [0, 0, 0], ["#34d399", "#fbbf24", "#a78bfa"]);
        const V = [0.42, 0.22, 1.0];
        const f = -0.35, b = 1.95;
        const win = [[-0.8, -0.55, 0], [0.8, -0.55, 0], [0.8, 0.55, 0], [-0.8, 0.55, 0]];
        const front = win.map((p) => V3.add(p, V3.scale(V, f)));
        const back = win.map((p) => V3.add(p, V3.scale(V, b)));

        // View plane window
        s.addPoly(win, { fill: "rgba(56,189,248,0.16)", stroke: "#38bdf8", width: 2 });
        s.addPoint(win[0], { color: "#38bdf8", r: 4, label: "L" });
        s.addPoint(win[2], { color: "#38bdf8", r: 4, label: "R" });

        // Oblique box
        s.addBox([...front, ...back], {
          fill: "rgba(167,139,250,0.09)",
          frontFill: "rgba(52,211,153,0.22)",
          backFill: "rgba(251,191,36,0.18)",
          stroke: "#a78bfa",
          width: 1.7,
        });
        s.addPoint(front[0], { color: "#34d399", r: 4.5, label: "L_f" });
        s.addPoint(front[2], { color: "#34d399", r: 4.5, label: "R_f" });
        s.addPoint([0, 0, f], { color: "#34d399", r: 4, label: "P_f" });
        s.addPoint([0, 0, b], { color: "#fbbf24", r: 4, label: "P_b" });
        s.addArrow([-0.2, -0.1, -1.5], V3.add([-0.2, -0.1, -1.5], V3.scale(V3.norm(V), 1.2)), {
          color: "#fb7185",
          width: 2.8,
          label: "V (DOP)",
        });
      },
    });

    /* ----------------------------------------------------------------------
       Prob 8.5 — Fig 8-9: Canonical Parallel Unit Cube [0,1]^3 + View Plane
       ---------------------------------------------------------------------- */
    makeSolScene("canvas-sol-85", {
      yaw: 0.66,
      pitch: 0.36,
      dist: 4.1,
      target: [0.5, 0.5, 0.5],
      leftHandedDisplay: true,
      onRender(s) {
        s.drawAxes(1.45, ["X", "Y", "Z (DOP = K)"], [0, 0, 0]);
        // Faint pre-shear oblique outline
        const skew = [
          [0, 0, 0], [1, 0, 0], [1, 1, 0], [0, 1, 0],
          [0.45, 0.25, 1], [1.45, 0.25, 1], [1.45, 1.25, 1], [0.45, 1.25, 1],
        ];
        s.addBox(skew, { fill: "rgba(251,113,133,0.04)", stroke: "rgba(251,113,133,0.35)", width: 1.1 });

        // Canonical Unit Cube [0,1]^3
        const cube = [
          [0, 0, 0], [1, 0, 0], [1, 1, 0], [0, 1, 0],
          [0, 0, 1], [1, 0, 1], [1, 1, 1], [0, 1, 1],
        ];
        s.addBox(cube, {
          fill: "rgba(56,189,248,0.12)",
          frontFill: "rgba(52,211,153,0.22)",
          backFill: "rgba(251,191,36,0.2)",
          stroke: "#38bdf8",
          width: 2,
        });
        // Transformed view plane z = -f/(b-f) = 0.35
        const zvp = 0.35;
        s.addPoly([[0, 0, zvp], [1, 0, zvp], [1, 1, zvp], [0, 1, zvp]], {
          fill: "rgba(167,139,250,0.16)",
          stroke: "#a78bfa",
          width: 1.8,
        });
        s.addLabel([1, 0.5, zvp], "View Plane z = −f/(b−f)", { color: "#a78bfa" });
        s.addPoint([0, 0, 0], { color: "#34d399", r: 4.5, label: "L'_f → (0,0,0)" });
        s.addPoint([1, 1, 1], { color: "#fbbf24", r: 4.5, label: "(1,1,1)" });
      },
    });

    /* ----------------------------------------------------------------------
       Prob 8.6 — Fig 8-10: Canonical Perspective Truncated Pyramid
       ---------------------------------------------------------------------- */
    makeSolScene("canvas-sol-86", {
      yaw: 0.68,
      pitch: 0.34,
      dist: 4.5,
      target: [0, 0, 0.55],
      leftHandedDisplay: true,
      onRender(s) {
        s.drawAxes(1.45, ["X", "Y", "+Z"], [0, 0, 0]);
        const zf = 0.35;
        const frust = [
          [-zf, -zf, zf], [zf, -zf, zf], [zf, zf, zf], [-zf, zf, zf],
          [-1, -1, 1], [1, -1, 1], [1, 1, 1], [-1, 1, 1],
        ];
        // Pyramid rays from COP (0,0,0)
        for (let i = 0; i < 4; i++) {
          s.addLine([0, 0, 0], frust[i], { color: "rgba(251,191,36,0.45)", dash: [4, 3], width: 1.4 });
        }
        s.addBox(frust, {
          fill: "rgba(167,139,250,0.12)",
          frontFill: "rgba(52,211,153,0.22)",
          backFill: "rgba(251,191,36,0.18)",
          stroke: "#a78bfa",
          width: 2,
        });
        // View plane slice z = c'z/(c'z+b) = 0.55
        const zv = 0.55;
        s.addPoly([[-zv, -zv, zv], [zv, -zv, zv], [zv, zv, zv], [-zv, zv, zv]], {
          fill: "rgba(56,189,248,0.16)",
          stroke: "#38bdf8",
          width: 1.7,
        });
        s.addPoint([0, 0, 0], { color: "#fb7185", r: 5.5, label: "C → (0,0,0)" });
        s.addLabel([zf, zf, zf], "Front z = z_f", { color: "#34d399" });
        s.addLabel([1, 1, 1], "Back z = 1 (x=z, y=z)", { color: "#fbbf24" });
      },
    });

    /* ----------------------------------------------------------------------
       Prob 8.7 — Half-Space Inside/Outside Test with Opposite Refs L, R, Pf, Pb
       ---------------------------------------------------------------------- */
    makeSolScene("canvas-sol-87", {
      yaw: 0.65,
      pitch: 0.36,
      dist: 4.5,
      target: [0.5, 0.5, 0.5],
      leftHandedDisplay: true,
      onRender(s) {
        const cube = [
          [0, 0, 0], [1, 0, 0], [1, 1, 0], [0, 1, 0],
          [0, 0, 1], [1, 0, 1], [1, 1, 1], [0, 1, 1],
        ];
        s.addBox(cube, {
          fill: "rgba(56,189,248,0.08)",
          stroke: "rgba(56,189,248,0.75)",
          width: 1.5,
        });
        // Highlight Right Plane x = 1 in amber
        s.addPoly([[1, 0, 0], [1, 1, 0], [1, 1, 1], [1, 0, 1]], {
          fill: "rgba(251,191,36,0.22)",
          stroke: "#fbbf24",
          width: 2.3,
        });
        s.addArrow([1, 0.5, 0.5], [1.55, 0.5, 0.5], { color: "#fbbf24", width: 2.5, label: "N_R" });

        // Reference L (interior opposite to Right plane)
        s.addPoint([0, 0, 0], { color: "#38bdf8", r: 5, label: "L (ref)" });
        s.addPoint([1, 1, 0], { color: "#38bdf8", r: 4.5, label: "R" });
        // P_in (same sign as L) vs P_out (opposite sign!)
        s.addPoint([0.55, 0.55, 0.5], { color: "#34d399", r: 6, label: "P_in (Same sign as L!)" });
        s.addPoint([1.5, 0.6, 0.55], { color: "#fb7185", r: 6, label: "P_out (Opposite sign!)" });
      },
    });

    /* ----------------------------------------------------------------------
       Prob 8.8 — 3D Cohen-Sutherland: Visible vs Rejected vs Clipping Candidate
       ---------------------------------------------------------------------- */
    makeSolScene("canvas-sol-88", {
      yaw: 0.64,
      pitch: 0.36,
      dist: 4.5,
      target: [0.5, 0.5, 0.5],
      leftHandedDisplay: true,
      onRender(s) {
        s.drawAxes(1.35, ["X", "Y", "Z"], [0, 0, 0]);
        const cube = [
          [0, 0, 0], [1, 0, 0], [1, 1, 0], [0, 1, 0],
          [0, 0, 1], [1, 0, 1], [1, 1, 1], [0, 1, 1],
        ];
        s.addBox(cube, { fill: "rgba(56,189,248,0.08)", stroke: "#38bdf8", width: 1.6 });

        // 1. Trivially Visible (000000 - 000000)
        s.addLine([0.2, 0.25, 0.25], [0.8, 0.75, 0.75], { color: "#34d399", width: 3.5 });
        s.addPoint([0.2, 0.25, 0.25], { color: "#34d399", r: 4.5, label: "000000" });
        s.addPoint([0.8, 0.75, 0.75], { color: "#34d399", r: 4.5, label: "Visible" });

        // 2. Trivially Rejected (001000 & 001000 = 001000 != 0)
        s.addLine([1.3, 0.2, 0.25], [1.45, 0.85, 0.8], { color: "#fb7185", width: 3, dash: [5, 4] });
        s.addPoint([1.3, 0.2, 0.25], { color: "#fb7185", r: 4.5, label: "001000" });
        s.addPoint([1.45, 0.85, 0.8], { color: "#fb7185", r: 4.5, label: "Rejected (AND≠0)" });

        // 3. Clipping Candidate (000100 & 100000 = 000000)
        s.addLine([-0.4, 0.55, 0.4], [0.55, 1.35, 0.65], { color: "#fbbf24", width: 3 });
        s.addPoint([-0.4, 0.55, 0.4], { color: "#fbbf24", r: 4.5, label: "000100" });
        s.addPoint([0.55, 1.35, 0.65], { color: "#fbbf24", r: 4.5, label: "100000 (Candidate)" });
      },
    });

    /* ----------------------------------------------------------------------
       Prob 8.9 — Line Segment Piercing Slanted Perspective Plane x = z
       ---------------------------------------------------------------------- */
    makeSolScene("canvas-sol-89", {
      yaw: 0.64,
      pitch: 0.36,
      dist: 4.3,
      target: [0.1, 0.1, 0.55],
      leftHandedDisplay: true,
      onRender(s) {
        s.drawAxes(1.3, ["X", "Y", "Z"], [0, 0, 0]);
        const zf = 0.3;
        const frust = [
          [-zf, -zf, zf], [zf, -zf, zf], [zf, zf, zf], [-zf, zf, zf],
          [-1, -1, 1], [1, -1, 1], [1, 1, 1], [-1, 1, 1],
        ];
        s.addBox(frust, { fill: "rgba(167,139,250,0.08)", stroke: "rgba(167,139,250,0.7)", width: 1.4 });
        // Highlight slanted right plane x = z
        s.addPoly([frust[1], frust[2], frust[6], frust[5]], {
          fill: "rgba(251,191,36,0.22)",
          stroke: "#fbbf24",
          width: 2.2,
        });
        s.addArrow([0.65, 0, 0.65], [1.05, 0, 0.25], { color: "#fbbf24", width: 2.4, label: "N = I − K" });

        // Segment P1(0.1, 0.1, 0.7) -> P2(1.1, 0.3, 0.7): hits x = z = 0.7 at t_i = 0.6 -> (0.7, 0.22, 0.7)!
        const P1 = [0.1, 0.1, 0.7];
        const P2 = [1.1, 0.3, 0.7];
        const Hit = [0.7, 0.22, 0.7];
        s.addLine(P1, Hit, { color: "#34d399", width: 3.6 });
        s.addLine(Hit, P2, { color: "#fb7185", width: 2.6, dash: [5, 4] });
        s.addPoint(P1, { color: "#34d399", r: 5, label: "P_1" });
        s.addPoint(P2, { color: "#fb7185", r: 5, label: "P_2" });
        s.addPoint(Hit, { color: "#38bdf8", r: 6, label: "Hit x=z (t_i=0.6)" });
      },
    });

    /* ----------------------------------------------------------------------
       Prob 8.10 — 3D Liang-Barsky Parametric Interval [u1, u2]
       ---------------------------------------------------------------------- */
    makeSolScene("canvas-sol-810", {
      yaw: 0.66,
      pitch: 0.36,
      dist: 4.3,
      target: [0.5, 0.5, 0.5],
      leftHandedDisplay: true,
      onRender(s) {
        s.drawAxes(1.3, ["X", "Y", "Z"], [0, 0, 0]);
        const cube = [
          [0, 0, 0], [1, 0, 0], [1, 1, 0], [0, 1, 0],
          [0, 0, 1], [1, 0, 1], [1, 1, 1], [0, 1, 1],
        ];
        s.addBox(cube, { fill: "rgba(56,189,248,0.09)", stroke: "#38bdf8", width: 1.6 });

        // Parametric line P(u) from P1(-0.3, 0.2, 0.15) to P2(1.3, 0.85, 0.9)
        const P1 = [-0.3, 0.2, 0.15], P2 = [1.3, 0.85, 0.9];
        const u1 = 0.3 / 1.6;       // enters Left x=0
        const u2 = 1.3 / 1.6;       // leaves Right x=1
        const E1 = V3.lerp(P1, P2, u1);
        const E2 = V3.lerp(P1, P2, u2);

        s.addLine(P1, E1, { color: "#fb7185", width: 2.2, dash: [5, 4] });
        s.addLine(E1, E2, { color: "#34d399", width: 4.2 });
        s.addLine(E2, P2, { color: "#fb7185", width: 2.2, dash: [5, 4] });

        s.addPoint(P1, { color: "#fb7185", r: 4.5, label: "u = 0" });
        s.addPoint(E1, { color: "#34d399", r: 5.8, label: "Enter u_1 (p_k<0)" });
        s.addPoint(E2, { color: "#fbbf24", r: 5.8, label: "Leave u_2 (p_k>0)" });
        s.addPoint(P2, { color: "#fb7185", r: 4.5, label: "u = 1" });
      },
    });

    /* ----------------------------------------------------------------------
       Supp. Prob 8.11 — Fig 8-7: General Perspective View Volume (6 Planes)
       ---------------------------------------------------------------------- */
    makeSolScene("canvas-sol-811", {
      yaw: 0.74,
      pitch: 0.34,
      dist: 7.4,
      target: [0.1, 0.05, 0.5],
      leftHandedDisplay: true,
      onRender(s) {
        const C = [0.2, 0.1, -1.85];
        const win = [[-0.75, -0.5, 0], [0.75, -0.5, 0], [0.75, 0.5, 0], [-0.75, 0.5, 0]];
        const rayAtZ = (wp, zt) => V3.add(C, V3.scale(V3.sub(wp, C), (zt - C[2]) / (wp[2] - C[2])));
        const f = -0.45, b = 2.0;
        const front = win.map((p) => rayAtZ(p, f));
        const back = win.map((p) => rayAtZ(p, b));

        // Rays from COP C through L and R
        for (let i = 0; i < 4; i++) {
          s.addLine(C, front[i], { color: "rgba(251,113,133,0.45)", dash: [4, 3], width: 1.3 });
        }
        // Highlight V_R = R - C and V_L = L - C
        s.addArrow(C, win[2], { color: "#fbbf24", width: 2.4, label: "V_R = R−C" });
        s.addArrow(C, win[0], { color: "#34d399", width: 2.4, label: "V_L = L−C" });

        // View window + Frustum
        s.addPoly(win, { fill: "rgba(56,189,248,0.16)", stroke: "#38bdf8", width: 2 });
        s.addBox([...front, ...back], {
          fill: "rgba(167,139,250,0.09)",
          frontFill: "rgba(52,211,153,0.22)",
          backFill: "rgba(251,191,36,0.18)",
          stroke: "#a78bfa",
          width: 1.7,
        });

        // Window basis Ip, Jq and Normal N at R0
        s.addArrow([0, 0, 0], [0.75, 0, 0], { color: "#34d399", width: 2.2, label: "I_p" });
        s.addArrow([0, 0, 0], [0, 0.55, 0], { color: "#fbbf24", width: 2.2, label: "J_q" });
        s.addArrow([0, 0, b], [0, 0, b + 0.75], { color: "#a78bfa", width: 2.4, label: "N" });
        s.addPoint(C, { color: "#fb7185", r: 6, label: "C (Apex)" });
        s.addPoint(win[0], { color: "#38bdf8", r: 4, label: "L" });
        s.addPoint(win[2], { color: "#38bdf8", r: 4, label: "R" });
        s.addPoint([0, 0, f], { color: "#34d399", r: 4, label: "P_f" });
        s.addPoint([0, 0, b], { color: "#fbbf24", r: 4, label: "P_b" });
      },
    });

    /* ----------------------------------------------------------------------
       Supp. Prob 8.12 — Exact Worked Example: x + y - z = 2 & P1(0,0,0)->P2(4,2,2)
       ---------------------------------------------------------------------- */
    makeSolScene("canvas-sol-812", {
      yaw: 0.62,
      pitch: 0.38,
      dist: 9.2,
      target: [2.0, 1.0, 1.0],
      onRender(s) {
        s.drawGrid(4, 1, 0);
        s.drawAxes(2.2, ["X", "Y", "Z"], [0, 0, 0]);

        // Plane x + y - z = 2 with normal N = (1, 1, -1), center around Pi(2, 1, 1)
        const Pi = [2, 1, 1];
        const R0 = [2, 0, 0];
        const N = V3.norm([1, 1, -1]);
        const U1 = V3.norm([1, -1, 0]); // N . U1 = 0
        const U2 = V3.norm(V3.cross(N, U1));
        const sz = 1.9;
        const corners = [
          V3.add(V3.add(Pi, V3.scale(U1, -sz)), V3.scale(U2, -sz)),
          V3.add(V3.add(Pi, V3.scale(U1, sz)), V3.scale(U2, -sz)),
          V3.add(V3.add(Pi, V3.scale(U1, sz)), V3.scale(U2, sz)),
          V3.add(V3.add(Pi, V3.scale(U1, -sz)), V3.scale(U2, sz)),
        ];
        s.addPoly(corners, { fill: "rgba(251,191,36,0.18)", stroke: "#fbbf24", width: 2 });

        // Normal N from R0(2,0,0)
        s.addPoint(R0, { color: "#fbbf24", r: 4.5, label: "R_0(2,0,0)" });
        s.addArrow(R0, V3.add(R0, [1, 1, -1]), { color: "#fbbf24", width: 2.5, label: "N(1,1,−1)" });

        // Line segment P1(0,0,0) -> Pi(2,1,1) -> P2(4,2,2)
        const P1 = [0, 0, 0], P2 = [4, 2, 2];
        s.addLine(P1, Pi, { color: "#34d399", width: 3.4 });
        s.addLine(Pi, P2, { color: "#fb7185", width: 3.4, dash: [5, 4] });
        s.addPoint(P1, { color: "#34d399", r: 5.5, label: "P_1(0,0,0)" });
        s.addPoint(P2, { color: "#fb7185", r: 5.5, label: "P_2(4,2,2)" });
        s.addPoint(Pi, { color: "#38bdf8", r: 6.5, label: "P_i(2,1,1)  t_i=0.5" });
      },
    });
  }

  document.addEventListener("DOMContentLoaded", initSolutionFigures);
})();
