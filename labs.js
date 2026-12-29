/* ==========================================================================
   Chapter 8 Interactive Visual Labs (Labs 0 through 5)
   ========================================================================== */

(function () {
  "use strict";

  const { V3, M4, Scene3D } = window.CG3D;
  const fmt = (n, d = 2) => {
    const v = Math.abs(n) < 1e-4 ? 0 : n;
    return v.toFixed(d);
  };
  const fmtVec = (v) => `(${fmt(v[0])}, ${fmt(v[1])}, ${fmt(v[2])})`;

  /* ------------------------------------------------------------------------
     LAB 0: Interactive 3D Graphics Pipeline Explorer + Live Visual Story
     Follows a House + Pine Tree + Out-of-View Red Barn through Stages 1 -> 6
     ------------------------------------------------------------------------ */
  function initPipelineExplorer() {
    const nodes = document.querySelectorAll(".pipe-node");
    const detail = document.getElementById("pipeline-detail");
    const c3d = document.getElementById("canvas-pipeline-3d");
    const c2d = document.getElementById("canvas-pipeline-2d");
    const legendEl = document.getElementById("pipe-legend");
    const hintEl = document.getElementById("pipe-hint");
    const titleEl = document.getElementById("pipe-vis-title");
    const btnPer = document.getElementById("pipe-mode-per");
    const btnPar = document.getElementById("pipe-mode-par");
    const btnPlay = document.getElementById("pipe-btn-play");
    const btnPrev = document.getElementById("pipe-prev");
    const btnNext = document.getElementById("pipe-next");
    if (!nodes.length || !detail || !c3d || !c2d) return;

    let stage = 0; // 0..5
    let flowMode = "perspective"; // "perspective" | "parallel"
    let playTimer = null;

    const info = [
      {
        title: "1. Object Definition (Local / Modeling Coordinates)",
        space: "Object Space",
        legend: [
          ["#34d399", "House Blueprint (Local 0,0,0)"],
          ["#38bdf8", "Pine Tree Blueprint (Local 0,0,0)"],
          ["#fb7185", "Red Crate Blueprint"],
        ],
        analogy: "Like sculpting each prop separately on its own workbench before placing it on the movie set.",
        what: "Each 3D shape (House, Tree, Crate) is defined around its own convenient local origin (0,0,0). They don't know where they belong in the world yet, and no camera exists.",
        exam: "Every object starts in its own local modeling coordinates before any CTM is applied.",
      },
      {
        title: "2. Modeling Transformation (CTM → 3D WCS)",
        space: "3D World Coordinate System (WCS)",
        legend: [
          ["#34d399", "House (in view)"],
          ["#38bdf8", "Tree (half outside right!)"],
          ["#fb7185", "Red Crate (behind camera!)"],
          ["#fbbf24", "Camera & View Volume"],
        ],
        analogy: "Placing all the props onto one shared movie stage — notice the Red Crate sits behind the camera and the Tree pokes out the right edge!",
        what: "Applies Translate, Rotate, and Scale matrices (Chaps. 4 & 6) via the Current Transformation Matrix (CTM) to assemble all objects in one common right-handed 3D World Coordinate System (WCS).",
        exam: "Now all objects share WCS (x, y, z), and the application defines the camera's view volume.",
      },
      {
        title: "3. Viewing & Normalizing Transformation (<span class='m'><i>N</i><sub>par</sub></span> / <span class='m'><i>N</i><sub>per</sub></span>)",
        space: "Normalized Viewing Coordinates (Left-Handed)",
        legend: [
          ["#a78bfa", "Canonical View Volume"],
          ["#34d399", "House (inside)"],
          ["#38bdf8", "Tree (crosses right wall!)"],
          ["#fb7185", "Red Crate (z < zf — too close/behind!)"],
        ],
        analogy: "Picking up the whole room so the camera sits neatly at the origin looking down +Z, and reshaping the tilted viewfinder into a standard canonical box/pyramid.",
        what: "Applies <span class='m'><i>N</i><sub>per</sub></span> (→ truncated pyramid −z ≤ x,y ≤ z, <span class='m'><i>z</i><sub><i>f</i></sub></span> ≤ z ≤ 1) or <span class='m'><i>N</i><sub>par</sub></span> (→ unit cube [0,1]³). Switches right-handed WCS into left-handed viewing coordinates where +Z = depth away from eye.",
        exam: "Obj' = <span class='m'><i>N</i><sub>par</sub></span> · Obj or Obj' = <span class='m'><i>N</i><sub>per</sub></span> · Obj. Hidden-surface removal (Ch. 10) also works in this space!",
      },
      {
        title: "4. 3D Canonical Clipping (CL)",
        space: "Clipped Inside Canonical Volume",
        legend: [
          ["#34d399", "Surviving Clipped Scene"],
          ["#fb7185", "Discarded / Clipped-Off Parts"],
          ["#fbbf24", "Exact Plane Cut Points"],
        ],
        analogy: "Chopping off everything outside the viewfinder with giant laser scissors BEFORE taking the photo!",
        what: "3D Cohen-Sutherland / Liang-Barsky instantly rejects the Red Crate (behind front plane), keeps the House untouched, and slices off the overhanging right side of the Pine Tree right at the canonical right wall!",
        exam: "Clipping happens BEFORE projection so objects behind the eye can never cause upside-down perspective anomalies!",
      },
      {
        title: "5. Projection onto Screen Plane (Par / Per)",
        space: "2D Screen Projection Plane",
        legend: [
          ["#34d399", "3D Clipped Objects"],
          ["#38bdf8", "Flattened 2D Projection on Screen"],
          ["#fbbf24", "Projection Rays"],
        ],
        analogy: "Letting light rays project the surviving 3D House and clipped Tree flat onto the camera's glass sensor.",
        what: "In normalized space, Par simply drops Z (orthographic onto xy-plane), while Per shoots rays toward the origin (0,0,0) onto z = <span class='m'><i>c</i>′<sub><i>z</i></sub></span>/(<span class='m'><i>c</i>′<sub><i>z</i></sub></span>+b), giving realistic perspective foreshortening.",
        exam: "All 3D depth is now flattened into a 2D picture sitting inside the view plane window!",
      },
      {
        title: "6. 2D Viewing Transformation (V2) & Frame Buffer",
        space: "NDCS → Monitor Viewport → Pixels",
        legend: [
          ["#38bdf8", "2D Window (Continuous Vectors)"],
          ["#34d399", "Rasterized Pixels in Frame Buffer"],
        ],
        analogy: "Cropping the flat photo into your monitor's application window and lighting up individual screen pixels!",
        what: "V₂ maps the 2D projected window into the workstation viewport in NDCS (Ch. 5). Finally, scan-conversion turns vector edges into discrete colored pixels stored in the Frame Buffer (with Ch. 11 shading).",
        exam: "Complete Viewing Transformation: VT = V₂ · Par · CL · <span class='m'><i>N</i><sub>par</sub></span>  or  VT = V₂ · Per · CL · <span class='m'><i>N</i><sub>per</sub></span>.",
      },
    ];

    // Reusable 3D local meshes: House, Pine Tree, Red Crate
    function makeHouse(cx, cy, cz, s = 1) {
      const v = [
        [-0.5, 0, -0.45], [0.5, 0, -0.45], [0.5, 0, 0.45], [-0.5, 0, 0.45],
        [-0.5, 0.65, -0.45], [0.5, 0.65, -0.45], [0.5, 0.65, 0.45], [-0.5, 0.65, 0.45],
        [0, 1.15, -0.45], [0, 1.15, 0.45],
      ].map((p) => [cx + p[0] * s, cy + p[1] * s, cz + p[2] * s]);
      const e = [
        [0, 1], [1, 2], [2, 3], [3, 0],
        [4, 5], [5, 6], [6, 7], [7, 4],
        [0, 4], [1, 5], [2, 6], [3, 7],
        [4, 8], [5, 8], [7, 9], [6, 9], [8, 9],
      ];
      return { v, e };
    }

    function makeTree(cx, cy, cz, s = 1) {
      const v = [
        [0, 0, 0], [0, 0.45, 0], // trunk 0-1
        [-0.48, 0.45, 0], [0.48, 0.45, 0], [0, 0.45, -0.48], [0, 0.45, 0.48], // canopy base 2..5
        [0, 1.25, 0], // tip 6
      ].map((p) => [cx + p[0] * s, cy + p[1] * s, cz + p[2] * s]);
      const e = [
        [0, 1],
        [2, 4], [4, 3], [3, 5], [5, 2],
        [2, 6], [3, 6], [4, 6], [5, 6],
      ];
      return { v, e };
    }

    function makeCrate(cx, cy, cz, s = 1) {
      const h = 0.35 * s;
      const v = [
        [-h, 0, -h], [h, 0, -h], [h, 0, h], [-h, 0, h],
        [-h, 2 * h, -h], [h, 2 * h, -h], [h, 2 * h, h], [-h, 2 * h, h],
      ].map((p) => [cx + p[0], cy + p[1], cz + p[2]]);
      const e = [
        [0, 1], [1, 2], [2, 3], [3, 0],
        [4, 5], [5, 6], [6, 7], [7, 4],
        [0, 4], [1, 5], [2, 6], [3, 7],
      ];
      return { v, e };
    }

    function clipSegmentCanonical(p1, p2, isPer, zf = 0.32) {
      const dx = p2[0] - p1[0], dy = p2[1] - p1[1], dz = p2[2] - p1[2];
      const planes = isPer
        ? [
            [-dx - dz, p1[0] + p1[2]],
            [dx - dz, p1[2] - p1[0]],
            [-dy - dz, p1[1] + p1[2]],
            [dy - dz, p1[2] - p1[1]],
            [-dz, p1[2] - zf],
            [dz, 1 - p1[2]],
          ]
        : [
            [-dx, p1[0]],
            [dx, 1 - p1[0]],
            [-dy, p1[1]],
            [dy, 1 - p1[1]],
            [-dz, p1[2]],
            [dz, 1 - p1[2]],
          ];
      let u1 = 0, u2 = 1;
      for (const [p, q] of planes) {
        if (Math.abs(p) < 1e-8) {
          if (q < 0) return null;
        } else {
          const r = q / p;
          if (p < 0) { if (r > u2) return null; if (r > u1) u1 = r; }
          else { if (r < u1) return null; if (r < u2) u2 = r; }
        }
      }
      if (u1 > u2) return null;
      return { a: V3.lerp(p1, p2, u1), b: V3.lerp(p1, p2, u2), u1, u2 };
    }

    function drawMesh(s, mesh, col, width = 2, dash = null) {
      for (const [i, j] of mesh.e) {
        s.addLine(mesh.v[i], mesh.v[j], { color: col, width, dash });
      }
    }

    function getCanonicalScene(isPer) {
      if (isPer) {
        // Canonical truncated pyramid: -z <= x,y <= z, 0.32 <= z <= 1.0
        return {
          zf: 0.32,
          house: makeHouse(-0.14, -0.22, 0.66, 0.42),
          tree: makeTree(0.62, -0.22, 0.62, 0.46), // sticks past x = z = 0.62!
          crate: makeCrate(0.05, -0.1, 0.14, 0.25), // behind front plane z_f = 0.32!
        };
      } else {
        // Canonical unit cube [0,1]^3
        return {
          zf: 0.0,
          house: makeHouse(0.36, 0.12, 0.52, 0.42),
          tree: makeTree(0.98, 0.12, 0.56, 0.46), // sticks past x = 1!
          crate: makeCrate(0.52, 0.18, -0.26, 0.32), // behind front plane z = 0!
        };
      }
    }

    const scene3d = new Scene3D(c3d, {
      yaw: 0.55,
      pitch: 0.36,
      dist: 6.4,
      onRender(s) {
        const isPer = flowMode === "perspective";

        if (stage === 0) {
          // STAGE 1: Local Object Blueprints side-by-side in their own local coordinate systems!
          s.leftHandedDisplay = false;
          s.target = [0, 0.4, 0];
          const origins = [
            { o: [-2.1, 0, 0], name: "House Local (0,0,0)", mesh: makeHouse(-2.1, 0, 0, 1.05), col: "#34d399" },
            { o: [0.2, 0, 0], name: "Tree Local (0,0,0)", mesh: makeTree(0.2, 0, 0, 1.05), col: "#38bdf8" },
            { o: [2.2, 0, 0], name: "Crate Local (0,0,0)", mesh: makeCrate(2.2, 0, 0, 1.1), col: "#fb7185" },
          ];
          for (const item of origins) {
            const [ox, oy, oz] = item.o;
            // Mini blueprint pad
            s.addPoly(
              [[ox - 0.85, oy, oz - 0.85], [ox + 0.85, oy, oz - 0.85], [ox + 0.85, oy, oz + 0.85], [ox - 0.85, oy, oz + 0.85]],
              { fill: "rgba(148,163,184,0.06)", stroke: "rgba(148,163,184,0.32)", width: 1 }
            );
            s.drawAxes(0.75, ["x", "y", "z"], item.o);
            drawMesh(s, item.mesh, item.col, 2.3);
            s.addLabel([ox, -0.32, oz], item.name, { color: item.col });
          }
          return;
        }

        if (stage === 1) {
          // STAGE 2: Modeling Transformation (CTM) — Shared 3D WCS Room + Tilted Camera Frustum
          s.leftHandedDisplay = false;
          s.target = [0, 0.4, 0];
          s.drawGrid(3, 1, 0);
          s.drawAxes(2.3, ["X_w", "Y_w", "Z_w"], [0, 0, 0]);

          // Assembled world scene
          drawMesh(s, makeHouse(-0.4, 0, -1.2, 1.1), "#34d399", 2.3);
          s.addLabel([-0.4, 1.45, -1.2], "House (CTM placed)", { color: "#34d399" });

          drawMesh(s, makeTree(1.45, 0, -1.0, 1.15), "#38bdf8", 2.3);
          s.addLabel([1.45, 1.55, -1.0], "Tree (on right edge)", { color: "#38bdf8" });

          drawMesh(s, makeCrate(0.2, 0, 2.35, 0.85), "#fb7185", 2.2);
          s.addLabel([0.2, 0.85, 2.35], "Crate (behind camera!)", { color: "#fb7185" });

          // Camera sitting at (0, 0.7, 1.5) looking along -Z
          const C = [0, 0.7, 1.5];
          s.addPoint(C, { color: "#fbbf24", r: 6, label: "Camera C" });
          const fCorners = isPer
            ? [[-0.45, 0.1, 0.4], [0.45, 0.1, 0.4], [0.45, 1.15, 0.4], [-0.45, 1.15, 0.4]]
            : [[-1.3, -0.1, 0.4], [1.3, -0.1, 0.4], [1.3, 1.5, 0.4], [-1.3, 1.5, 0.4]];
          const bCorners = isPer
            ? [[-1.6, -0.45, -2.5], [1.6, -0.45, -2.5], [1.6, 1.95, -2.5], [-1.6, 1.95, -2.5]]
            : [[-1.3, -0.1, -2.5], [1.3, -0.1, -2.5], [1.3, 1.5, -2.5], [-1.3, 1.5, -2.5]];

          if (isPer) {
            for (let i = 0; i < 4; i++) s.addLine(C, fCorners[i], { color: "rgba(251,191,36,0.4)", dash: [4, 4] });
          }
          s.addBox([...fCorners, ...bCorners], {
            fill: "rgba(251,191,36,0.06)",
            frontFill: "rgba(52,211,153,0.12)",
            backFill: "rgba(251,191,36,0.1)",
            stroke: "rgba(251,191,36,0.7)",
            width: 1.5,
          });
          return;
        }

        // STAGES 3, 4, 5: Inside Left-Handed Normalized Viewing Space!
        s.leftHandedDisplay = true;
        s.target = isPer ? [0, 0, 0.55] : [0.5, 0.5, 0.5];
        s.drawAxes(1.35, ["X", "Y", "+Z (depth)"], [0, 0, 0]);

        const { zf, house, tree, crate } = getCanonicalScene(isPer);

        // Draw Canonical Volume
        if (isPer) {
          const frust = [
            [-zf, -zf, zf], [zf, -zf, zf], [zf, zf, zf], [-zf, zf, zf],
            [-1, -1, 1], [1, -1, 1], [1, 1, 1], [-1, 1, 1],
          ];
          s.addBox(frust, {
            fill: "rgba(167,139,250,0.07)",
            frontFill: "rgba(52,211,153,0.12)",
            backFill: "rgba(251,191,36,0.1)",
            stroke: "rgba(167,139,250,0.8)",
            width: 1.6,
          });
          for (let i = 0; i < 4; i++) s.addLine([0, 0, 0], frust[i], { color: "rgba(167,139,250,0.28)", dash: [3, 3] });
          s.addPoint([0, 0, 0], { color: "#fbbf24", r: 4.5, label: "COP(0,0,0)" });
        } else {
          const cube = [
            [0, 0, 0], [1, 0, 0], [1, 1, 0], [0, 1, 0],
            [0, 0, 1], [1, 0, 1], [1, 1, 1], [0, 1, 1],
          ];
          s.addBox(cube, {
            fill: "rgba(167,139,250,0.07)",
            frontFill: "rgba(52,211,153,0.12)",
            backFill: "rgba(251,191,36,0.1)",
            stroke: "rgba(167,139,250,0.8)",
            width: 1.6,
          });
        }

        if (stage === 2) {
          // STAGE 3: Normalized, NOT clipped yet!
          drawMesh(s, house, "#34d399", 2.3);
          drawMesh(s, tree, "#38bdf8", 2.3);
          drawMesh(s, crate, "#fb7185", 2.2);
          s.addLabel(house.v[8], "House (Inside)", { color: "#34d399" });
          s.addLabel(tree.v[3], "Sticks outside right wall!", { color: "#38bdf8" });
          s.addLabel(crate.v[5], "Outside front plane!", { color: "#fb7185" });
        } else if (stage === 3) {
          // STAGE 4: 3D Canonical Clipping (CL) — Show ghosts of discarded parts + bright cut points!
          const meshes = [
            { m: house, name: "House" },
            { m: tree, name: "Tree" },
            { m: crate, name: "Crate" },
          ];
          for (const item of meshes) {
            for (const [i, j] of item.m.e) {
              const p1 = item.m.v[i], p2 = item.m.v[j];
              const cl = clipSegmentCanonical(p1, p2, isPer, zf);
              if (!cl) {
                // Fully rejected ghost
                s.addLine(p1, p2, { color: "rgba(251,113,133,0.35)", width: 1.4, dash: [4, 4] });
              } else {
                // Draw discarded ends as faint coral dashed
                if (cl.u1 > 0.002) {
                  s.addLine(p1, cl.a, { color: "rgba(251,113,133,0.5)", width: 1.5, dash: [4, 4] });
                  s.addPoint(cl.a, { color: "#fbbf24", r: 4.5 });
                }
                if (cl.u2 < 0.998) {
                  s.addLine(cl.b, p2, { color: "rgba(251,113,133,0.5)", width: 1.5, dash: [4, 4] });
                  s.addPoint(cl.b, { color: "#fbbf24", r: 4.5 });
                }
                // Surviving visible clipped segment
                s.addLine(cl.a, cl.b, { color: "#34d399", width: 3.0 });
              }
            }
          }
          s.addLabel(crate.v[5], "REJECTED (Discarded!)", { color: "#fb7185" });
          s.addLabel(tree.v[6], "Tree Sliced at Wall!", { color: "#fbbf24" });
        } else if (stage === 4) {
          // STAGE 5: Projection onto Screen Plane (Par or Per)
          const dPlane = isPer ? 0.36 : 0.0;
          const scrPoly = isPer
            ? [[-dPlane, -dPlane, dPlane], [dPlane, -dPlane, dPlane], [dPlane, dPlane, dPlane], [-dPlane, dPlane, dPlane]]
            : [[0, 0, 0], [1, 0, 0], [1, 1, 0], [0, 1, 0]];
          s.addPoly(scrPoly, {
            fill: "rgba(56,189,248,0.18)",
            stroke: "#38bdf8",
            width: 2.3,
          });
          s.addLabel(scrPoly[2], isPer ? "Screen Plane z = d" : "Screen Plane z = 0 (xy)", { color: "#38bdf8" });

          const projPt = (p) =>
            isPer ? [(dPlane * p[0]) / p[2], (dPlane * p[1]) / p[2], dPlane] : [p[0], p[1], 0];

          for (const m of [house, tree]) {
            for (const [i, j] of m.e) {
              const cl = clipSegmentCanonical(m.v[i], m.v[j], isPer, zf);
              if (!cl) continue;
              // 3D surviving edge (soft emerald)
              s.addLine(cl.a, cl.b, { color: "rgba(52,211,153,0.55)", width: 1.8 });
              // Projected 2D edge flat on screen plane (bright cyan!)
              const pa = projPt(cl.a);
              const pb = projPt(cl.b);
              s.addLine(pa, pb, { color: "#38bdf8", width: 3.0 });
            }
            // Projection rays for a few key vertices so the student sees the flattening!
            [0, 6, m.v.length - 1].forEach((vi) => {
              const pt = m.v[vi];
              const cl = clipSegmentCanonical(pt, pt, isPer, zf);
              if (!cl) return;
              const pp = projPt(pt);
              s.addLine(isPer ? [0, 0, 0] : pp, pt, { color: "rgba(251,191,36,0.45)", dash: [3, 3], width: 1.2 });
            });
          }
        }
      },
    });

    // STAGE 6: Crisp 2D Canvas showing 2D Window -> Monitor Viewport -> Pixel Frame Buffer!
    function renderStage6() {
      const ctx = c2d.getContext("2d");
      const rect = c2d.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = Math.max(320, rect.width || 560);
      const h = Math.max(360, rect.height || 390);
      c2d.width = Math.round(w * dpr);
      c2d.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      ctx.fillStyle = "#070c17";
      ctx.fillRect(0, 0, w, h);

      const isPer = flowMode === "perspective";
      const { zf, house, tree } = getCanonicalScene(isPer);

      // Collect normalized 2D clipped segments in [0,1] x [0,1]
      const segs2D = [];
      const norm2D = (p) => {
        if (isPer) {
          const nx = p[0] / p[2]; // [-1, 1]
          const ny = p[1] / p[2]; // [-1, 1]
          return [nx * 0.5 + 0.5, ny * 0.5 + 0.5];
        }
        return [p[0], p[1]];
      };
      for (const [m, col] of [[house, "#34d399"], [tree, "#38bdf8"]]) {
        for (const [i, j] of m.e) {
          const cl = clipSegmentCanonical(m.v[i], m.v[j], isPer, zf);
          if (!cl) continue;
          segs2D.push({ a: norm2D(cl.a), b: norm2D(cl.b), col });
        }
      }

      // Left box: Continuous 2D Projected Window
      const boxS = Math.min(w * 0.36, h * 0.56);
      const lx = w * 0.08;
      const ly = h * 0.24;
      ctx.strokeStyle = "#38bdf8";
      ctx.lineWidth = 2;
      ctx.strokeRect(lx, ly, boxS, boxS);
      ctx.fillStyle = "#38bdf8";
      ctx.font = '700 12px "Inter", sans-serif';
      ctx.fillText("2D Screen Window (Vectors)", lx, ly - 10);

      for (const seg of segs2D) {
        ctx.strokeStyle = seg.col;
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.moveTo(lx + seg.a[0] * boxS, ly + (1 - seg.a[1]) * boxS);
        ctx.lineTo(lx + seg.b[0] * boxS, ly + (1 - seg.b[1]) * boxS);
        ctx.stroke();
      }

      // Arrow V2 + Scan Convert
      const ax1 = lx + boxS + 14;
      const ax2 = w * 0.55 - 14;
      const ay = ly + boxS * 0.5;
      ctx.strokeStyle = "#fbbf24";
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(ax1, ay);
      ctx.lineTo(ax2, ay);
      ctx.stroke();
      ctx.fillStyle = "#fbbf24";
      ctx.beginPath();
      ctx.moveTo(ax2 + 6, ay);
      ctx.lineTo(ax2 - 4, ay - 6);
      ctx.lineTo(ax2 - 4, ay + 6);
      ctx.closePath();
      ctx.fill();
      ctx.font = '700 11px "JetBrains Mono", sans-serif';
      ctx.fillText("V2 + Rasterize", (ax1 + ax2) * 0.5 - 44, ay - 12);

      // Right box: Discrete Pixel Frame Buffer on Monitor!
      const rx = w * 0.55;
      const ry = ly;
      const gridN = 26;
      const cell = boxS / gridN;

      // Pixel grid
      const fb = new Map();
      const setPx = (gx, gy, col) => {
        if (gx >= 0 && gx < gridN && gy >= 0 && gy < gridN) fb.set(`${gx},${gy}`, col);
      };
      // Simple DDA rasterization into the 26x26 frame buffer
      for (const seg of segs2D) {
        const x0 = seg.a[0] * (gridN - 1);
        const y0 = (1 - seg.a[1]) * (gridN - 1);
        const x1 = seg.b[0] * (gridN - 1);
        const y1 = (1 - seg.b[1]) * (gridN - 1);
        const steps = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 2));
        for (let k = 0; k <= steps; k++) {
          const t = k / steps;
          setPx(Math.round(x0 + (x1 - x0) * t), Math.round(y0 + (y1 - y0) * t), seg.col);
        }
      }

      for (let gy = 0; gy < gridN; gy++) {
        for (let gx = 0; gx < gridN; gx++) {
          const col = fb.get(`${gx},${gy}`);
          ctx.fillStyle = col ? col : "rgba(148,163,184,0.06)";
          ctx.fillRect(rx + gx * cell + 0.5, ry + gy * cell + 0.5, cell - 1, cell - 1);
        }
      }

      // Monitor bezel
      ctx.strokeStyle = "#34d399";
      ctx.lineWidth = 2.5;
      ctx.strokeRect(rx - 3, ry - 3, boxS + 6, boxS + 6);
      ctx.fillStyle = "#34d399";
      ctx.font = '700 12px "Inter", sans-serif';
      ctx.fillText("Frame Buffer Pixels (Display!)", rx, ry - 10);

      ctx.fillStyle = "rgba(226,232,240,0.75)";
      ctx.font = '600 11px "JetBrains Mono", sans-serif';
      ctx.fillText("Notice: House is intact, Tree is cleanly cropped at right border, Red Crate is completely gone!", lx, ly + boxS + 34);
    }

    function select(idx) {
      stage = Math.max(0, Math.min(5, idx));
      nodes.forEach((n, i) => n.classList.toggle("active", i === stage));
      btnPer.classList.toggle("active-tab", flowMode === "perspective");
      btnPar.classList.toggle("active-tab", flowMode === "parallel");
      btnPrev.disabled = stage === 0;
      btnNext.disabled = stage === 5;

      const d = info[stage];
      titleEl.textContent = d.title;
      legendEl.innerHTML = d.legend
        .map(([col, txt]) => `<span class="legend-chip"><span class="legend-dot" style="background:${col}"></span>${txt}</span>`)
        .join("");

      detail.innerHTML = `
        <div style="display:flex;flex-wrap:wrap;justify-content:space-between;gap:8px;margin-bottom:8px;">
          <strong style="color:var(--text-bright);font-size:0.96rem;">Stage ${stage + 1} of 6</strong>
          <span class="lab-pill">${d.space}</span>
        </div>
        <p style="margin:0 0 8px;"><strong>🎬 Intuition / Analogy:</strong> ${d.analogy}</p>
        <p style="margin:0 0 8px;"><strong>⚙️ What changes visually:</strong> ${d.what}</p>
        <p style="margin:0;color:var(--amber);"><strong>📝 Exam Takeaway:</strong> ${d.exam}</p>
      `;

      if (stage === 5) {
        c3d.style.display = "none";
        c2d.style.display = "block";
        hintEl.textContent = "Final Stage: Continuous 2D lines scan-converted into discrete screen pixels!";
        renderStage6();
      } else {
        c2d.style.display = "none";
        c3d.style.display = "block";
        hintEl.textContent = "🖱 Drag to orbit 3D stage • Switch Perspective / Parallel Flow above!";
        scene3d.dist = stage >= 2 ? 4.3 : 6.6;
        scene3d.resize();
      }
    }

    function stopAutoPlay() {
      if (playTimer) {
        clearInterval(playTimer);
        playTimer = null;
        btnPlay.textContent = "▶ Auto-Play 1→6";
      }
    }

    nodes.forEach((node, i) => node.addEventListener("click", () => { stopAutoPlay(); select(i); }));
    btnPrev.addEventListener("click", () => { stopAutoPlay(); select(stage - 1); });
    btnNext.addEventListener("click", () => { stopAutoPlay(); select(stage + 1); });
    btnPer.addEventListener("click", () => { flowMode = "perspective"; select(stage); });
    btnPar.addEventListener("click", () => { flowMode = "parallel"; select(stage); });
    btnPlay.addEventListener("click", () => {
      if (playTimer) {
        stopAutoPlay();
      } else {
        select(0);
        btnPlay.textContent = "⏸ Pause Journey";
        playTimer = setInterval(() => {
          if (stage >= 5) stopAutoPlay();
          else select(stage + 1);
        }, 2400);
      }
    });

    window.addEventListener("resize", () => {
      if (stage === 5) renderStage6();
    });

    select(0);
  }

  /* ------------------------------------------------------------------------
     LAB 1: View Plane & Left-Handed VCS Builder (Sec 8.1 & Prob 8.1)
     ------------------------------------------------------------------------ */
  function initVcsLab() {
    const canvas = document.getElementById("canvas-vcs");
    if (!canvas) return;

    const elNyaw = document.getElementById("vcs-nyaw");
    const elNpitch = document.getElementById("vcs-npitch");
    const elUtilt = document.getElementById("vcs-utilt");
    const elP = document.getElementById("vcs-p");
    const elQ = document.getElementById("vcs-q");
    const readout = document.getElementById("vcs-readout");

    let state = {
      R0: [0.6, 0.4, 0.2],
      nYaw: 205, // degrees
      nPitch: -10,
      uTilt: 22,
      pCoord: 0.7,
      qCoord: 0.5,
      customN: null,
      customU: null,
    };

    function computeBasis() {
      let N, U;
      if (state.customN && state.customU) {
        N = V3.norm(state.customN);
        U = V3.norm(state.customU);
      } else {
        const y = (state.nYaw * Math.PI) / 180;
        const p = (state.nPitch * Math.PI) / 180;
        N = V3.norm([Math.cos(p) * Math.sin(y), Math.sin(p), Math.cos(p) * Math.cos(y)]);
        const ut = (state.uTilt * Math.PI) / 180;
        U = V3.norm([Math.sin(ut), Math.cos(ut), 0.28 * Math.sin(ut * 1.3)]);
      }
      // Guard parallel U and N
      let ndotu = V3.dot(N, U);
      if (Math.abs(ndotu) > 0.98) {
        U = [0, 0, 1];
        ndotu = V3.dot(N, U);
      }
      const Uq = V3.sub(U, V3.scale(N, ndotu));
      const Jq = V3.norm(Uq);
      // Left-handed convention: Ip = (N x Jq) / |N x Jq|
      const Ip = V3.norm(V3.cross(N, Jq));
      const Pworld = V3.add(
        V3.add(state.R0, V3.scale(Ip, state.pCoord)),
        V3.scale(Jq, state.qCoord)
      );
      return { N, U, Uq, Jq, Ip, ndotu, Pworld };
    }

    const scene = new Scene3D(canvas, {
      yaw: 0.55,
      pitch: 0.36,
      dist: 7.4,
      onRender(s) {
        s.drawGrid(3, 1, -1.5);
        s.drawAxes(2.4, ["X (I)", "Y (J)", "Z (K)"], [0, 0, 0], [
          "rgba(251,113,133,0.6)",
          "rgba(52,211,153,0.6)",
          "rgba(56,189,248,0.6)",
        ]);

        const { N, U, Uq, Jq, Ip, Pworld } = computeBasis();
        const R0 = state.R0;

        // Draw view plane patch centered at R0
        const hw = 1.65;
        const hh = 1.25;
        const c0 = V3.add(V3.add(R0, V3.scale(Ip, -hw)), V3.scale(Jq, -hh));
        const c1 = V3.add(V3.add(R0, V3.scale(Ip, hw)), V3.scale(Jq, -hh));
        const c2 = V3.add(V3.add(R0, V3.scale(Ip, hw)), V3.scale(Jq, hh));
        const c3 = V3.add(V3.add(R0, V3.scale(Ip, -hw)), V3.scale(Jq, hh));
        s.addPoly([c0, c1, c2, c3], {
          fill: "rgba(56, 189, 248, 0.14)",
          stroke: "rgba(56, 189, 248, 0.85)",
          width: 1.8,
        });

        // Subtle p,q grid lines on the view plane
        s.addLine(V3.add(R0, V3.scale(Ip, -hw)), V3.add(R0, V3.scale(Ip, hw)), {
          color: "rgba(52,211,153,0.3)",
          dash: [4, 4],
        });
        s.addLine(V3.add(R0, V3.scale(Jq, -hh)), V3.add(R0, V3.scale(Jq, hh)), {
          color: "rgba(251,191,36,0.3)",
          dash: [4, 4],
        });

        // Raw Up vector U and its projection drop to Uq
        const tipU = V3.add(R0, V3.scale(U, 1.5));
        const tipUq = V3.add(R0, V3.scale(Uq, 1.5));
        s.addArrow(R0, tipU, { color: "#94a3b8", width: 2, dash: [5, 4], label: "U (up)" });
        s.addLine(tipU, tipUq, { color: "rgba(251,191,36,0.8)", width: 1.6, dash: [3, 3] });

        // Orthonormal left-handed VCS basis: Ip, Jq, N
        s.addArrow(R0, V3.add(R0, V3.scale(Ip, 1.45)), { color: "#34d399", width: 3, label: "Ip (+p)" });
        s.addArrow(R0, V3.add(R0, V3.scale(Jq, 1.45)), { color: "#fbbf24", width: 3, label: "Jq (+q)" });
        s.addArrow(R0, V3.add(R0, V3.scale(N, 1.55)), { color: "#a78bfa", width: 3, label: "N (normal)" });

        // Reference point R0 and sample point P(p,q)v (Problem 8.1)
        s.addPoint(R0, { color: "#f8fafc", r: 5, label: "R0" });
        s.addLine([0, 0, 0], R0, { color: "rgba(248,250,252,0.35)", dash: [4, 4] });
        s.addLine([0, 0, 0], Pworld, { color: "rgba(251,113,133,0.7)", width: 1.8 });
        s.addLine(R0, Pworld, { color: "rgba(52,211,153,0.75)", width: 1.8 });
        s.addPoint(Pworld, { color: "#fb7185", r: 5.5, label: `P(${fmt(state.pCoord, 1)}, ${fmt(state.qCoord, 1)})v` });
      },
    });

    function sync() {
      const { N, U, Jq, Ip, ndotu, Pworld } = computeBasis();
      document.getElementById("vcs-nyaw-val").textContent = `${state.nYaw}°`;
      document.getElementById("vcs-npitch-val").textContent = `${state.nPitch}°`;
      document.getElementById("vcs-utilt-val").textContent = `${state.uTilt}°`;
      document.getElementById("vcs-p-val").textContent = fmt(state.pCoord, 1);
      document.getElementById("vcs-q-val").textContent = fmt(state.qCoord, 1);

      readout.innerHTML = `
        <div class="readout-mono">
          <div><span style="color:#f8fafc">R₀</span> = ${fmtVec(state.R0)}</div>
          <div><span style="color:#a78bfa">N</span>  = ${fmtVec(N)}  <span style="color:var(--text-muted)">(|N|=1)</span></div>
          <div><span style="color:#94a3b8">U</span>  = ${fmtVec(U)}  <span style="color:var(--text-muted)">(N·U = ${fmt(ndotu)})</span></div>
          <div><span style="color:#fbbf24">Jq</span> = ${fmtVec(Jq)}</div>
          <div><span style="color:#34d399">Ip</span> = N × Jq = ${fmtVec(Ip)}</div>
          <hr style="border:none;border-top:1px solid var(--border);margin:7px 0;">
          <div><span style="color:#fb7185">Prob 8.1: W = R₀ + p·Ip + q·Jq</span></div>
          <div>P(${fmt(state.pCoord, 1)}, ${fmt(state.qCoord, 1)})<sub>v</sub> → <strong>${fmtVec(Pworld)}<sub>w</sub></strong></div>
        </div>
      `;
      scene.render();
    }

    elNyaw.addEventListener("input", () => { state.customN = null; state.nYaw = +elNyaw.value; sync(); });
    elNpitch.addEventListener("input", () => { state.customN = null; state.nPitch = +elNpitch.value; sync(); });
    elUtilt.addEventListener("input", () => { state.customU = null; state.uTilt = +elUtilt.value; sync(); });
    elP.addEventListener("input", () => { state.pCoord = +elP.value; sync(); });
    elQ.addEventListener("input", () => { state.qCoord = +elQ.value; sync(); });

    document.getElementById("vcs-preset-ex1").addEventListener("click", () => {
      state.R0 = [0, 0, 0];
      state.customN = [0, 0, -1];
      state.customU = [0, 1, 0];
      state.nYaw = 180; state.nPitch = 0; state.uTilt = 0;
      elNyaw.value = 180; elNpitch.value = 0; elUtilt.value = 0;
      sync();
    });
    document.getElementById("vcs-preset-p82").addEventListener("click", () => {
      state.R0 = [1, 1, 0];
      state.customN = [Math.sqrt(3) / 2, 0.5, 0];
      state.customU = [0, 0, 1];
      state.pCoord = 0.5; state.qCoord = 0.8;
      elP.value = 0.5; elQ.value = 0.8;
      sync();
    });
    document.getElementById("vcs-preset-default").addEventListener("click", () => {
      state.R0 = [0.6, 0.4, 0.2];
      state.customN = null; state.customU = null;
      state.nYaw = 205; state.nPitch = -10; state.uTilt = 22;
      elNyaw.value = 205; elNpitch.value = -10; elUtilt.value = 22;
      sync();
    });

    sync();
  }

  /* ------------------------------------------------------------------------
     LAB 2: Perspective vs Parallel Finite View Volume Studio (Sec 8.1-8.2)
     ------------------------------------------------------------------------ */
  function initVolumeLab() {
    const canvas = document.getElementById("canvas-volume");
    if (!canvas) return;

    let mode = "perspective"; // "perspective" | "parallel"
    const st = { f: -0.5, b: 2.2, winW: 1.5, winH: 1.1, skewX: 0.25 };

    const btnPer = document.getElementById("vol-btn-per");
    const btnPar = document.getElementById("vol-btn-par");
    const elF = document.getElementById("vol-f");
    const elB = document.getElementById("vol-b");
    const elW = document.getElementById("vol-w");
    const elSkew = document.getElementById("vol-skew");
    const readout = document.getElementById("vol-readout");

    // In this visualization, view plane is z = 0, N points along +Z (left-handed display)
    const scene = new Scene3D(canvas, {
      yaw: 0.78,
      pitch: 0.34,
      dist: 8.8,
      leftHandedDisplay: true,
      onRender(s) {
        s.drawGrid(4, 1, -1.8);
        // Draw viewing axes at R0=(0,0,0) with +Z going away from viewer
        s.drawAxes(2.1, ["p (+Ip)", "q (+Jq)", "+N (depth)"], [0, 0, 0], ["#34d399", "#fbbf24", "#a78bfa"]);

        const hw = st.winW * 0.5;
        const hh = st.winH * 0.5;
        const winPts = [
          [-hw, -hh, 0],
          [hw, -hh, 0],
          [hw, hh, 0],
          [-hw, hh, 0],
        ];

        // View Plane surrounding frame
        s.addPoly(
          [
            [-hw - 0.55, -hh - 0.45, 0],
            [hw + 0.55, -hh - 0.45, 0],
            [hw + 0.55, hh + 0.45, 0],
            [-hw - 0.55, hh + 0.45, 0],
          ],
          { fill: "rgba(148,163,184,0.06)", stroke: "rgba(148,163,184,0.35)", width: 1 }
        );
        // Window highlight on View Plane
        s.addPoly(winPts, {
          fill: "rgba(56,189,248,0.16)",
          stroke: "#38bdf8",
          width: 2.2,
        });
        s.addPoint(winPts[0], { color: "#38bdf8", r: 4, label: "L(p_{min}, q_{min})" });
        s.addPoint(winPts[2], { color: "#38bdf8", r: 4, label: "R(p_{max}, q_{max})" });

        let frontPts, backPts;

        if (mode === "perspective") {
          const C = [st.skewX, 0.15, -2.0]; // COP in front of view plane (negative N)
          s.addPoint(C, { color: "#fb7185", r: 6, label: "C (COP / Eye)" });

          const rayAtZ = (wp, zTarget) => {
            const t = (zTarget - C[2]) / (wp[2] - C[2]);
            return V3.add(C, V3.scale(V3.sub(wp, C), t));
          };

          frontPts = winPts.map((wp) => rayAtZ(wp, st.f));
          backPts = winPts.map((wp) => rayAtZ(wp, st.b));

          // Dashed rays from COP C through front corners
          for (let i = 0; i < 4; i++) {
            s.addLine(C, frontPts[i], { color: "rgba(251,113,133,0.45)", dash: [4, 4], width: 1.3 });
          }
          // Centerline C -> Cw
          s.addLine(C, [0, 0, st.b], { color: "rgba(251,191,36,0.5)", dash: [6, 4], width: 1.4 });
        } else {
          // Parallel projection along DOP V
          const V = [st.skewX * 0.45, 0.12, 1.0];
          const shiftZ = (wp, zTarget) => {
            const t = zTarget / V[2];
            return V3.add(wp, V3.scale(V, t));
          };
          frontPts = winPts.map((wp) => shiftZ(wp, st.f));
          backPts = winPts.map((wp) => shiftZ(wp, st.b));

          // Draw DOP arrow V
          s.addArrow([0, 0, -1.9], V3.add([0, 0, -1.9], V3.scale(V3.norm(V), 1.4)), {
            color: "#fb7185",
            width: 2.8,
            label: "V (DOP)",
          });
        }

        // Draw finite view volume box
        s.addBox([...frontPts, ...backPts], {
          fill: "rgba(167,139,250,0.08)",
          frontFill: "rgba(52,211,153,0.18)",
          backFill: "rgba(251,191,36,0.16)",
          stroke: "rgba(167,139,250,0.78)",
          width: 1.6,
        });

        s.addLabel(frontPts[3], `Front (z = f = ${fmt(st.f, 1)})`, { color: "#34d399" });
        s.addLabel(backPts[2], `Back (z = b = ${fmt(st.b, 1)})`, { color: "#fbbf24" });

        // Test points in scene to illustrate what gets kept vs clipped!
        const testPts = [
          { p: [0.1, 0.05, 0.8], name: "A (Inside)" },
          { p: [0.0, 0.1, 2.85], name: "B (Too Far)" },
          { p: [0.0, -0.1, -1.15], name: "D (Too Near)" },
          { p: [1.6, 0.5, 0.9], name: "E (Outside Side)" },
        ];

        const isInside = (pt) => {
          if (pt[2] < st.f || pt[2] > st.b) return false;
          if (mode === "perspective") {
            const C = [st.skewX, 0.15, -2.0];
            const t = (0 - C[2]) / (pt[2] - C[2]);
            const proj = V3.add(C, V3.scale(V3.sub(pt, C), t));
            return Math.abs(proj[0]) <= hw && Math.abs(proj[1]) <= hh;
          } else {
            const V = [st.skewX * 0.45, 0.12, 1.0];
            const t = -pt[2] / V[2];
            const proj = V3.add(pt, V3.scale(V, t));
            return Math.abs(proj[0]) <= hw && Math.abs(proj[1]) <= hh;
          }
        };

        for (const tp of testPts) {
          const ok = isInside(tp.p);
          s.addPoint(tp.p, {
            color: ok ? "#34d399" : "#fb7185",
            r: 5.5,
            label: `${tp.name}: ${ok ? "KEPT" : "CLIPPED"}`,
          });
        }
      },
    });

    function sync() {
      if (st.f >= st.b - 0.3) {
        st.b = Math.min(3.4, st.f + 0.4);
        elB.value = st.b;
      }
      document.getElementById("vol-f-val").textContent = fmt(st.f, 1);
      document.getElementById("vol-b-val").textContent = fmt(st.b, 1);
      document.getElementById("vol-w-val").textContent = fmt(st.winW, 1);
      document.getElementById("vol-skew-val").textContent = fmt(st.skewX, 2);

      btnPer.classList.toggle("active-tab", mode === "perspective");
      btnPar.classList.toggle("active-tab", mode === "parallel");

      readout.innerHTML =
        mode === "perspective"
          ? `<strong>Perspective Finite View Volume (Truncated Pyramid / Frustum)</strong><br>
             • Apex at Center of Projection <strong>C</strong>.<br>
             • Depth thickness: <span class="m">d = b − f = ${fmt(st.b - st.f, 2)}</span>.<br>
             • Notice how <strong>f can be negative</strong> (front plane sits in front of the view plane, between C and R₀)!<br>
             • <strong>Why clip near &amp; far?</strong> Objects too far become tiny indistinguishable dots; objects too near C look distorted/disjointed (and objects behind C cause inverted anomalies!).`
          : `<strong>Parallel Finite View Volume (Oblique Parallelepiped)</strong><br>
             • Sides are parallel to Direction of Projection <strong>V</strong>.<br>
             • Depth thickness: <code>d = b − f = ${fmt(st.b - st.f, 2)}</code>.<br>
             • Front &amp; Back planes are parallel to the View Plane (normal <strong>N</strong>), with reference points <code>P_f = R₀ + f·N</code> and <code>P_b = R₀ + b·N</code> (Prob. 8.4).<br>
             • When <code>skew = 0</code>, it is an orthographic rectangular box.`;
      scene.render();
    }

    btnPer.addEventListener("click", () => { mode = "perspective"; sync(); });
    btnPar.addEventListener("click", () => { mode = "parallel"; sync(); });
    elF.addEventListener("input", () => { st.f = +elF.value; sync(); });
    elB.addEventListener("input", () => { st.b = +elB.value; sync(); });
    elW.addEventListener("input", () => { st.winW = +elW.value; st.winH = +(st.winW * 0.72).toFixed(2); sync(); });
    elSkew.addEventListener("input", () => { st.skewX = +elSkew.value; sync(); });

    sync();
  }

  /* ------------------------------------------------------------------------
     LAB 3: 7-Step Normalization Morph Lab (Probs 8.3, 8.5, 8.6)
     ------------------------------------------------------------------------ */
  function initNormLab() {
    const canvas = document.getElementById("canvas-norm");
    if (!canvas) return;

    let mode = "parallel"; // "parallel" | "perspective"
    let currentStep = 0;
    let animFrom = null;
    let animTo = null;
    let animT = 1;
    let currentMat = M4.identity();

    const btnPar = document.getElementById("norm-btn-par");
    const btnPer = document.getElementById("norm-btn-per");
    const stepperEl = document.getElementById("norm-stepper");
    const infoEl = document.getElementById("norm-info");
    const btnPrev = document.getElementById("norm-prev");
    const btnNext = document.getElementById("norm-next");

    // Define an illustrative tilted original WCS setup for both modes
    function buildPipeline(m) {
      // Original view plane normal N, up vector U, reference R0
      const N = V3.norm([-0.32, 0.22, -0.92]);
      const U = V3.norm([0.28, 0.96, 0.0]);
      const Uq = V3.sub(U, V3.scale(N, V3.dot(N, U)));
      const Jq = V3.norm(Uq);
      const Ip = V3.norm(V3.cross(N, Jq));

      const R0 = [1.1, 0.75, 0.9];
      const pmin = -0.3, pmax = 1.5; // w = 1.8
      const qmin = -0.2, qmax = 1.2; // h = 1.4
      const f = 0.2, b = 2.0;        // d = 1.8
      const w = pmax - pmin;
      const h = qmax - qmin;
      const d = b - f;

      const A_N_negK = M4.alignVec(N, [0, 0, -1]);
      const Ip_afterA = V3.norm(M4.applyVec(A_N_negK, Ip));
      const theta = -Math.atan2(Ip_afterA[1], Ip_afterA[0]);
      const R_theta_K = M4.rotZ(theta);
      const T_RL = M4.flipZ();

      const rot3 = M4.mul(T_RL, M4.mul(R_theta_K, A_N_negK));

      if (m === "parallel") {
        // World-space DOP vector V (oblique!)
        const V_local = [0.45, 0.3, 1.0]; // in VCS
        // Map V_local back to WCS: V_w = a*Ip + b*Jq + c*N
        const V_w = V3.add(V3.add(V3.scale(Ip, V_local[0]), V3.scale(Jq, V_local[1])), V3.scale(N, V_local[2]));
        const V_prime = M4.applyVec(rot3, V_w); // should be ~ [0.45, 0.3, 1.0]

        const T_negR0 = M4.translate(-R0[0], -R0[1], -R0[2]);
        const Sh = M4.shearZ(-V_prime[0] / V_prime[2], -V_prime[1] / V_prime[2]);
        const T_negLf = M4.translate(-pmin, -qmin, -f);
        const S_unit = M4.scale(1 / w, 1 / h, 1 / d);

        // Build original 8 corners of oblique parallel view volume in WCS
        const ptVCS = (p, q, nVal) =>
          V3.add(V3.add(V3.add(R0, V3.scale(Ip, p)), V3.scale(Jq, q)), V3.scale(N, nVal));
        const winW = [
          ptVCS(pmin, qmin, 0),
          ptVCS(pmax, qmin, 0),
          ptVCS(pmax, qmax, 0),
          ptVCS(pmin, qmax, 0),
        ];
        const frontW = winW.map((pt) => V3.add(pt, V3.scale(V_w, f / V_local[2])));
        const backW = winW.map((pt) => V3.add(pt, V3.scale(V_w, b / V_local[2])));

        // Sample 3D house inside volume (in WCS)
        const houseCenter = ptVCS((pmin + pmax) * 0.5 + 0.35, (qmin + qmax) * 0.5 + 0.25, 1.0);
        const housePts = [
          V3.add(houseCenter, V3.add(V3.scale(Ip, -0.35), V3.add(V3.scale(Jq, -0.25), V3.scale(N, -0.3)))),
          V3.add(houseCenter, V3.add(V3.scale(Ip, 0.35), V3.add(V3.scale(Jq, -0.25), V3.scale(N, -0.3)))),
          V3.add(houseCenter, V3.add(V3.scale(Ip, 0.35), V3.add(V3.scale(Jq, 0.25), V3.scale(N, -0.3)))),
          V3.add(houseCenter, V3.add(V3.scale(Ip, -0.35), V3.add(V3.scale(Jq, 0.25), V3.scale(N, -0.3)))),
          V3.add(houseCenter, V3.add(V3.scale(Ip, -0.35), V3.add(V3.scale(Jq, -0.25), V3.scale(N, 0.3)))),
          V3.add(houseCenter, V3.add(V3.scale(Ip, 0.35), V3.add(V3.scale(Jq, -0.25), V3.scale(N, 0.3)))),
          V3.add(houseCenter, V3.add(V3.scale(Ip, 0.35), V3.add(V3.scale(Jq, 0.25), V3.scale(N, 0.3)))),
          V3.add(houseCenter, V3.add(V3.scale(Ip, -0.35), V3.add(V3.scale(Jq, 0.25), V3.scale(N, 0.3)))),
        ];

        const M0 = M4.identity();
        const M1 = T_negR0;
        const M2 = M4.mul(A_N_negK, M1);
        const M3 = M4.mul(R_theta_K, M2);
        const M4_ = M4.mul(T_RL, M3);
        const M5 = M4.mul(Sh, M4_);
        const M6 = M4.mul(T_negLf, M5);
        const M7 = M4.mul(S_unit, M6);

        return {
          corners: [...frontW, ...backW],
          winPts: winW,
          housePts,
          keyPoint: R0,
          keyLabel: "R₀",
          targetType: "cube",
          steps: [
            {
              short: "0. WCS",
              title: "Original Parallel View Volume in WCS",
              mat: M0,
              chain: "I (Identity)",
              why: "We start with a tilted, off-origin, oblique parallelepiped in Right-Handed World Coordinates. Clipping directly against 6 tilted planes is messy!",
              tip: "Watch the faint cyan target box: our goal is to morph this oblique parallelepiped into the unit cube [0,1]³.",
            },
            {
              short: "1. <span class='m'><i>T</i><sub>−<i>R</i><sub>0</sub></sub></span>",
              title: "Step 1: Translate View Reference Point R₀ to Origin",
              mat: M1,
              chain: "<span class='m'><i>T</i><sub>−<i>R</i><sub>0</sub></sub></span>",
              why: "Moves the view plane's reference point R₀ to (0,0,0) so rotations around the axes won't swing the volume around space.",
              tip: "Parallel uses <span class='m'><i>T</i><sub>−<i>R</i><sub>0</sub></sub></span>, whereas Perspective uses <span class='m'><i>T</i><sub>−<i>C</i></sub></span>! Huge exam distinction.",
            },
            {
              short: "2. <span class='m'><i>A</i><sub><b>N</b>,−<b>K</b></sub></span>",
              title: "Step 2: Align View Plane Normal N with −K",
              mat: M2,
              chain: "<span class='m'><i>A</i><sub><b>N</b>,−<b>K</b></sub></span> · <span class='m'><i>T</i><sub>−<i>R</i><sub>0</sub></sub></span>",
              why: "Rotates the view plane so it lies flat on the xy-plane (with N pointing along −Z in right-handed space).",
              tip: "Now the view plane is z = 0, and front/back planes are parallel to xy!",
            },
            {
              short: "3. <span class='m'><i>R</i><sub><i>θ</i>,<b>K</b></sub></span>",
              title: "Step 3: Rotate <span class='m'><b>I</b>′<sub><i>p</i></sub></span> about Z to Align with +I",
              mat: M3,
              chain: "<span class='m'><i>R</i><sub><i>θ</i>,<b>K</b></sub></span> · <span class='m'><i>A</i><sub><b>N</b>,−<b>K</b></sub></span> · <span class='m'><i>T</i><sub>−<i>R</i><sub>0</sub></sub></span>",
              why: "Spins the view plane window upright so its horizontal axis <span class='m'><b>I</b>′<sub><i>p</i></sub></span> aligns with +X and vertical axis <span class='m'><b>J</b>′<sub><i>q</i></sub></span> aligns with +Y.",
              tip: "Notice the window edges are now axis-aligned rectangles!",
            },
            {
              short: "4. <span class='m'><i>T</i><sub>RL</sub></span>",
              title: "Step 4: Flip Right-Handed → Left-Handed (<span class='m'><i>T</i><sub>RL</sub></span>)",
              mat: M4_,
              chain: "<span class='m'><i>T</i><sub>wv</sub></span> = <span class='m'><i>T</i><sub>RL</sub></span> · <span class='m'><i>R</i><sub><i>θ</i>,<b>K</b></sub></span> · <span class='m'><i>A</i><sub><b>N</b>,−<b>K</b></sub></span> · <span class='m'><i>T</i><sub>−<i>R</i><sub>0</sub></sub></span>",
              why: "Negates Z so +Z points deeper into the scene (along +N). These first 4 steps ARE exactly Problem 8.3 (<span class='m'><i>T</i><sub>wv</sub></span>)!",
              tip: "After Step 4, we are in Viewing Coordinates! Window sits at z=0, front at z=f, back at z=b.",
            },
            {
              short: "5. Sh",
              title: "Step 5: Shear Oblique DOP V' onto +Z Axis",
              mat: M5,
              chain: "Sh · <span class='m'><i>T</i><sub>wv</sub></span>",
              why: "Uncrooks the skewed parallelepiped into a straight rectangular box aligned with Z, using shear factors −<span class='m'><i>v</i>′<sub><i>x</i></sub></span>/<span class='m'><i>v</i>′<sub><i>z</i></sub></span> and −<span class='m'><i>v</i>′<sub><i>y</i></sub></span>/<span class='m'><i>v</i>′<sub><i>z</i></sub></span>.",
              tip: "Because the shear preserves I and J, the window stays unchanged while V' becomes parallel to +K!",
            },
            {
              short: "6. <span class='m'><i>T</i><sub>−<i>L</i>′<sub><i>f</i></sub></sub></span>",
              title: "Step 6: Translate Lower-Left-Front Corner <span class='m'><i>L</i>′<sub><i>f</i></sub></span> to Origin",
              mat: M6,
              chain: "<span class='m'><i>T</i><sub>−<i>L</i>′<sub><i>f</i></sub></sub></span> · Sh · <span class='m'><i>T</i><sub>wv</sub></span>",
              why: "The rectangular box currently spans [<span class='m'><i>p</i><sub>min</sub></span>, <span class='m'><i>p</i><sub>max</sub></span>] × [<span class='m'><i>q</i><sub>min</sub></span>, <span class='m'><i>q</i><sub>max</sub></span>] × [f, b]. Translating by (−<span class='m'><i>p</i><sub>min</sub></span>, −<span class='m'><i>q</i><sub>min</sub></span>, −f) puts its corner at (0,0,0)!",
              tip: "Now the volume spans [0, w] × [0, h] × [0, d].",
            },
            {
              short: "7. Scale",
              title: "Step 7: Scale (1/w, 1/h, 1/d) → Canonical Unit Cube!",
              mat: M7,
              chain: "<span class='m'><i>N</i><sub>par</sub></span> = <span class='m'><i>S</i><sub>1/<i>w</i>, 1/<i>h</i>, 1/<i>d</i></sub></span> · <span class='m'><i>T</i><sub>−<i>L</i>′<sub><i>f</i></sub></sub></span> · Sh · <span class='m'><i>T</i><sub>RL</sub></span> · <span class='m'><i>R</i><sub><i>θ</i>,<b>K</b></sub></span> · <span class='m'><i>A</i><sub><b>N</b>,−<b>K</b></sub></span> · <span class='m'><i>T</i><sub>−<i>R</i><sub>0</sub></sub></span>",
              why: "Divides X by w=<span class='m'><i>p</i><sub>max</sub></span>−<span class='m'><i>p</i><sub>min</sub></span>, Y by h=<span class='m'><i>q</i><sub>max</sub></span>−<span class='m'><i>q</i><sub>min</sub></span>, and Z by d=b−f. The entire view volume fits PERFECTLY inside the unit cube [0,1]³!",
              tip: "After <span class='m'><i>N</i><sub>par</sub></span>: View plane is at z = −f/(b−f), and DOP is +K (orthographic!).",
            },
          ],
        };
      } else {
        // PERSPECTIVE MODE (Prob. 8.6)
        // Place COP C behind the view plane (negative N direction) and slightly off-center!
        const C_vcs = [-0.55, -0.35, -1.6]; // relative to R0 in VCS
        const ptVCS = (p, q, nVal) =>
          V3.add(V3.add(V3.add(R0, V3.scale(Ip, p)), V3.scale(Jq, q)), V3.scale(N, nVal));
        const C = ptVCS(C_vcs[0], C_vcs[1], C_vcs[2]);

        const Cw = ptVCS((pmin + pmax) * 0.5, (qmin + qmax) * 0.5, 0);
        const CCw = V3.sub(Cw, C);
        const CCw_prime = M4.applyVec(rot3, CCw); // [c'x, c'y, c'z]
        const cx = CCw_prime[0], cy = CCw_prime[1], cz = CCw_prime[2];

        const T_negC = M4.translate(-C[0], -C[1], -C[2]);
        const Sh = M4.shearZ(-cx / cz, -cy / cz);
        const S_z = M4.scale(1, 1, 1 / (cz + b));
        const S_xy = M4.scale((2 * cz) / (w * (cz + b)), (2 * cz) / (h * (cz + b)), 1);
        const S_all = M4.scale((2 * cz) / (w * (cz + b)), (2 * cz) / (h * (cz + b)), 1 / (cz + b));
        const zf_canon = (cz + f) / (cz + b);

        // Original frustum corners in WCS via rays from C through window corners
        const winW = [
          ptVCS(pmin, qmin, 0),
          ptVCS(pmax, qmin, 0),
          ptVCS(pmax, qmax, 0),
          ptVCS(pmin, qmax, 0),
        ];
        const rayToPlane = (wp, planeDistAlongN) => {
          // Solve (C + t*(wp - C) - R0) . N = planeDistAlongN
          const dir = V3.sub(wp, C);
          const denom = V3.dot(dir, N);
          const num = planeDistAlongN - V3.dot(V3.sub(C, R0), N);
          return V3.add(C, V3.scale(dir, num / denom));
        };
        const frontW = winW.map((wp) => rayToPlane(wp, f));
        const backW = winW.map((wp) => rayToPlane(wp, b));

        // Sample box inside frustum
        const hc = rayToPlane(Cw, 1.0);
        const housePts = [
          V3.add(hc, V3.add(V3.scale(Ip, -0.35), V3.add(V3.scale(Jq, -0.25), V3.scale(N, -0.28)))),
          V3.add(hc, V3.add(V3.scale(Ip, 0.35), V3.add(V3.scale(Jq, -0.25), V3.scale(N, -0.28)))),
          V3.add(hc, V3.add(V3.scale(Ip, 0.35), V3.add(V3.scale(Jq, 0.25), V3.scale(N, -0.28)))),
          V3.add(hc, V3.add(V3.scale(Ip, -0.35), V3.add(V3.scale(Jq, 0.25), V3.scale(N, -0.28)))),
          V3.add(hc, V3.add(V3.scale(Ip, -0.35), V3.add(V3.scale(Jq, -0.25), V3.scale(N, 0.28)))),
          V3.add(hc, V3.add(V3.scale(Ip, 0.35), V3.add(V3.scale(Jq, -0.25), V3.scale(N, 0.28)))),
          V3.add(hc, V3.add(V3.scale(Ip, 0.35), V3.add(V3.scale(Jq, 0.25), V3.scale(N, 0.28)))),
          V3.add(hc, V3.add(V3.scale(Ip, -0.35), V3.add(V3.scale(Jq, 0.25), V3.scale(N, 0.28)))),
        ];

        const M0 = M4.identity();
        const M1 = T_negC;
        const M2 = M4.mul(A_N_negK, M1);
        const M3 = M4.mul(R_theta_K, M2);
        const M4_ = M4.mul(T_RL, M3);
        const M5 = M4.mul(Sh, M4_);
        const M6 = M4.mul(S_z, M5);
        const M7 = M4.mul(S_all, M5);

        return {
          corners: [...frontW, ...backW],
          winPts: winW,
          housePts,
          keyPoint: C,
          keyLabel: "C (COP)",
          targetType: "frustum",
          zfCanon: zf_canon,
          steps: [
            {
              short: "0. WCS",
              title: "Original Perspective Frustum in WCS",
              mat: M0,
              chain: "I (Identity)",
              why: "We start with an arbitrary off-axis, tilted truncated pyramid whose apex is at the Center of Projection C.",
              tip: "Notice the faint cyan target pyramid: our goal is to morph this frustum into -z ≤ x,y ≤ z, <span class='m'><i>z</i><sub><i>f</i></sub></span> ≤ z ≤ 1!",
            },
            {
              short: "1. <span class='m'><i>T</i><sub>−<i>C</i></sub></span>",
              title: "Step 1: Translate Center of Projection C to Origin!",
              mat: M1,
              chain: "<span class='m'><i>T</i><sub>−<i>C</i></sub></span>",
              why: "CRITICAL DIFFERENCE from <span class='m'><i>N</i><sub>par</sub></span>: we translate the EYE (C), not R₀, to (0,0,0), because all perspective rays converge at the origin!",
              tip: "Exam favorite: Why <span class='m'><i>T</i><sub>−<i>C</i></sub></span> instead of <span class='m'><i>T</i><sub>−<i>R</i><sub>0</sub></sub></span>? So the canonical pyramid's apex sits at (0,0,0)!",
            },
            {
              short: "2. <span class='m'><i>A</i><sub><b>N</b>,−<b>K</b></sub></span>",
              title: "Step 2: Align View Plane Normal N with −K",
              mat: M2,
              chain: "<span class='m'><i>A</i><sub><b>N</b>,−<b>K</b></sub></span> · <span class='m'><i>T</i><sub>−<i>C</i></sub></span>",
              why: "Rotates the frustum so the view plane, front plane, and back plane are all parallel to the xy-plane.",
              tip: "C stays locked at the origin (0,0,0) during every rotation!",
            },
            {
              short: "3. <span class='m'><i>R</i><sub><i>θ</i>,<b>K</b></sub></span>",
              title: "Step 3: Rotate <span class='m'><b>I</b>′<sub><i>p</i></sub></span> about Z to Align with +I",
              mat: M3,
              chain: "<span class='m'><i>R</i><sub><i>θ</i>,<b>K</b></sub></span> · <span class='m'><i>A</i><sub><b>N</b>,−<b>K</b></sub></span> · <span class='m'><i>T</i><sub>−<i>C</i></sub></span>",
              why: "Levels the camera horizon so the rectangular window aligns with the X and Y axes.",
              tip: "Same alignment step as parallel normalization.",
            },
            {
              short: "4. <span class='m'><i>T</i><sub>RL</sub></span>",
              title: "Step 4: Flip Right-Handed → Left-Handed (<span class='m'><i>T</i><sub>RL</sub></span>)",
              mat: M4_,
              chain: "<span class='m'><i>T</i><sub>RL</sub></span> · <span class='m'><i>R</i><sub><i>θ</i>,<b>K</b></sub></span> · <span class='m'><i>A</i><sub><b>N</b>,−<b>K</b></sub></span> · <span class='m'><i>T</i><sub>−<i>C</i></sub></span>",
              why: "Negates Z so +Z goes forward from the eye C into the scene. The frustum is still tilted/skewed off-center along <span class='m'>(<i>CC</i><sub><i>W</i></sub>)′</span>!",
              tip: "Here <span class='m'>(<i>CC</i><sub><i>W</i></sub>)′</span> = (<span class='m'><i>c</i>′<sub><i>x</i></sub></span>, <span class='m'><i>c</i>′<sub><i>y</i></sub></span>, <span class='m'><i>c</i>′<sub><i>z</i></sub></span>) joins the origin to the transformed window center.",
            },
            {
              short: "5. Sh",
              title: "Step 5: Shear Centerline <span class='m'>(<i>CC</i><sub><i>W</i></sub>)′</span> onto +Z Axis",
              mat: M5,
              chain: "Sh · <span class='m'><i>T</i><sub>RL</sub></span> · <span class='m'><i>R</i><sub><i>θ</i>,<b>K</b></sub></span> · <span class='m'><i>A</i><sub><b>N</b>,−<b>K</b></sub></span> · <span class='m'><i>T</i><sub>−<i>C</i></sub></span>",
              why: "Shears by (−<span class='m'><i>c</i>′<sub><i>x</i></sub></span>/<span class='m'><i>c</i>′<sub><i>z</i></sub></span>, −<span class='m'><i>c</i>′<sub><i>y</i></sub></span>/<span class='m'><i>c</i>′<sub><i>z</i></sub></span>) so the frustum becomes perfectly symmetric around the +Z axis! Window center is now at (0, 0, <span class='m'><i>c</i>′<sub><i>z</i></sub></span>).",
              tip: "Back plane is at <span class='m'><i>z</i><sub><i>b</i></sub></span> = <span class='m'><i>c</i>′<sub><i>z</i></sub></span> + b, front plane at <span class='m'><i>z</i><sub><i>f</i></sub></span> = <span class='m'><i>c</i>′<sub><i>z</i></sub></span> + f.",
            },
            {
              short: "6. Scale Z",
              title: "Step 6a: Scale Z by 1/(<span class='m'><i>c</i>′<sub><i>z</i></sub></span> + b) → Back Plane at z = 1",
              mat: M6,
              chain: "<span class='m'><i>S</i><sub>1, 1, 1/(<i>c</i>′<sub><i>z</i></sub>+<i>b</i>)</sub></span> · Sh · ...",
              why: "Compresses depth so the back clipping plane lands cleanly on z = 1. Front plane lands at <span class='m'><i>z</i><sub><i>f</i></sub></span> = (<span class='m'><i>c</i>′<sub><i>z</i></sub></span> + f)/(<span class='m'><i>c</i>′<sub><i>z</i></sub></span> + b) ≈ " + fmt(zf_canon, 2) + ".",
              tip: "Next we scale X and Y so the 4 slanted side walls become x = ±z and y = ±z!",
            },
            {
              short: "7. Scale XY",
              title: "Step 6b: Scale X & Y → Canonical Truncated Pyramid!",
              mat: M7,
              chain: "<span class='m'><i>N</i><sub>per</sub></span> = <span class='m'><i>S</i><sub><i>s</i><sub><i>x</i></sub>, <i>s</i><sub><i>y</i></sub>, <i>s</i><sub><i>z</i></sub></sub></span> · Sh · <span class='m'><i>T</i><sub>RL</sub></span> · <span class='m'><i>R</i><sub><i>θ</i>,<b>K</b></sub></span> · <span class='m'><i>A</i><sub><b>N</b>,−<b>K</b></sub></span> · <span class='m'><i>T</i><sub>−<i>C</i></sub></span>",
              why: `Scales <span class="m"><i>x</i></span> by <span class="m">2<i>c</i>′<sub><i>z</i></sub> / [<i>w</i>(<i>c</i>′<sub><i>z</i></sub> + <i>b</i>)]</span> and <span class="m"><i>y</i></span> by <span class="m">2<i>c</i>′<sub><i>z</i></sub> / [<i>h</i>(<i>c</i>′<sub><i>z</i></sub> + <i>b</i>)]</span> so the 4 side planes become exactly <span class="m"><i>x</i> = ±<i>z</i></span> and <span class="m"><i>y</i> = ±<i>z</i></span>!`,
              tip: `Final canonical bounds: -z ≤ x ≤ z, -z ≤ y ≤ z, ${fmt(zf_canon, 2)} ≤ z ≤ 1. COP stays at (0,0,0)!`,
            },
          ],
        };
      }
    }

    let pipe = buildPipeline(mode);

    const scene = new Scene3D(canvas, {
      yaw: 0.65,
      pitch: 0.38,
      dist: 6.2,
      leftHandedDisplay: true,
      onRender(s) {
        s.drawGrid(3, 1, -1.2);
        s.drawAxes(1.8, ["X", "Y", "Z"], [0, 0, 0]);

        // Draw faint ghost of target canonical volume
        if (pipe.targetType === "cube") {
          const cube = [
            [0, 0, 0], [1, 0, 0], [1, 1, 0], [0, 1, 0],
            [0, 0, 1], [1, 0, 1], [1, 1, 1], [0, 1, 1],
          ];
          s.addBox(cube, {
            fill: "rgba(56,189,248,0.05)",
            stroke: "rgba(56,189,248,0.38)",
            width: 1.2,
          });
          s.addLabel([1, 1, 1], "Target: Unit Cube [0,1]³", { color: "#38bdf8" });
        } else {
          const zf = pipe.zfCanon;
          const frust = [
            [-zf, -zf, zf], [zf, -zf, zf], [zf, zf, zf], [-zf, zf, zf],
            [-1, -1, 1], [1, -1, 1], [1, 1, 1], [-1, 1, 1],
          ];
          s.addBox(frust, {
            fill: "rgba(56,189,248,0.05)",
            stroke: "rgba(56,189,248,0.38)",
            width: 1.2,
          });
          s.addLine([0, 0, 0], [-zf, -zf, zf], { color: "rgba(56,189,248,0.25)", dash: [3, 3] });
          s.addLine([0, 0, 0], [zf, -zf, zf], { color: "rgba(56,189,248,0.25)", dash: [3, 3] });
          s.addLine([0, 0, 0], [zf, zf, zf], { color: "rgba(56,189,248,0.25)", dash: [3, 3] });
          s.addLine([0, 0, 0], [-zf, zf, zf], { color: "rgba(56,189,248,0.25)", dash: [3, 3] });
          s.addLabel([1, 1, 1], "Target: -z≤x,y≤z, zf≤z≤1", { color: "#38bdf8" });
        }

        // Transform live view volume + window + test cube by currentMat
        const tCorners = pipe.corners.map((p) => M4.applyPoint(currentMat, p));
        const tWin = pipe.winPts.map((p) => M4.applyPoint(currentMat, p));
        const tHouse = pipe.housePts.map((p) => M4.applyPoint(currentMat, p));
        const tKey = M4.applyPoint(currentMat, pipe.keyPoint);

        s.addBox(tCorners, {
          fill: "rgba(167,139,250,0.12)",
          frontFill: "rgba(52,211,153,0.22)",
          backFill: "rgba(251,191,36,0.2)",
          stroke: "#a78bfa",
          width: 2,
        });

        s.addPoly(tWin, {
          fill: "rgba(56,189,248,0.12)",
          stroke: "#38bdf8",
          width: 1.5,
        });

        s.addBox(tHouse, {
          fill: "rgba(251,113,133,0.25)",
          stroke: "#fb7185",
          width: 1.7,
        });

        s.addPoint(tKey, { color: "#fbbf24", r: 5.5, label: pipe.keyLabel });

        if (pipe.targetType === "frustum") {
          for (let i = 0; i < 4; i++) {
            s.addLine(tKey, tCorners[i], { color: "rgba(251,191,36,0.45)", dash: [4, 4] });
          }
        }
      },
    });

    function animateTo(stepIdx) {
      currentStep = Math.max(0, Math.min(pipe.steps.length - 1, stepIdx));
      animFrom = currentMat.map((r) => [...r]);
      animTo = pipe.steps[currentStep].mat;
      animT = 0;
      renderStepUI();

      function tick() {
        animT = Math.min(1, animT + 0.065);
        // Smoothstep ease
        const e = animT * animT * (3 - 2 * animT);
        currentMat = M4.lerp(animFrom, animTo, e);
        scene.render();
        if (animT < 1) requestAnimationFrame(tick);
      }
      requestAnimationFrame(tick);
    }

    function renderStepUI() {
      btnPar.classList.toggle("active-tab", mode === "parallel");
      btnPer.classList.toggle("active-tab", mode === "perspective");

      stepperEl.innerHTML = pipe.steps
        .map(
          (st, i) =>
            `<button class="step-pill ${i === currentStep ? "active" : ""}" data-step="${i}">${st.short}</button>`
        )
        .join("");

      stepperEl.querySelectorAll(".step-pill").forEach((btn) => {
        btn.addEventListener("click", () => animateTo(+btn.dataset.step));
      });

      const s = pipe.steps[currentStep];
      infoEl.innerHTML = `
        <div style="font-weight:800;color:var(--text-bright);margin-bottom:6px;font-size:0.95rem;">${s.title}</div>
        <div class="readout-mono" style="color:var(--accent);margin-bottom:8px;">Active Chain: ${s.chain}</div>
        <p style="margin:0 0 8px;">${s.why}</p>
        <div style="color:var(--amber);font-size:0.82rem;"><strong>💡 Exam Tip:</strong> ${s.tip}</div>
      `;
    }

    btnPar.addEventListener("click", () => {
      mode = "parallel";
      pipe = buildPipeline(mode);
      currentStep = 0;
      currentMat = M4.identity();
      renderStepUI();
      scene.render();
    });
    btnPer.addEventListener("click", () => {
      mode = "perspective";
      pipe = buildPipeline(mode);
      currentStep = 0;
      currentMat = M4.identity();
      renderStepUI();
      scene.render();
    });
    btnPrev.addEventListener("click", () => animateTo(currentStep - 1));
    btnNext.addEventListener("click", () => animateTo(currentStep + 1));

    renderStepUI();
    scene.render();
  }

  /* ------------------------------------------------------------------------
     LAB 4: 3D Clipping Lab — Cohen-Sutherland (6-Bit) & Liang-Barsky
     (Probs 8.8, 8.9, 8.10, 8.12)
     ------------------------------------------------------------------------ */
  function initClippingLab() {
    const canvas = document.getElementById("canvas-clip");
    if (!canvas) return;

    let mode = "parallel"; // "parallel" | "perspective"
    const st = {
      p1: [-0.35, 0.25, 0.2],
      p2: [1.3, 0.85, 0.85],
      zf: 0.3,
    };

    const btnPar = document.getElementById("clip-btn-par");
    const btnPer = document.getElementById("clip-btn-per");
    const zfRow = document.getElementById("clip-zf-row");
    const elZf = document.getElementById("clip-zf");

    const ids = [
      ["clip-x1", "p1", 0], ["clip-y1", "p1", 1], ["clip-z1", "p1", 2],
      ["clip-x2", "p2", 0], ["clip-y2", "p2", 1], ["clip-z2", "p2", 2],
    ];

    function outcode(pt) {
      const [x, y, z] = pt;
      const s = (v) => (v > 1e-6 ? 1 : 0);
      if (mode === "parallel") {
        // Prob 8.8(a): Bit1(Top y-1), Bit2(Bot -y), Bit3(Right x-1), Bit4(Left -x), Bit5(Back z-1), Bit6(Front -z)
        return [s(y - 1), s(-y), s(x - 1), s(-x), s(z - 1), s(-z)];
      } else {
        // Prob 8.8(b): Bit1(y-z), Bit2(-z-y), Bit3(x-z), Bit4(-z-x), Bit5(z-1), Bit6(zf-z)
        return [s(y - z), s(-z - y), s(x - z), s(-z - x), s(z - 1), s(st.zf - z)];
      }
    }

    function liangBarsky(p1, p2) {
      const dx = p2[0] - p1[0];
      const dy = p2[1] - p1[1];
      const dz = p2[2] - p1[2];

      let rows;
      if (mode === "parallel") {
        rows = [
          { name: "1. Left (x≥0)", p: -dx, q: p1[0] },
          { name: "2. Right (x≤1)", p: dx, q: 1 - p1[0] },
          { name: "3. Bottom (y≥0)", p: -dy, q: p1[1] },
          { name: "4. Top (y≤1)", p: dy, q: 1 - p1[1] },
          { name: "5. Front (z≥0)", p: -dz, q: p1[2] },
          { name: "6. Back (z≤1)", p: dz, q: 1 - p1[2] },
        ];
      } else {
        rows = [
          { name: "1. Left (−z≤x)", p: -dx - dz, q: p1[0] + p1[2] },
          { name: "2. Right (x≤z)", p: dx - dz, q: p1[2] - p1[0] },
          { name: "3. Bottom (−z≤y)", p: -dy - dz, q: p1[1] + p1[2] },
          { name: "4. Top (y≤z)", p: dy - dz, q: p1[2] - p1[1] },
          { name: "5. Front (zf≤z)", p: -dz, q: p1[2] - st.zf },
          { name: "6. Back (z≤1)", p: dz, q: 1 - p1[2] },
        ];
      }

      let u1 = 0;
      let u2 = 1;
      let rejected = false;

      for (const r of rows) {
        if (Math.abs(r.p) < 1e-8) {
          r.rText = r.q < 0 ? "Outside!" : "Parallel OK";
          if (r.q < 0) rejected = true;
        } else {
          const ratio = r.q / r.p;
          r.rText = fmt(ratio, 3);
          if (r.p < 0) {
            r.role = "Entering (u₁)";
            if (ratio > u1) u1 = ratio;
          } else {
            r.role = "Leaving (u₂)";
            if (ratio < u2) u2 = ratio;
          }
        }
      }

      if (u1 > u2) rejected = true;
      const clipped = rejected
        ? null
        : [V3.lerp(p1, p2, u1), V3.lerp(p1, p2, u2)];

      return { rows, u1, u2, rejected, clipped };
    }

    const scene = new Scene3D(canvas, {
      yaw: 0.64,
      pitch: 0.38,
      dist: 4.5,
      target: [0.35, 0.35, 0.5],
      leftHandedDisplay: true,
      onRender(s) {
        s.target = mode === "parallel" ? [0.5, 0.5, 0.5] : [0, 0, 0.55];
        s.drawAxes(1.5, ["X", "Y", "Z"], [0, 0, 0]);

        if (mode === "parallel") {
          const cube = [
            [0, 0, 0], [1, 0, 0], [1, 1, 0], [0, 1, 0],
            [0, 0, 1], [1, 0, 1], [1, 1, 1], [0, 1, 1],
          ];
          s.addBox(cube, {
            fill: "rgba(56,189,248,0.08)",
            frontFill: "rgba(52,211,153,0.12)",
            backFill: "rgba(251,191,36,0.12)",
            stroke: "rgba(56,189,248,0.85)",
            width: 1.7,
          });
        } else {
          const zf = st.zf;
          const frust = [
            [-zf, -zf, zf], [zf, -zf, zf], [zf, zf, zf], [-zf, zf, zf],
            [-1, -1, 1], [1, -1, 1], [1, 1, 1], [-1, 1, 1],
          ];
          s.addBox(frust, {
            fill: "rgba(167,139,250,0.09)",
            frontFill: "rgba(52,211,153,0.14)",
            backFill: "rgba(251,191,36,0.14)",
            stroke: "rgba(167,139,250,0.85)",
            width: 1.7,
          });
          for (let i = 0; i < 4; i++) {
            s.addLine([0, 0, 0], frust[i], { color: "rgba(167,139,250,0.3)", dash: [3, 3] });
          }
          s.addPoint([0, 0, 0], { color: "#fbbf24", r: 4, label: "COP(0,0,0)" });
        }

        const lb = liangBarsky(st.p1, st.p2);

        // Full original line (coral dashed)
        s.addLine(st.p1, st.p2, { color: "#fb7185", width: 2.2, dash: [6, 5] });
        s.addPoint(st.p1, { color: "#fb7185", r: 5, label: "P₁" });
        s.addPoint(st.p2, { color: "#fb7185", r: 5, label: "P₂" });

        // Clipped visible portion (glowing emerald solid)
        if (lb.clipped) {
          s.addLine(lb.clipped[0], lb.clipped[1], { color: "#34d399", width: 4.2, zBias: -0.2 });
          s.addPoint(lb.clipped[0], { color: "#34d399", r: 5.2, label: lb.u1 > 0.001 ? `I₁(u=${fmt(lb.u1, 2)})` : "" });
          s.addPoint(lb.clipped[1], { color: "#34d399", r: 5.2, label: lb.u2 < 0.999 ? `I₂(u=${fmt(lb.u2, 2)})` : "" });
        }
      },
    });

    function sync() {
      btnPar.classList.toggle("active-tab", mode === "parallel");
      btnPer.classList.toggle("active-tab", mode === "perspective");
      zfRow.style.display = mode === "perspective" ? "flex" : "none";
      document.getElementById("clip-zf-val").textContent = fmt(st.zf, 2);

      for (const [id, key, idx] of ids) {
        const el = document.getElementById(id);
        el.value = st[key][idx];
        document.getElementById(id + "-val").textContent = fmt(st[key][idx], 2);
      }

      const c1 = outcode(st.p1);
      const c2 = outcode(st.p2);
      const bitAnd = c1.map((b, i) => b & c2[i]);
      const allZero1 = c1.every((b) => b === 0);
      const allZero2 = c2.every((b) => b === 0);
      const andZero = bitAnd.every((b) => b === 0);

      let catHtml;
      if (allZero1 && allZero2) {
        catHtml = `<span class="status-badge status-visible">Trivially Visible (Both 000000)</span>`;
      } else if (!andZero) {
        catHtml = `<span class="status-badge status-rejected">Trivially Not Visible (AND ≠ 000000)</span>`;
      } else {
        catHtml = `<span class="status-badge status-candidate">Clipping Candidate (AND = 000000)</span>`;
      }

      const bitNames = ["B1 Top", "B2 Bot", "B3 Rgt", "B4 Lft", "B5 Bck", "B6 Frt"];
      const renderBits = (arr) =>
        `<div class="bit-row">${arr
          .map((b, i) => `<div class="bit-cell ${b ? "on" : ""}"><span class="b-idx">${bitNames[i]}</span><span class="b-val">${b}</span></div>`)
          .join("")}</div>`;

      document.getElementById("clip-cs-out").innerHTML = `
        <div style="margin-bottom:8px;">${catHtml}</div>
        <div style="font-size:0.78rem;font-weight:700;color:var(--text-muted);">P₁ Outcode = <code>${c1.join("")}</code></div>
        ${renderBits(c1)}
        <div style="font-size:0.78rem;font-weight:700;color:var(--text-muted);margin-top:6px;">P₂ Outcode = <code>${c2.join("")}</code></div>
        ${renderBits(c2)}
        <div class="readout-mono" style="margin-top:8px;">
          Bitwise AND: <strong>${c1.join("")} &amp; ${c2.join("")} = ${bitAnd.join("")}</strong>
        </div>
      `;

      const lb = liangBarsky(st.p1, st.p2);
      document.getElementById("clip-lb-out").innerHTML = `
        <table>
          <thead><tr><th>Plane (k)</th><th>p<sub>k</sub></th><th>q<sub>k</sub></th><th>q<sub>k</sub>/p<sub>k</sub></th><th>Role</th></tr></thead>
          <tbody>
            ${lb.rows
              .map(
                (r) => `<tr>
                  <td>${r.name}</td>
                  <td><span class="m">${fmt(r.p, 2)}</span></td>
                  <td><span class="m">${fmt(r.q, 2)}</span></td>
                  <td><span class="m">${r.rText}</span></td>
                  <td style="font-size:0.76rem;color:var(--text-muted);">${r.role || "—"}</td>
                </tr>`
              )
              .join("")}
          </tbody>
        </table>
        <div class="readout-mono" style="margin-top:8px;">
          ${
            lb.rejected
              ? `<span style="color:var(--coral)"><strong>Result: COMPLETELY REJECTED</strong> (u₁ = ${fmt(lb.u1, 3)} &gt; u₂ = ${fmt(lb.u2, 3)} or parallel outside)</span>`
              : `<span style="color:var(--emerald)"><strong>Clipped Interval:</strong> u ∈ [${fmt(lb.u1, 3)}, ${fmt(lb.u2, 3)}]</span><br>
                 Visible Segment: <strong>${fmtVec(lb.clipped[0])}</strong> → <strong>${fmtVec(lb.clipped[1])}</strong>`
          }
        </div>
      `;

      scene.render();
    }

    for (const [id, key, idx] of ids) {
      document.getElementById(id).addEventListener("input", (e) => {
        st[key][idx] = +e.target.value;
        sync();
      });
    }
    elZf.addEventListener("input", () => { st.zf = +elZf.value; sync(); });

    btnPar.addEventListener("click", () => {
      mode = "parallel";
      st.p1 = [-0.35, 0.25, 0.2];
      st.p2 = [1.3, 0.85, 0.85];
      sync();
    });
    btnPer.addEventListener("click", () => {
      mode = "perspective";
      st.p1 = [-0.85, 0.1, 0.45];
      st.p2 = [0.75, 0.6, 0.85];
      sync();
    });

    document.getElementById("clip-pre-vis").addEventListener("click", () => {
      if (mode === "parallel") { st.p1 = [0.2, 0.2, 0.2]; st.p2 = [0.8, 0.8, 0.8]; }
      else { st.p1 = [-0.2, -0.1, 0.5]; st.p2 = [0.3, 0.35, 0.85]; }
      sync();
    });
    document.getElementById("clip-pre-rej").addEventListener("click", () => {
      if (mode === "parallel") { st.p1 = [1.2, 0.3, 0.2]; st.p2 = [1.45, 0.9, 0.8]; }
      else { st.p1 = [0.95, 0.2, 0.5]; st.p2 = [1.2, 0.4, 0.8]; }
      sync();
    });
    document.getElementById("clip-pre-cross").addEventListener("click", () => {
      if (mode === "parallel") { st.p1 = [-0.35, 0.25, 0.2]; st.p2 = [1.3, 0.85, 0.85]; }
      else { st.p1 = [-0.85, 0.1, 0.45]; st.p2 = [0.75, 0.6, 0.85]; }
      sync();
    });
    document.getElementById("clip-pre-miss").addEventListener("click", () => {
      if (mode === "parallel") { st.p1 = [0.7, 1.35, 0.5]; st.p2 = [1.35, 0.7, 0.5]; }
      else { st.p1 = [0.4, 1.15, 0.65]; st.p2 = [1.15, 0.4, 0.65]; }
      sync();
    });

    sync();
  }

  /* ------------------------------------------------------------------------
     LAB 5: Camera System Calls (perspective, orthographic, lookat + Fly-By)
     (Sec 8.4, Fig. 8-12)
     ------------------------------------------------------------------------ */
  function initCameraLab() {
    const worldCanvas = document.getElementById("canvas-cam-world");
    const screenCanvas = document.getElementById("canvas-cam-screen");
    if (!worldCanvas || !screenCanvas) return;

    let projType = "perspective";
    let flyRunning = false;
    let flyAngle = 0.55;
    const st = { fov: 50, aw: 1.33, zf: 1.2, zb: 9.0, radius: 4.8, camY: 1.7 };

    const btnPer = document.getElementById("cam-btn-per");
    const btnOrt = document.getElementById("cam-btn-ort");
    const btnFly = document.getElementById("cam-btn-fly");
    const codeOut = document.getElementById("cam-code-out");

    // 3D House vertices + edges centered around P(0,0,0)
    const houseVerts = [
      [-0.9, 0, -0.9], [0.9, 0, -0.9], [0.9, 0, 0.9], [-0.9, 0, 0.9], // floor 0..3
      [-0.9, 1.1, -0.9], [0.9, 1.1, -0.9], [0.9, 1.1, 0.9], [-0.9, 1.1, 0.9], // walls 4..7
      [0, 1.95, -0.9], [0, 1.95, 0.9], // roof ridge 8,9
      [-0.25, 0, 0.9], [0.25, 0, 0.9], [0.25, 0.68, 0.9], [-0.25, 0.68, 0.9], // door 10..13
    ];
    const houseEdges = [
      [0, 1], [1, 2], [2, 3], [3, 0],
      [4, 5], [5, 6], [6, 7], [7, 4],
      [0, 4], [1, 5], [2, 6], [3, 7],
      [4, 8], [5, 8], [7, 9], [6, 9], [8, 9],
      [10, 13], [13, 12], [12, 11],
    ];

    function getCameraBasis() {
      const C = [st.radius * Math.sin(flyAngle), st.camY, st.radius * Math.cos(flyAngle)];
      const P = [0, 0.75, 0];
      const N = V3.norm(V3.sub(P, C)); // Looking from C -> P (+depth)
      const U = [0, 1, 0];
      const Uq = V3.sub(U, V3.scale(N, V3.dot(N, U)));
      const Jq = V3.norm(Uq);
      const Ip = V3.norm(V3.cross(N, Jq)); // Left-handed VCS: Ip right, Jq up, N forward
      return { C, P, N, Jq, Ip };
    }

    const worldScene = new Scene3D(worldCanvas, {
      yaw: 0.45,
      pitch: 0.45,
      dist: 12.5,
      onRender(s) {
        s.drawGrid(5, 1, 0);
        s.drawAxes(2.0, ["X", "Y", "Z"], [0, 0, 0]);

        // Draw house
        for (const [i, j] of houseEdges) {
          s.addLine(houseVerts[i], houseVerts[j], { color: "#34d399", width: 2 });
        }

        const { C, P, N, Jq, Ip } = getCameraBasis();

        // Draw camera fly-by orbit circle
        const segs = 36;
        for (let i = 0; i < segs; i++) {
          const a1 = (i / segs) * Math.PI * 2;
          const a2 = ((i + 1) / segs) * Math.PI * 2;
          s.addLine(
            [st.radius * Math.sin(a1), st.camY, st.radius * Math.cos(a1)],
            [st.radius * Math.sin(a2), st.camY, st.radius * Math.cos(a2)],
            { color: "rgba(251,191,36,0.3)", dash: [4, 4] }
          );
        }

        s.addPoint(C, { color: "#fb7185", r: 6, label: "C (Camera)" });
        s.addPoint(P, { color: "#fbbf24", r: 4.5, label: "P (Target)" });
        s.addLine(C, P, { color: "rgba(251,191,36,0.65)", dash: [5, 4] });

        // Draw camera frustum or orthographic box
        const cornerAt = (dist, hw, hh) => {
          const cen = V3.add(C, V3.scale(N, dist));
          return [
            V3.add(V3.add(cen, V3.scale(Ip, -hw)), V3.scale(Jq, -hh)),
            V3.add(V3.add(cen, V3.scale(Ip, hw)), V3.scale(Jq, -hh)),
            V3.add(V3.add(cen, V3.scale(Ip, hw)), V3.scale(Jq, hh)),
            V3.add(V3.add(cen, V3.scale(Ip, -hw)), V3.scale(Jq, hh)),
          ];
        };

        let front4, back4;
        if (projType === "perspective") {
          const tanHalf = Math.tan(((st.fov * 0.5) * Math.PI) / 180);
          const hf = st.zf * tanHalf;
          const wf = hf * st.aw;
          const hb = st.zb * tanHalf;
          const wb = hb * st.aw;
          front4 = cornerAt(st.zf, wf, hf);
          back4 = cornerAt(st.zb, wb, hb);
          for (let i = 0; i < 4; i++) {
            s.addLine(C, front4[i], { color: "rgba(251,113,133,0.4)", dash: [3, 3] });
          }
        } else {
          const hh = 2.0;
          const hw = hh * st.aw;
          front4 = cornerAt(st.zf, hw, hh);
          back4 = cornerAt(st.zb, hw, hh);
        }

        s.addBox([...front4, ...back4], {
          fill: "rgba(56,189,248,0.06)",
          frontFill: "rgba(52,211,153,0.16)",
          backFill: "rgba(251,191,36,0.1)",
          stroke: "rgba(56,189,248,0.7)",
          width: 1.4,
        });
      },
    });

    function renderCameraScreen() {
      const ctx = screenCanvas.getContext("2d");
      const rect = screenCanvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = Math.max(240, rect.width || 300);
      const h = 210;
      screenCanvas.width = Math.round(w * dpr);
      screenCanvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      ctx.fillStyle = "#070c17";
      ctx.fillRect(0, 0, w, h);

      // Draw viewport frame matching aspect ratio aw
      const pad = 14;
      let vw = w - pad * 2;
      let vh = vw / st.aw;
      if (vh > h - pad * 2) {
        vh = h - pad * 2;
        vw = vh * st.aw;
      }
      const ox = (w - vw) * 0.5;
      const oy = (h - vh) * 0.5;

      ctx.strokeStyle = "rgba(56,189,248,0.6)";
      ctx.lineWidth = 1.5;
      ctx.strokeRect(ox, oy, vw, vh);

      ctx.save();
      ctx.beginPath();
      ctx.rect(ox, oy, vw, vh);
      ctx.clip();

      const { C, N, Jq, Ip } = getCameraBasis();
      const tanHalf = Math.tan(((st.fov * 0.5) * Math.PI) / 180);

      // Convert world vertex to camera VCS (x, y, z)
      const toCam = (v) => {
        const d = V3.sub(v, C);
        return [V3.dot(d, Ip), V3.dot(d, Jq), V3.dot(d, N)];
      };

      // Clip 3D line against near (zf) and far (zb) in camera space, then project to NDC [-1,1]
      for (const [i, j] of houseEdges) {
        let a = toCam(houseVerts[i]);
        let b = toCam(houseVerts[j]);

        // Clip against z >= zf and z <= zb
        let t0 = 0, t1 = 1;
        const dz = b[2] - a[2];
        // z >= zf => -dz * t <= a[2] - zf
        const clipPlane = (p, q) => {
          if (Math.abs(p) < 1e-8) return q >= 0;
          const r = q / p;
          if (p < 0) { if (r > t1) return false; if (r > t0) t0 = r; }
          else { if (r < t0) return false; if (r < t1) t1 = r; }
          return true;
        };
        if (!clipPlane(-dz, a[2] - st.zf)) continue;
        if (!clipPlane(dz, st.zb - a[2])) continue;

        const ca = V3.lerp(a, b, t0);
        const cb = V3.lerp(a, b, t1);

        const proj2D = (pt) => {
          let nx, ny;
          if (projType === "perspective") {
            const hh = pt[2] * tanHalf;
            const hw = hh * st.aw;
            nx = pt[0] / hw;
            ny = pt[1] / hh;
          } else {
            const hh = 2.0;
            const hw = hh * st.aw;
            nx = pt[0] / hw;
            ny = pt[1] / hh;
          }
          return [ox + (nx * 0.5 + 0.5) * vw, oy + (0.5 - ny * 0.5) * vh];
        };

        const pa = proj2D(ca);
        const pb = proj2D(cb);
        ctx.beginPath();
        ctx.moveTo(pa[0], pa[1]);
        ctx.lineTo(pb[0], pb[1]);
        ctx.strokeStyle = "#34d399";
        ctx.lineWidth = 2;
        ctx.stroke();
      }
      ctx.restore();

      ctx.fillStyle = "rgba(226,232,240,0.8)";
      ctx.font = '600 11px "JetBrains Mono", sans-serif';
      ctx.fillText("Camera Output (2D Viewport)", ox + 6, oy + 15);
    }

    function sync() {
      btnPer.classList.toggle("active-tab", projType === "perspective");
      btnOrt.classList.toggle("active-tab", projType === "orthographic");
      document.getElementById("cam-fov-val").textContent = `${st.fov}°`;
      document.getElementById("cam-aw-val").textContent = fmt(st.aw, 2);
      document.getElementById("cam-zf-val").textContent = fmt(st.zf, 1);
      document.getElementById("cam-zb-val").textContent = fmt(st.zb, 1);
      document.getElementById("cam-ang-val").textContent = `${Math.round((flyAngle * 180) / Math.PI) % 360}°`;

      const { C, P } = getCameraBasis();
      const call1 =
        projType === "perspective"
          ? `perspective(a=${st.fov}°, aw=${fmt(st.aw, 2)}, zf=${fmt(st.zf, 1)}, zb=${fmt(st.zb, 1)})`
          : `orthographic(-${fmt(2 * st.aw, 1)}, ${fmt(2 * st.aw, 1)}, -2.0, 2.0, ${fmt(st.zf, 1)}, ${fmt(st.zb, 1)})`;
      const call2 = `lookat(${fmt(C[0], 1)}, ${fmt(C[1], 1)}, ${fmt(C[2], 1)},  ${fmt(P[0], 1)}, ${fmt(P[1], 1)}, ${fmt(P[2], 1)})`;

      codeOut.innerHTML = `<div class="readout-mono">${call1}<br>${call2}</div>`;
      worldScene.render();
      renderCameraScreen();
    }

    function flyLoop() {
      if (!flyRunning) return;
      flyAngle += 0.015;
      document.getElementById("cam-ang").value = Math.round((flyAngle * 180) / Math.PI) % 360;
      sync();
      requestAnimationFrame(flyLoop);
    }

    btnPer.addEventListener("click", () => { projType = "perspective"; sync(); });
    btnOrt.addEventListener("click", () => { projType = "orthographic"; sync(); });
    btnFly.addEventListener("click", () => {
      flyRunning = !flyRunning;
      btnFly.textContent = flyRunning ? "⏸ Pause Fly-By" : "▶ Play Fly-By (Fig. 8-12)";
      if (flyRunning) flyLoop();
    });

    document.getElementById("cam-fov").addEventListener("input", (e) => { st.fov = +e.target.value; sync(); });
    document.getElementById("cam-aw").addEventListener("input", (e) => { st.aw = +e.target.value; sync(); });
    document.getElementById("cam-zf").addEventListener("input", (e) => { st.zf = +e.target.value; sync(); });
    document.getElementById("cam-zb").addEventListener("input", (e) => { st.zb = +e.target.value; sync(); });
    document.getElementById("cam-ang").addEventListener("input", (e) => { flyAngle = (+e.target.value * Math.PI) / 180; sync(); });

    window.addEventListener("resize", () => renderCameraScreen());
    sync();
  }

  /* ------------------------------------------------------------------------
     App Chrome: Theme toggle, mobile sidebar, section progress tracking
     ------------------------------------------------------------------------ */
  function initAppChrome() {
    // Theme toggle
    const themeBtn = document.getElementById("btn-theme");
    // Global 3D label toggles (sidebar + mobile bar)
    ["btn-labels-global", "btn-labels-mobile"].forEach((id) => {
      const b = document.getElementById(id);
      if (b) b.addEventListener("click", () => window.CG3D.toggleShowLabels());
    });
    window.CG3D.syncLabelButtons();
    const savedTheme = localStorage.getItem("ch8-theme") || "dark";
    document.documentElement.setAttribute("data-theme", savedTheme);
    const updateThemeLabel = () => {
      const isLight = document.documentElement.getAttribute("data-theme") === "light";
      themeBtn.textContent = isLight ? "🌙 Dark Mode" : "☀️ Light Mode";
    };
    updateThemeLabel();
    themeBtn.addEventListener("click", () => {
      const next = document.documentElement.getAttribute("data-theme") === "light" ? "dark" : "light";
      document.documentElement.setAttribute("data-theme", next);
      localStorage.setItem("ch8-theme", next);
      updateThemeLabel();
    });

    // Mobile sidebar drawer
    const sidebar = document.getElementById("sidebar");
    const menuBtn = document.getElementById("btn-mobile-menu");
    if (menuBtn && sidebar) {
      menuBtn.addEventListener("click", () => sidebar.classList.toggle("open"));
      sidebar.querySelectorAll(".nav-link").forEach((l) =>
        l.addEventListener("click", () => sidebar.classList.remove("open"))
      );
    }

    // Section completion tracker
    const doneSet = new Set(JSON.parse(localStorage.getItem("ch8-done") || "[]"));
    const doneBtns = document.querySelectorAll(".btn-done");
    const progressFill = document.getElementById("progress-fill");
    const progressPct = document.getElementById("progress-pct");

    function updateProgress() {
      const total = doneBtns.length;
      const count = doneSet.size;
      const pct = total ? Math.round((count / total) * 100) : 0;
      if (progressFill) progressFill.style.width = pct + "%";
      if (progressPct) progressPct.textContent = `${pct}% (${count}/${total})`;

      doneBtns.forEach((btn) => {
        const id = btn.dataset.sec;
        const isDone = doneSet.has(id);
        btn.classList.toggle("completed", isDone);
        btn.textContent = isDone ? "✓ Mastered" : "Mark Mastered";
        const navLink = document.querySelector(`.nav-link[href="#${id}"]`);
        if (navLink) navLink.classList.toggle("done", isDone);
      });
    }

    doneBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = btn.dataset.sec;
        if (doneSet.has(id)) doneSet.delete(id);
        else doneSet.add(id);
        localStorage.setItem("ch8-done", JSON.stringify([...doneSet]));
        updateProgress();
      });
    });
    updateProgress();

    // Active section highlight on scroll
    const sections = document.querySelectorAll(".chapter-section");
    const navLinks = document.querySelectorAll(".nav-link");
    const obs = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            navLinks.forEach((l) =>
              l.classList.toggle("active", l.getAttribute("href") === `#${entry.target.id}`)
            );
          }
        }
      },
      { rootMargin: "-20% 0px -65% 0px" }
    );
    sections.forEach((s) => obs.observe(s));
  }

  document.addEventListener("DOMContentLoaded", () => {
    initAppChrome();
    initPipelineExplorer();
    initVcsLab();
    initVolumeLab();
    initNormLab();
    initClippingLab();
    initCameraLab();
  });
})();
