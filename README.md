# lucialuka.github.io

Personal website for **Lucas Qingyang Fang** (`https://lucialuka.github.io/`), structured as a multi-page tree with static HTML, CSS, JavaScript, and SVG/Canvas visualizations.

## Tree Structure

- `/` (`index.html`) — Intro, interactive co-design stack, project overviews, UCSC & research experience, education, honors
- `/projects/` — Deep dive on **OpenAssembler v0.4.0** (interactive A100 benchmarks + pipeline inspector) and **Grand Tool (`UI-Automation`)**
- `/blog/` — Writing tree hub
  - `/blog/technical/` — Technical Blog (OpenAssembler architecture, SM80 SASS reverse engineering, P2P Gossip KD convergence)
  - `/blog/insights/` — Insights & Opinions Blog (co-design philosophy, test-time evolution & honest tooling)
- `/connect/` — LinkedIn (`Qingyang-Lucas-Fang`), GitHub (`lucialuka`), Email (`LucasFang2@outlook.com`), Google Scholar, OpenReview

## Local Preview

```sh
python3 -m http.server 4173 --bind 127.0.0.1
```

Visit `http://127.0.0.1:4173/`.

## Deployment

Pushing to `main` triggers `.github/workflows/pages.yml`, copying root files plus `assets/`, `projects/`, `blog/`, and `connect/` into `_site/`.
