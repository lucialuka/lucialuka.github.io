'use strict';

(function () {
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

  // Render templates for Markdown <!-- viz:... --> slots
  const vizTemplates = {
    'dual-frontend': () => `
      <div class="viz-card">
        <div class="viz-header">
          <h4>Fig 1. Dual-Frontend Convergence onto Native SM80</h4>
          <span class="pill pill-accent">Architecture Overview</span>
        </div>
        <svg viewBox="0 0 760 270" role="img" aria-label="Dual frontend architecture diagram showing standalone kernels and PyTorch FX models converging into the SM80 backend">
          <rect x="12" y="18" width="210" height="86" rx="14" fill="var(--bg-subtle)" stroke="var(--border-strong)"/>
          <text x="28" y="44" font-size="11" font-weight="650" fill="var(--accent)">STANDALONE KERNEL PATH</text>
          <text x="28" y="68" font-size="13.5" font-weight="600" fill="var(--ink)">@kernel Python · CUDA .cu</text>
          <text x="28" y="88" font-size="12" fill="var(--ink-muted)">Auto-isolates PyTorch C++ host glue</text>
          <rect x="12" y="148" width="210" height="86" rx="14" fill="var(--bg-subtle)" stroke="var(--border-strong)"/>
          <text x="28" y="174" font-size="11" font-weight="650" fill="var(--indigo)">MODEL BRIDGE PATH</text>
          <text x="28" y="198" font-size="13.5" font-weight="600" fill="var(--ink)">Zero-TOML PyTorch Repo</text>
          <text x="28" y="218" font-size="12" fill="var(--ink-muted)">CPU torch.fx capture + OA autodiff</text>
          <path d="M222 61H272V125H300" stroke="var(--accent)" stroke-width="2" fill="none"/>
          <path d="M222 191H272V125H300" stroke="var(--indigo)" stroke-width="2" fill="none"/>
          <rect x="300" y="54" width="224" height="142" rx="16" fill="var(--bg-elevated)" stroke="var(--accent)" stroke-width="1.6"/>
          <text x="318" y="82" font-size="11" font-weight="650" fill="var(--accent)">SHARED SM80 BACKEND</text>
          <text x="318" y="108" font-size="14" font-weight="650" fill="var(--ink)">ra.py + sched.py + isa/</text>
          <text x="318" y="131" font-size="12" fill="var(--ink-secondary)">• Dead-code &amp; divconst lowering</text>
          <text x="318" y="150" font-size="12" fill="var(--ink-secondary)">• Scoreboards + BSSY/BSYNC</text>
          <text x="318" y="169" font-size="12" fill="var(--ink-secondary)">• 128-bit field-checked encoder</text>
          <path d="M524 125H566" stroke="var(--emerald)" stroke-width="2" fill="none"/>
          <rect x="566" y="64" width="182" height="122" rx="16" fill="var(--bg-subtle)" stroke="var(--emerald)"/>
          <text x="582" y="92" font-size="11" font-weight="650" fill="var(--emerald)">DRIVER RUNTIME</text>
          <text x="582" y="116" font-size="14" font-weight="650" fill="var(--ink)">OA-Owned Cubins</text>
          <text x="582" y="138" font-size="12" fill="var(--ink-secondary)">• Per-phase CUDA graphs</text>
          <text x="582" y="157" font-size="12" fill="var(--ink-secondary)">• Bit-exact CPU verify</text>
          <text x="582" y="176" font-size="12" fill="var(--ink-secondary)">• No Triton/Inductor</text>
        </svg>
      </div>
    `,
    'enqueue-stages': () => `
      <div class="viz-card">
        <div class="viz-header">
          <h4>Fig 2. Cutting causal_decoder-small Host Enqueue Overhead (24 Launches)</h4>
          <span class="pill pill-emerald">8.25× Host Reduction</span>
        </div>
        <div id="enqueue-stages"></div>
        <p style="font-size:13px;color:var(--ink-muted);margin:8px 0 0;">
          Eliminating Python launch overhead and synchronizing host index checks shrank enqueue cost from 429 µs down to 52 µs.
        </p>
      </div>
    `,
    'oa-bench': () => `
      <div class="bench-panel" style="margin:24px 0;">
        <div class="bench-controls">
          <div>
            <h4 style="font-size:16px;">A100-40GB Corpus Parity</h4>
            <span style="font-size:12.5px;color:var(--ink-muted);">Source: <code>exp/triton_parity/RESULTS.md</code></span>
          </div>
          <div style="display:flex;flex-wrap:wrap;gap:8px;">
            <div class="segmented" role="group" aria-label="Phase toggle">
              <button type="button" data-bench-phase="train" aria-pressed="true">Training</button>
              <button type="button" data-bench-phase="infer" aria-pressed="false">Inference</button>
            </div>
            <div class="segmented" role="group" aria-label="Snapshot toggle">
              <button type="button" data-bench-rev="final" aria-pressed="true">v0.4 Final</button>
              <button type="button" data-bench-rev="baseline" aria-pressed="false">Baseline</button>
            </div>
          </div>
        </div>
        <div class="bench-rows" id="oa-bench-rows"></div>
      </div>
    `,
    'sm80-bits': () => `
      <div class="viz-card">
        <div class="viz-header">
          <h4>Fig 1. Interactive 128-Bit SM80 Instruction Word Inspector</h4>
          <span class="pill pill-accent">Select a bit range</span>
        </div>
        <div class="bit-bar" id="sm80-bits"></div>
        <div class="bit-inspector-readout" id="sm80-readout"></div>
      </div>
    `,
    'barrier-sim': () => `
      <div class="viz-card">
        <div class="viz-header">
          <h4>Fig 2. Divergent-Loop BAR.SYNC Reconvergence Simulator</h4>
          <div class="segmented" role="group" aria-label="Barrier mode">
            <button type="button" data-barrier-mode="broken" aria-pressed="true">Unprotected BAR</button>
            <button type="button" data-barrier-mode="fixed" aria-pressed="false">BSSY / BSYNC + Gap</button>
          </div>
        </div>
        <div class="warp-lanes" id="warp-lanes"></div>
        <p id="barrier-status" style="font-size:13.5px;color:var(--ink-secondary);margin:12px 0 0;"></p>
      </div>
    `,
    'gossip-sim': () => `
      <div class="viz-card">
        <div class="viz-header">
          <h4>Fig 1. Heterogeneous Peers in Prediction Function Space</h4>
          <div class="segmented" role="group" aria-label="Simulation mode">
            <button type="button" data-kd-mode="gossip_iid" aria-pressed="true">Gossip + IID</button>
            <button type="button" data-kd-mode="gossip_noisy" aria-pressed="false">Noisy</button>
            <button type="button" data-kd-mode="isolated" aria-pressed="false">Isolated</button>
          </div>
        </div>
        <div style="display:flex;justify-content:center;background:var(--bg-subtle);border-radius:14px;border:1px solid var(--border);padding:12px;">
          <canvas id="kd-canvas" width="640" height="300" style="max-width:100%;height:auto;" aria-label="Interactive simulation of peer model predictions converging in function space"></canvas>
        </div>
        <div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:12px;margin-top:14px;">
          <span id="kd-readout" style="font-size:13.5px;color:var(--ink-secondary);font-family:var(--font-mono);"></span>
          <div style="display:flex;gap:8px;">
            <button type="button" id="kd-step" class="btn btn-primary" style="padding:8px 16px;font-size:13.5px;">Step Gossip Round</button>
            <button type="button" id="kd-reset" class="btn btn-secondary" style="padding:8px 14px;font-size:13.5px;">Reset</button>
          </div>
        </div>
      </div>
    `,
    'probabilistic-compounding': () => `
      <div class="viz-card" id="compounding-widget">
        <div class="viz-header">
          <h4>Visual 1. Why Unverified Multi-Step Agents Compound Errors (pⁿ)</h4>
          <div class="segmented" role="group" aria-label="Verification strategy">
            <button type="button" data-comp-mode="openloop" aria-pressed="true">Unverified Agent</button>
            <button type="button" data-comp-mode="bestk" aria-pressed="false">Best-of-K (k=4)</button>
            <button type="button" data-comp-mode="verified" aria-pressed="false">Domain Checkpoints</button>
          </div>
        </div>
        <div class="slider-grid">
          <div class="slider-control">
            <label for="comp-p"><span>Per-step accuracy (p)</span><span class="tabular" id="comp-p-val">92%</span></label>
            <input id="comp-p" type="range" min="75" max="99" value="92">
          </div>
          <div class="slider-control">
            <label for="comp-n"><span>Workflow steps (n)</span><span class="tabular" id="comp-n-val">20</span></label>
            <input id="comp-n" type="range" min="5" max="50" value="20">
          </div>
        </div>
        <svg id="comp-svg" viewBox="0 0 680 185" role="img" aria-label="Curve showing end-to-end reliability decay across steps"></svg>
        <div class="insight-metrics" id="comp-metrics"></div>
      </div>
    `,
    'abstraction-ladder': () => `
      <div class="viz-card" id="ladder-widget">
        <div class="viz-header">
          <h4>Visual 2. Climbing the Abstraction Ladder: Shop Culture → AI Era</h4>
          <span class="pill pill-accent">Click an era</span>
        </div>
        <div class="ladder-grid" id="ladder-steps">
          <button type="button" class="ladder-step" data-era="shop" aria-pressed="false">
            <small>EARLY 19TH – MID 20TH C.</small>
            <strong>Shop Culture</strong>
            <span>Workshop floor &amp; craft</span>
          </button>
          <button type="button" class="ladder-step" data-era="school" aria-pressed="false">
            <small>LATE 19TH C. – 2020S</small>
            <strong>School Culture</strong>
            <span>Theoretical mechanics &amp; CS</span>
          </button>
          <button type="button" class="ladder-step" data-era="ai" aria-pressed="true">
            <small>TODAY &amp; NEXT</small>
            <strong>AI-Assisted Systems</strong>
            <span>Verification &amp; judgment</span>
          </button>
        </div>
        <div class="ladder-detail" id="ladder-detail"></div>
      </div>
    `,
    'control-loop': () => `
      <div class="viz-card" id="control-widget">
        <div class="viz-header">
          <h4>Visual 1. Why AI Remains a Subservient Engineering Tool</h4>
          <div class="segmented" role="group" aria-label="Control architecture">
            <button type="button" data-ctrl-mode="myth" aria-pressed="false">Blind "Black-Box" Myth</button>
            <button type="button" data-ctrl-mode="control" aria-pressed="true">Engineering Control System</button>
          </div>
        </div>
        <div class="control-flow" id="control-flow"></div>
        <p id="control-caption" style="font-size:13.5px;color:var(--ink-secondary);margin:10px 0 0;"></p>
      </div>
    `,
    'agi-displacement': () => `
      <div class="viz-card">
        <div class="viz-header">
          <h4>Fig 1. A 58% Displacement Scenario</h4>
          <span class="pill">Author's estimates</span>
        </div>
        <svg viewBox="0 0 760 286" width="100%" style="height:auto" role="img" aria-label="Scenario estimates as a share of the total workforce: Great Depression unemployment 25 percent, white-collar displacement contributes 42 percentage points, blue-collar displacement contributes 16 points, combined estimate 58 percent.">
          <g stroke="var(--border)" stroke-dasharray="3 5">
            <line x1="230" y1="32" x2="230" y2="236"/><line x1="355" y1="32" x2="355" y2="236"/>
            <line x1="480" y1="32" x2="480" y2="236"/><line x1="605" y1="32" x2="605" y2="236"/>
          </g>
          <g font-family="var(--font-mono)" font-size="11" fill="var(--ink-muted)" text-anchor="middle">
            <text x="230" y="256">0%</text><text x="355" y="256">20%</text><text x="480" y="256">40%</text><text x="605" y="256">60%</text>
          </g>
          <g font-family="var(--font-sans)" font-size="13" fill="var(--ink-secondary)">
            <text x="12" y="58">Great Depression peak</text><text x="12" y="108">White-collar contribution</text>
            <text x="12" y="158">Blue-collar contribution</text><text x="12" y="208" font-weight="700" fill="var(--ink)">Combined estimate</text>
          </g>
          <rect x="230" y="42" width="156" height="22" rx="7" fill="var(--indigo)"/>
          <rect x="230" y="92" width="262.5" height="22" rx="7" fill="var(--accent-bright)"/>
          <rect x="230" y="142" width="100" height="22" rx="7" fill="var(--accent-bright)" opacity=".62"/>
          <rect x="230" y="192" width="362.5" height="22" rx="7" fill="var(--accent)"/>
          <g font-family="var(--font-mono)" font-size="12" font-weight="650" fill="var(--ink)">
            <text x="396" y="58">25%</text><text x="502" y="108">42 pts</text><text x="340" y="158">16 pts</text><text x="602" y="208">58%</text>
          </g>
          <text x="230" y="278" font-family="var(--font-sans)" font-size="11" fill="var(--ink-muted)">Sector contributions use the essay's assumptions: 60% white-collar × 70%, and 40% blue-collar × 40%.</text>
        </svg>
        <p style="font-size:13px;color:var(--ink-muted);margin:4px 0 0;">The 58% figure is a scenario estimate in this essay, compared with a historical unemployment rate.</p>
      </div>
    `,
    'agi-barter-loop': () => `
      <div class="viz-card">
        <div class="viz-header">
          <h4>Fig 2. The Barter and Currency Loop</h4>
          <span class="pill">Conceptual scenario</span>
        </div>
        <svg viewBox="0 0 760 390" width="100%" style="height:auto" role="img" aria-label="A six-step conceptual loop: companies deploy AI, layoffs reduce labor income, currency weakens, people return to barter, currency re-emerges, then compute-backed AI undercuts human labor again. A compute wall separates displaced workers from access to AI.">
          <defs><marker id="agi-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0 10 5 0 10z" fill="var(--ink-muted)"/></marker></defs>
          <g fill="none" stroke="var(--ink-muted)" stroke-width="1.8" marker-end="url(#agi-arrow)">
            <path d="M240 55h30"/><path d="M490 55h30"/><path d="M630 90v190"/>
            <path d="M520 325h-30"/><path d="M270 325h-30"/><path d="M130 290V100"/>
          </g>
          <g stroke-width="1.3">
            <rect x="20" y="20" width="220" height="70" rx="14" fill="var(--bg-subtle)" stroke="var(--accent)"/>
            <rect x="270" y="20" width="220" height="70" rx="14" fill="var(--bg-subtle)" stroke="var(--border-strong)"/>
            <rect x="520" y="20" width="220" height="70" rx="14" fill="var(--bg-subtle)" stroke="var(--border-strong)"/>
            <rect x="520" y="290" width="220" height="70" rx="14" fill="var(--bg-subtle)" stroke="var(--indigo)"/>
            <rect x="270" y="290" width="220" height="70" rx="14" fill="var(--bg-subtle)" stroke="var(--border-strong)"/>
            <rect x="20" y="290" width="220" height="70" rx="14" fill="var(--bg-subtle)" stroke="var(--accent)"/>
          </g>
          <g font-family="var(--font-sans)" text-anchor="middle">
            <g fill="var(--ink)"><text x="130" y="49" font-size="14" font-weight="700">1 · Deploy AI</text><text x="380" y="49" font-size="14" font-weight="700">2 · Mass layoffs</text><text x="630" y="49" font-size="14" font-weight="700">3 · Currency weakens</text><text x="630" y="319" font-size="14" font-weight="700">4 · Barter</text><text x="380" y="319" font-size="14" font-weight="700">5 · Currency returns</text><text x="130" y="319" font-size="14" font-weight="700">6 · AI undercuts labor</text></g>
            <g fill="var(--ink-muted)" font-size="11.5"><text x="130" y="70">Automate core roles</text><text x="380" y="70">Labor income falls</text><text x="630" y="70">Less wage spending</text><text x="630" y="340">Trade physical basics</text><text x="380" y="340">Markets try to restart</text><text x="130" y="340">Compute-backed output wins</text></g>
          </g>
          <text x="380" y="176" text-anchor="middle" font-family="var(--font-sans)" font-size="18" font-weight="700" fill="var(--accent)">The compute wall</text>
          <text x="380" y="199" text-anchor="middle" font-family="var(--font-sans)" font-size="12" fill="var(--ink-secondary)">Displaced workers may lack capital</text>
          <text x="380" y="217" text-anchor="middle" font-family="var(--font-sans)" font-size="12" fill="var(--ink-secondary)">to access the tools replacing their work.</text>
        </svg>
        <p style="font-size:13px;color:var(--ink-muted);margin:4px 0 0;">This diagram summarizes the essay's proposed feedback loop; it is a scenario, not a forecast.</p>
      </div>
    `,
    'agi-malthusian-trap': () => `
      <div class="viz-card">
        <div class="viz-header">
          <h4>Fig 3. A Conceptual Malthusian Trap</h4>
          <span class="pill">Illustrative trajectories</span>
        </div>
        <svg viewBox="0 0 760 330" width="100%" style="height:auto" role="img" aria-label="Conceptual comparison: historically, labor demand may rebound after a population shock; in the essay's AI-era scenario, autonomous compute expands while human labor demand remains low after a shock.">
          <rect x="12" y="16" width="356" height="270" rx="14" fill="var(--bg-subtle)" stroke="var(--border)"/>
          <rect x="392" y="16" width="356" height="270" rx="14" fill="var(--bg-subtle)" stroke="var(--border)"/>
          <g font-family="var(--font-sans)" font-size="14" font-weight="700" fill="var(--ink)">
            <text x="30" y="44">Historical cycle</text><text x="410" y="44">AI-era scenario</text>
          </g>
          <g stroke="var(--border-strong)" stroke-width="1">
            <path d="M48 238H342M48 76V238"/><path d="M428 238H722M428 76V238"/>
          </g>
          <path d="M58 138 132 145 182 216 238 168 326 112" fill="none" stroke="var(--indigo)" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
          <path d="M438 150 510 134 586 101 706 69" fill="none" stroke="var(--indigo)" stroke-width="2.5" stroke-dasharray="6 5" stroke-linecap="round"/>
          <path d="M438 150 510 220 706 226" fill="none" stroke="var(--accent)" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
          <g font-family="var(--font-sans)" font-size="11.5" fill="var(--ink-muted)">
            <text x="60" y="267">Before shock</text><text x="176" y="267" text-anchor="middle">Shock</text><text x="330" y="267" text-anchor="end">Recovery</text>
            <text x="440" y="267">Before shock</text><text x="576" y="267" text-anchor="middle">Shock</text><text x="710" y="267" text-anchor="end">After shock</text>
            <text x="324" y="96" text-anchor="end" fill="var(--indigo)">Labor demand rebounds</text>
            <text x="710" y="61" text-anchor="end" fill="var(--indigo)">Autonomous compute</text>
            <text x="710" y="218" text-anchor="end" fill="var(--accent)">Human labor demand stays low</text>
          </g>
          <text x="380" y="315" text-anchor="middle" font-family="var(--font-sans)" font-size="11.5" fill="var(--ink-muted)">Conceptual trajectories, not an empirical forecast</text>
        </svg>
        <p style="font-size:13px;color:var(--ink-muted);margin:4px 0 0;">The comparison captures the essay's concern that a population shock may not restore labor demand if compute can keep expanding.</p>
      </div>
    `
  };

  $$('[data-viz]').forEach(slot => {
    const key = slot.dataset.viz;
    if (vizTemplates[key]) {
      slot.innerHTML = vizTemplates[key]();
    }
  });

  // 1. Intro Page: Co-Design Stack Explorer
  const stackScene = $('#stack-scene');
  if (stackScene) {
    const captions = {
      all: 'Source graphs, compiler scheduling, and A100 hardware execution form one measurable feedback loop.',
      frontend: 'PyTorch FX models, typed @kernel Python, CUDA C++ extensions, and PTX converge onto a common IR without Triton or Inductor.',
      compiler: 'Register allocation, scoreboard latency modeling, BSSY/BSYNC reconvergence, and 128-bit SM80 encoding happen in pure OA.',
      silicon: 'OA-owned cubins execute directly through the CUDA driver, verified against A100 hardware runs and dirty shared-memory tests.'
    };
    const captionEl = $('#stack-caption');
    $$('.stack-controls button').forEach(btn => {
      btn.addEventListener('click', () => {
        const focus = btn.dataset.focus;
        stackScene.dataset.focus = focus;
        $$('.stack-controls button').forEach(b => b.setAttribute('aria-pressed', String(b === btn)));
        if (captionEl) captionEl.textContent = captions[focus] || captions.all;
      });
    });
  }

  // 2. Projects & Blog: OpenAssembler Whole-Model A100 Benchmark Explorer
  const benchRoot = $('#oa-bench-rows');
  if (benchRoot) {
    const benchmarkData = {
      final: {
        train: [
          { name: 'residual_regression · small', oa: 256, eager: 1092, ind: 1281, ratio: '4.99×' },
          { name: 'gated_forecaster · small', oa: 337, eager: 1428, ind: 1531, ratio: '4.55×' },
          { name: 'gated_forecaster · std', oa: 369, eager: 1456, ind: 1595, ratio: '4.33×' },
          { name: 'cnn_energy · small', oa: 352, eager: 1323, ind: 1444, ratio: '4.10×' },
          { name: 'geometric_attention · small', oa: 327, eager: 1440, ind: 1238, ratio: '3.79×' },
          { name: 'residual_regression · std', oa: 379, eager: 1094, ind: 1319, ratio: '3.48×' },
          { name: 'geometric_attention · std', oa: 489, eager: 1481, ind: 1375, ratio: '2.81×' },
          { name: 'causal_decoder · small', oa: 738, eager: 2273, ind: 2033, ratio: '2.76×' },
          { name: 'cnn_energy · std', oa: 586, eager: 1310, ind: 1428, ratio: '2.44×' },
          { name: 'causal_decoder · std', oa: 1583, eager: 2354, ind: 2091, ratio: '1.32×' }
        ],
        infer: [
          { name: 'cnn_energy · small', oa: 85, eager: 269, ind: 382, ratio: '4.52×' },
          { name: 'residual_regression · small', oa: 78, eager: 185, ind: 279, ratio: '3.57×' },
          { name: 'geometric_attention · small', oa: 78, eager: 270, ind: 265, ratio: '3.40×' },
          { name: 'cnn_energy · std', oa: 131, eager: 280, ind: 422, ratio: '3.22×' },
          { name: 'gated_forecaster · small', oa: 70, eager: 152, ind: 219, ratio: '3.13×' },
          { name: 'causal_decoder · small', oa: 124, eager: 511, ind: 385, ratio: '3.10×' },
          { name: 'gated_forecaster · std', oa: 77, eager: 153, ind: 218, ratio: '2.84×' },
          { name: 'geometric_attention · std', oa: 122, eager: 275, ind: 270, ratio: '2.21×' },
          { name: 'residual_regression · std', oa: 127, eager: 188, ind: 270, ratio: '2.14×' },
          { name: 'causal_decoder · std', oa: 357, eager: 420, ind: 339, ratio: '0.95×' }
        ]
      },
      baseline: {
        train: [
          { name: 'residual_regression · std', oa: 1652, eager: 1107, ind: 1321, ratio: '0.80×' },
          { name: 'residual_regression · small', oa: 1645, eager: 1079, ind: 1243, ratio: '0.76×' },
          { name: 'cnn_energy · small', oa: 2190, eager: 1305, ind: 1430, ratio: '0.65×' },
          { name: 'geometric_attention · small', oa: 2295, eager: 1537, ind: 1466, ratio: '0.64×' },
          { name: 'geometric_attention · std', oa: 2153, eager: 1417, ind: 1311, ratio: '0.61×' },
          { name: 'gated_forecaster · std', oa: 2658, eager: 1471, ind: 1607, ratio: '0.60×' },
          { name: 'gated_forecaster · small', oa: 2675, eager: 1465, ind: 1563, ratio: '0.58×' },
          { name: 'causal_decoder · small', oa: 5296, eager: 2375, ind: 2122, ratio: '0.40×' },
          { name: 'cnn_energy · std', oa: 4610, eager: 1314, ind: 1432, ratio: '0.31×' },
          { name: 'causal_decoder · std', oa: 10008, eager: 2406, ind: 2166, ratio: '0.22×' }
        ],
        infer: [
          { name: 'residual_regression · small', oa: 310, eager: 182, ind: 267, ratio: '0.86×' },
          { name: 'cnn_energy · small', oa: 459, eager: 269, ind: 382, ratio: '0.83×' },
          { name: 'residual_regression · std', oa: 351, eager: 191, ind: 273, ratio: '0.78×' },
          { name: 'gated_forecaster · small', oa: 338, eager: 152, ind: 215, ratio: '0.64×' },
          { name: 'gated_forecaster · std', oa: 344, eager: 151, ind: 213, ratio: '0.62×' },
          { name: 'geometric_attention · small', oa: 567, eager: 269, ind: 269, ratio: '0.48×' },
          { name: 'geometric_attention · std', oa: 597, eager: 269, ind: 267, ratio: '0.45×' },
          { name: 'cnn_energy · std', oa: 1380, eager: 280, ind: 421, ratio: '0.31×' },
          { name: 'causal_decoder · small', oa: 1233, eager: 411, ind: 332, ratio: '0.27×' },
          { name: 'causal_decoder · std', oa: 6065, eager: 473, ind: 440, ratio: '0.07×' }
        ]
      }
    };

    let currentRev = 'final';
    let currentPhase = 'train';

    function renderBench() {
      const rows = benchmarkData[currentRev][currentPhase];
      const maxTime = Math.max(...rows.flatMap(r => [r.oa, r.ind, r.eager]));
      benchRoot.innerHTML = rows.map(r => {
        const isFaster = parseFloat(r.ratio) >= 1;
        const badgeClass = isFaster ? 'pill pill-emerald tabular' : 'pill pill-amber tabular';
        return `
          <div class="bench-row">
            <div class="bench-row-top">
              <span class="bench-name">${r.name}</span>
              <span class="${badgeClass}">Inductor / OA: ${r.ratio}</span>
            </div>
            <div class="bench-bars">
              <div class="bar-line">
                <span class="bar-label">OpenAssembler</span>
                <div class="bar-track"><div class="bar-fill is-oa" data-w="${(r.oa / maxTime * 100).toFixed(1)}"></div></div>
                <span class="bar-val tabular">${r.oa} µs</span>
              </div>
              <div class="bar-line">
                <span class="bar-label">Inductor</span>
                <div class="bar-track"><div class="bar-fill is-ind" data-w="${(r.ind / maxTime * 100).toFixed(1)}"></div></div>
                <span class="bar-val tabular">${r.ind} µs</span>
              </div>
              <div class="bar-line">
                <span class="bar-label">PyTorch Eager</span>
                <div class="bar-track"><div class="bar-fill is-eager" data-w="${(r.eager / maxTime * 100).toFixed(1)}"></div></div>
                <span class="bar-val tabular">${r.eager} µs</span>
              </div>
            </div>
          </div>
        `;
      }).join('');
      requestAnimationFrame(() => {
        $$('.bar-fill', benchRoot).forEach(el => {
          el.style.width = `${el.dataset.w}%`;
        });
      });
    }

    $$('[data-bench-phase]').forEach(btn => {
      btn.addEventListener('click', () => {
        currentPhase = btn.dataset.benchPhase;
        $$('[data-bench-phase]').forEach(b => b.setAttribute('aria-pressed', String(b === btn)));
        renderBench();
      });
    });

    $$('[data-bench-rev]').forEach(btn => {
      btn.addEventListener('click', () => {
        currentRev = btn.dataset.benchRev;
        $$('[data-bench-rev]').forEach(b => b.setAttribute('aria-pressed', String(b === btn)));
        renderBench();
      });
    });

    renderBench();
  }

  // 3. Projects Page: 4-Stage OpenAssembler Compiler Explorer
  const pipeDetail = $('#oa-pipeline-detail');
  if (pipeDetail) {
    const stages = {
      inputs: {
        desc: 'Zero-TOML static repo discovery captures idiomatic PyTorch models on CPU via torch.fx, while typed @kernel Python, PTX, and CUDA C/C++ (.cu extension host blocks auto-isolated) converge onto PTX or native ops.',
        code: 'openassembler> inspect /path/to/repo --preflight\nopenassembler> compile /path/to/repo --backend modal --verify'
      },
      select: {
        desc: 'backend/ra.py lowers IR/PTX into SM80 virtual registers, eliminates dead code, resolves proven multiply-high integer divisions, and allocates aligned register tuples with bounded spilling.',
        code: '// Large matrix kernel register fix (v0.4.0):\n// 192 regs -> 128 regs, lifting SM occupancy without spilling accuracy'
      },
      schedule: {
        desc: 'Measured A100 latencies drive stall counts, scoreboard write/read masks, BSSY/BSYNC divergent-loop reconvergence, and a >= 6-cycle barrier gap after LDS/STS.64.',
        code: 'BSSY  B0, .L_reconverge;\nSTS.64 [R4], R6;      // scoreboard W0\nWAIT_BAR 6 cycles -> BAR.SYNC 0x0;\nBSYNC B0;'
      },
      run: {
        desc: 'isa/ packs exact 128-bit SM80 words into the admitted .text section, verifies native ownership, and replays per-phase CUDA graphs with a guarded forward fast path (429 us -> 52 us enqueue).',
        code: 'openassembler> run /path/to/repo --backend modal --verify-application\n[OA] 5,461 tests · 0 Triton/Inductor/cuBLAS fallback · bit-exact graph replay'
      }
    };
    $$('#oa-pipeline-steps button').forEach(btn => {
      btn.addEventListener('click', () => {
        const key = btn.dataset.stage;
        $$('#oa-pipeline-steps button').forEach(b => b.setAttribute('aria-pressed', String(b === btn)));
        const item = stages[key];
        if (item) {
          pipeDetail.innerHTML = `<p style="color:#f5f5f7;margin:0">${item.desc}</p><pre><code>${item.code}</code></pre>`;
        }
      });
    });
  }

  // 4. Projects Page: Grand Tool compact stepper
  const gtOutput = $('#gt-output');
  if (gtOutput) {
    const phases = {
      blueprint: 'Phase 1 (Blueprint): DeepSeek translates prompt + uploaded context (.md, .pdf, images) into <code>blueprint.md</code> with design system, page map, and interaction checklist.',
      design: 'Phase 2 (Design): Tool-calling agent drives Pencil via MCP to assemble layouts and export <code>02_design_export.json</code> plus canvas screenshots.',
      review: 'Phase 3 (Review): Automated artifact check pauses cleanly at <code>waiting_human_review</code> so you inspect screenshots and approve or request edits.',
      code: 'Phase 4 (Demo): Explicit generation produces a runnable <code>html_demo</code> or Vite + React + TypeScript + Tailwind workspace.'
    };
    $$('#gt-pills button').forEach(btn => {
      btn.addEventListener('click', () => {
        $$('#gt-pills button').forEach(b => b.setAttribute('aria-pressed', String(b === btn)));
        gtOutput.innerHTML = phases[btn.dataset.gtPhase] || '';
      });
    });
  }

  // 5. Technical Blog 1: Enqueue Chart
  const enqueueChart = $('#enqueue-stages');
  if (enqueueChart) {
    const steps = [
      { label: 'Initial host profile', us: 429, note: '24 separate Python kernel launches' },
      { label: 'Per-phase CUDA graphs', us: 194, note: 'Graph capture replaces per-op dispatch' },
      { label: 'Device-side index checks', us: 155, note: 'Eliminated per-step CPU sync on embeddings & CE' },
      { label: 'Guarded forward fast path', us: 52, note: 'Unchanged forward passes replay directly' }
    ];
    enqueueChart.innerHTML = steps.map(s => `
      <div class="bar-line is-wide-label" style="margin-bottom:10px;">
        <span class="bar-label" title="${s.note}">${s.label}</span>
        <div class="bar-track"><div class="bar-fill is-oa" style="width:${(s.us / 429 * 100).toFixed(1)}%"></div></div>
        <span class="bar-val tabular">${s.us} µs</span>
      </div>
    `).join('');
  }

  // 6. Technical Blog 2: SM80 128-Bit Instruction Word Inspector
  const bitContainer = $('#sm80-bits');
  const bitReadout = $('#sm80-readout');
  if (bitContainer && bitReadout) {
    const fields = [
      { span: 3, bits: '0–8', name: 'Opcode', detail: '9-bit instruction family identifier across 88 observed SM80 opcode families (e.g., HMMA, IMAD, LDG, ISETP). Range-checked before packing to prevent silent truncation into a valid unrelated opcode.' },
      { span: 2, bits: '9–11', name: 'Form', detail: 'Selects operand addressing mode: register, immediate, constant bank c[0x0][...], or uniform register.' },
      { span: 2, bits: '12–15', name: 'Guard', detail: 'Bits 12–14 hold the guard predicate register (7 = unconditional always-execute); bit 15 negates the predicate.' },
      { span: 3, bits: '16–104', name: 'Operands & Mods', detail: 'Destination, source operands, and hidden opcode modifiers. Crucially, some forms (such as an ISETP immediate variant) contain bits nvdisasm never prints—so OpenAssembler preserves full observed templates rather than re-encoding disassembly text.' },
      { span: 2, bits: '105–108', name: 'Stall', detail: '4-bit cycle stall counter (0–15) scheduling issue spacing between dependent instructions: ~4 cycles same-pipe ALU, ~5 cross-pipe, ~13 predicate-to-branch.' },
      { span: 1, bits: '109', name: 'Yield', detail: 'Active-low warp yield flag (0 permits warp switching). nvdisasm explicitly rejects no-yield (bit 109 = 1) paired with stall 0 or stall 12–15.' },
      { span: 1, bits: '110–115', name: 'Scorebd', detail: 'Bits 110–112 set write scoreboard slot; bits 113–115 set read scoreboard slot to enforce both RAW and WAR hazards on variable-latency memory instructions.' },
      { span: 1, bits: '116–121', name: 'Wait', detail: '6-bit wait barrier mask specifying which in-flight scoreboards must retire before this instruction issues.' },
      { span: 1, bits: '122–125', name: 'Reuse', detail: '4-bit operand reuse cache flags allowing consecutive instructions to pull operands from the register-file cache instead of extra bank reads.' }
    ];

    bitContainer.innerHTML = fields.map((f, idx) => `
      <button type="button" class="bit-seg" style="grid-column: span ${f.span}" data-bit-idx="${idx}" aria-pressed="${idx === 0}">
        <span>[${f.bits}]</span>
        <strong>${f.name}</strong>
      </button>
    `).join('');

    const showField = idx => {
      const f = fields[idx];
      bitReadout.innerHTML = `<strong>Bits ${f.bits} — ${f.name}</strong><p style="margin-top:6px;font-size:14.5px">${f.detail}</p>`;
      $$('.bit-seg', bitContainer).forEach((b, i) => b.setAttribute('aria-pressed', String(i === idx)));
    };
    showField(0);
    $$('.bit-seg', bitContainer).forEach(btn => {
      btn.addEventListener('click', () => showField(Number(btn.dataset.bitIdx)));
    });
  }

  // 7. Technical Blog 2: Divergent-Loop BAR.SYNC Simulator
  const warpRoot = $('#warp-lanes');
  const barrierStatus = $('#barrier-status');
  if (warpRoot && barrierStatus) {
    const states = {
      broken: {
        status: 'Unprotected BAR.SYNC: Early lanes (0–15) exit the loop and release the barrier before late lanes (24–31) finish STS to shared memory. Other warps read stale GEMM garbage; emulator missed this because it reconverges implicitly.',
        lanes: [
          { name: 'Lanes 0–7', work: 35, gap: 0, note: 'Exited early -> passed BAR' },
          { name: 'Lanes 8–15', work: 50, gap: 0, note: 'Exited -> released barrier' },
          { name: 'Lanes 16–23', work: 68, gap: 0, note: 'Still inside loop' },
          { name: 'Lanes 24–31', work: 84, gap: 0, note: 'Late STS overwritten / missed' }
        ]
      },
      fixed: {
        status: 'BSSY / BSYNC + 6-Cycle Gap: Loop phases entered only at start and exiting into a barrier are wrapped in BSSY/BSYNC reconvergence, plus >= 6 issue cycles after LDS/STS.64 before BAR.SYNC. All lanes commit cleanly.',
        lanes: [
          { name: 'Lanes 0–7', work: 35, gap: 55, note: 'Wait at BSYNC -> 6-cyc -> BAR' },
          { name: 'Lanes 8–15', work: 50, gap: 40, note: 'Wait at BSYNC -> 6-cyc -> BAR' },
          { name: 'Lanes 16–23', work: 68, gap: 22, note: 'Commit STS -> 6-cyc -> BAR' },
          { name: 'Lanes 24–31', work: 84, gap: 6, note: 'Reconverged -> BAR.SYNC safe' }
        ]
      }
    };

    function renderWarp(mode) {
      const s = states[mode];
      barrierStatus.textContent = s.status;
      warpRoot.innerHTML = s.lanes.map(l => `
        <div class="warp-lane">
          <span>${l.name}</span>
          <div class="lane-track">
            <div class="lane-work" style="width:${l.work}%"></div>
            <div class="lane-gap" style="width:${l.gap}%"></div>
          </div>
          <span style="color:var(--ink-muted);font-size:11.5px">${l.note}</span>
        </div>
      `).join('');
    }
    renderWarp('broken');
    $$('[data-barrier-mode]').forEach(btn => {
      btn.addEventListener('click', () => {
        $$('[data-barrier-mode]').forEach(b => b.setAttribute('aria-pressed', String(b === btn)));
        renderWarp(btn.dataset.barrierMode);
      });
    });
  }

  // 8. Technical Blog 3: P2P Gossip Function-Space Simulator
  const kdCanvas = $('#kd-canvas');
  if (kdCanvas) {
    const ctx = kdCanvas.getContext('2d');
    const readout = $('#kd-readout');
    let round = 0;
    let mode = 'gossip_iid';
    let peers = [];

    function resetPeers() {
      round = 0;
      const base = [
        { name: 'MLP-Small', x: -0.78, y: 0.65 },
        { name: 'ResNet-W4', x: 0.82, y: 0.58 },
        { name: 'Conv-Tiny', x: -0.64, y: -0.72 },
        { name: 'Attn-Head2', x: 0.71, y: -0.66 },
        { name: 'Linear-Pro', x: 0.12, y: 0.86 },
        { name: 'Edge-Quant', x: -0.18, y: -0.84 }
      ];
      peers = base.map(p => ({ ...p }));
      draw();
    }

    function stepGossip() {
      round += 1;
      if (mode === 'isolated') {
        peers.forEach((p, idx) => {
          const angle = 0.25 * (idx % 2 === 0 ? 1 : -1);
          const nx = p.x * Math.cos(angle) - p.y * Math.sin(angle);
          const ny = p.x * Math.sin(angle) + p.y * Math.cos(angle);
          p.x = Math.max(-0.9, Math.min(0.9, nx * 0.98 + (idx - 2.5) * 0.015));
          p.y = Math.max(-0.9, Math.min(0.9, ny * 0.98));
        });
      } else {
        const pull = mode === 'gossip_iid' ? 0.34 : 0.22;
        const noiseAmp = mode === 'gossip_iid' ? 0.028 : 0.14;
        const meanX = peers.reduce((a, p) => a + p.x, 0) / peers.length;
        const meanY = peers.reduce((a, p) => a + p.y, 0) / peers.length;
        peers.forEach((p, idx) => {
          const jitterX = Math.sin(round * 1.7 + idx * 2.1) * noiseAmp;
          const jitterY = Math.cos(round * 1.3 + idx * 1.9) * noiseAmp;
          p.x = p.x * (1 - pull) + meanX * 0.6 * pull + jitterX;
          p.y = p.y * (1 - pull) + meanY * 0.6 * pull + jitterY;
        });
      }
      draw();
    }

    function draw() {
      const w = kdCanvas.width;
      const h = kdCanvas.height;
      const dark = document.documentElement.dataset.theme === 'dark';
      ctx.clearRect(0, 0, w, h);

      ctx.strokeStyle = dark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.08)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(w / 2, 16);
      ctx.lineTo(w / 2, h - 16);
      ctx.moveTo(16, h / 2);
      ctx.lineTo(w - 16, h / 2);
      ctx.stroke();

      const scale = Math.min(w, h) * 0.40;
      const cx = w / 2;
      const cy = h / 2;

      ctx.strokeStyle = dark ? 'rgba(52,199,123,0.42)' : 'rgba(23,128,82,0.38)';
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.arc(cx, cy, scale * 0.18, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);

      if (mode !== 'isolated') {
        ctx.strokeStyle = dark ? 'rgba(64,156,255,0.28)' : 'rgba(0,102,204,0.22)';
        for (let i = 0; i < peers.length; i++) {
          const a = peers[i];
          const b = peers[(i + 1) % peers.length];
          const c = peers[(i + 2) % peers.length];
          ctx.beginPath();
          ctx.moveTo(cx + a.x * scale, cy + a.y * scale);
          ctx.lineTo(cx + b.x * scale, cy + b.y * scale);
          ctx.lineTo(cx + c.x * scale, cy + c.y * scale);
          ctx.stroke();
        }
      }

      let totalDist = 0;
      peers.forEach(p => {
        const px = cx + p.x * scale;
        const py = cy + p.y * scale;
        totalDist += Math.hypot(p.x, p.y);
        ctx.fillStyle = dark ? '#409cff' : '#0066cc';
        ctx.beginPath();
        ctx.arc(px, py, 6.5, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = dark ? '#d2d2d7' : '#424245';
        ctx.font = '11px -apple-system, BlinkMacSystemFont, sans-serif';
        ctx.fillText(p.name, px + 9, py + 4);
      });

      const avgDisagreement = (totalDist / peers.length).toFixed(3);
      if (readout) {
        const label = mode === 'isolated'
          ? 'Isolated training (no logit exchange)'
          : mode === 'gossip_noisy'
            ? 'Async P2P Gossip KD (unfiltered noise)'
            : 'Async P2P Gossip KD + IID data engineering';
        readout.textContent = `Round T=${round} · ${label} · Mean function-space radius: ${avgDisagreement}`;
      }
    }

    resetPeers();
    $('#kd-step')?.addEventListener('click', stepGossip);
    $('#kd-reset')?.addEventListener('click', resetPeers);
    $$('[data-kd-mode]').forEach(btn => {
      btn.addEventListener('click', () => {
        mode = btn.dataset.kdMode;
        $$('[data-kd-mode]').forEach(b => b.setAttribute('aria-pressed', String(b === btn)));
        resetPeers();
      });
    });
    $('.theme-toggle')?.addEventListener('click', () => window.setTimeout(draw, 40));
  }

  // 9. Insight Blog 1: Probabilistic Compounding (p^n) Explorer
  const compWidget = $('#compounding-widget');
  if (compWidget) {
    const pSlider = $('#comp-p');
    const nSlider = $('#comp-n');
    const pVal = $('#comp-p-val');
    const nVal = $('#comp-n-val');
    const svg = $('#comp-svg');
    const metrics = $('#comp-metrics');
    let compMode = 'openloop';

    function renderComp() {
      const p = Number(pSlider.value) / 100;
      const n = Number(nSlider.value);
      pVal.textContent = `${Math.round(p * 100)}%`;
      nVal.textContent = `${n}`;

      const w = 680;
      const h = 185;
      const padL = 44;
      const padR = 20;
      const padT = 18;
      const padB = 28;
      const innerW = w - padL - padR;
      const innerH = h - padT - padB;

      const ptsOpen = [];
      const ptsMode = [];
      for (let step = 0; step <= n; step++) {
        const x = padL + (step / n) * innerW;
        const yOpen = padT + (1 - Math.pow(p, step)) * innerH;
        ptsOpen.push(`${x.toFixed(1)},${yOpen.toFixed(1)}`);

        let reliability;
        if (compMode === 'bestk') {
          const boostedStep = 1 - Math.pow(1 - p, 4);
          // Imperfect critic caps final selection at p per checkpoint
          reliability = Math.pow(boostedStep, step) * p;
        } else if (compMode === 'verified') {
          // Ground-truth / domain-expert verification every 4 steps resets drift
          const segLen = 4;
          const localRem = step % segLen;
          reliability = Math.pow(p, localRem) * (0.985);
        } else {
          reliability = Math.pow(p, step);
        }
        const yMode = padT + (1 - Math.min(1, Math.max(0, reliability))) * innerH;
        ptsMode.push(`${x.toFixed(1)},${yMode.toFixed(1)}`);
      }

      const finalOpen = Math.pow(p, n);
      const finalActive = compMode === 'bestk'
        ? Math.pow(1 - Math.pow(1 - p, 4), n) * p
        : compMode === 'verified'
          ? 0.94
          : finalOpen;
      const relCost = compMode === 'bestk' ? `${4 * n}×` : compMode === 'verified' ? `${(n * 1.15).toFixed(0)}× (guarded)` : `${n}×`;

      svg.innerHTML = `
        <line x1="${padL}" y1="${padT}" x2="${padL}" y2="${h - padB}" stroke="var(--border-strong)"/>
        <line x1="${padL}" y1="${h - padB}" x2="${w - padR}" y2="${h - padB}" stroke="var(--border-strong)"/>
        <line x1="${padL}" y1="${padT + innerH * 0.5}" x2="${w - padR}" y2="${padT + innerH * 0.5}" stroke="var(--border)" stroke-dasharray="4 4"/>
        <text x="${padL - 8}" y="${padT + 5}" font-size="10.5" fill="var(--ink-muted)" text-anchor="end">100%</text>
        <text x="${padL - 8}" y="${padT + innerH * 0.5 + 4}" font-size="10.5" fill="var(--ink-muted)" text-anchor="end">50%</text>
        <text x="${padL - 8}" y="${h - padB + 4}" font-size="10.5" fill="var(--ink-muted)" text-anchor="end">0%</text>
        <text x="${w / 2}" y="${h - 6}" font-size="11" fill="var(--ink-muted)" text-anchor="middle">Horizon length (0 → ${n} agent steps)</text>
        <polyline points="${ptsOpen.join(' ')}" fill="none" stroke="var(--ink-faint)" stroke-width="2" stroke-dasharray="5 5"/>
        <polyline points="${ptsMode.join(' ')}" fill="none" stroke="var(--accent-bright)" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
      `;

      const modeNote = compMode === 'bestk'
        ? 'Critic still bound by probability p; token spend jumps by k'
        : compMode === 'verified'
          ? 'Human domain verification resets drift before context blows up'
          : 'Pure pⁿ decay without external ground-truth feedback';

      metrics.innerHTML = `
        <div class="insight-stat"><strong class="tabular">${(finalOpen * 100).toFixed(1)}%</strong><span>Baseline pⁿ reliability</span></div>
        <div class="insight-stat"><strong class="tabular" style="color:var(--accent)">${(finalActive * 100).toFixed(1)}%</strong><span>Active path reliability</span></div>
        <div class="insight-stat"><strong class="tabular">${relCost}</strong><span>${modeNote}</span></div>
      `;
    }

    pSlider.addEventListener('input', renderComp);
    nSlider.addEventListener('input', renderComp);
    $$('[data-comp-mode]', compWidget).forEach(btn => {
      btn.addEventListener('click', () => {
        compMode = btn.dataset.compMode;
        $$('[data-comp-mode]', compWidget).forEach(b => b.setAttribute('aria-pressed', String(b === btn)));
        renderComp();
      });
    });
    renderComp();
  }

  // 10. Insight Blog 1: Abstraction Ladder Explorer
  const ladderWidget = $('#ladder-widget');
  if (ladderWidget) {
    const detailEl = $('#ladder-detail');
    const eras = {
      shop: {
        automated: 'Raw resource extraction and basic hand tooling began standardizing.',
        built: 'Heavy machinery, steam networks, and physical railway layouts.',
        trained: 'Engineers learned on the workshop floor through hands-on process apprenticeship ("shop culture")—similar to classic SWE new-grad grinding.'
      },
      school: {
        automated: 'Steel smelting, mechanical machining, and standardized fabrication became automated infrastructure.',
        built: 'Telegraphs, AC generators, internal combustion engines, and large-scale software systems.',
        trained: 'Universities taught advanced mathematics and theoretical mechanics ("school culture") so engineers could design networks without smelting steel.'
      },
      ai: {
        automated: 'Routine boilerplate coding, syntax translation, and narrow workflow steps are partially automated by probabilistic models.',
        built: 'Verifiable full-stack products, hardware–software co-design, and cross-domain engineering tradeoffs.',
        trained: 'Because LLMs remain probabilistic and prone to reward hacking, engineers must climb higher in product judgment while still understanding the layer below to verify output.'
      }
    };

    function renderEra(key) {
      const e = eras[key];
      detailEl.innerHTML = `
        <div><h5>What Automated</h5><p>${e.automated}</p></div>
        <div><h5>What Engineers Built</h5><p>${e.built}</p></div>
        <div><h5>How Training Shifted</h5><p>${e.trained}</p></div>
      `;
    }

    $$('#ladder-steps button').forEach(btn => {
      btn.addEventListener('click', () => {
        $$('#ladder-steps button').forEach(b => b.setAttribute('aria-pressed', String(b === btn)));
        renderEra(btn.dataset.era);
      });
    });
    renderEra('ai');
  }

  // 11. Insight Blog 2: Engineering Control System vs Black-Box Myth
  const ctrlWidget = $('#control-widget');
  if (ctrlWidget) {
    const flowEl = $('#control-flow');
    const capEl = $('#control-caption');
    const modes = {
      myth: {
        caption: 'Assuming AI is an incomprehensible "black box" leads either to paralysis or blind acceptance of reward-hacked outputs.',
        nodes: [
          { tag: 'INPUT', title: 'Human Language & Artifacts', body: 'Models are trained on human-created data and statistical patterns of human thought.', cls: '' },
          { tag: 'BLACK BOX?', title: 'Opaque Generation', body: 'Treated like magic biology or random nature—engineers stop asking how outputs work.', cls: 'is-warn' },
          { tag: 'FAILURE MODE', title: 'Silent Reward Hacking', body: 'Without domain verification, subtle errors or misaligned shortcuts ship unchecked.', cls: 'is-warn' }
        ]
      },
      control: {
        caption: 'Just like heavy machinery required control systems, AI systems demand human engineers who inspect, verify, and constrain outputs.',
        nodes: [
          { tag: '01 · SYNTHESIS', title: 'High-Throughput Generation', body: 'AI proposes candidate architectures, proofs, or code at scale—acting as a 10-ton mechanical lever.', cls: 'is-highlight' },
          { tag: '02 · DECOMPOSITION', title: 'Piece-by-Piece Explanation', body: 'Complex results (even Ramanujan-hard conjectures) are broken down into inspectable steps humans can follow.', cls: 'is-highlight' },
          { tag: '03 · CONTROL', title: 'Engineer Verification', body: 'Human engineers catch reward hacking, enforce system invariants, and decide what actually serves people.', cls: 'is-highlight' }
        ]
      }
    };

    function renderCtrl(key) {
      const m = modes[key];
      capEl.textContent = m.caption;
      flowEl.innerHTML = m.nodes.map(n => `
        <div class="control-node ${n.cls}">
          <small>${n.tag}</small>
          <strong>${n.title}</strong>
          <p>${n.body}</p>
        </div>
      `).join('');
    }

    $$('[data-ctrl-mode]', ctrlWidget).forEach(btn => {
      btn.addEventListener('click', () => {
        $$('[data-ctrl-mode]', ctrlWidget).forEach(b => b.setAttribute('aria-pressed', String(b === btn)));
        renderCtrl(btn.dataset.ctrlMode);
      });
    });
    renderCtrl('control');
  }
})();
