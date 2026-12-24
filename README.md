# Corina Kaiser's Portfolio

A static portfolio of selected work in multi-agent systems, data analysis and interaction, physical computing, and creative work.

[View the live site](https://kaiser-factorial.github.io/portfolio/).

## Background

First made by Corina Kaiser during Fall 2025 at NYU Tandon for DM-GY 6063. 

## Repository layout

The main pages are `index.html` (home), `datascience.html` (Selected Work), `about.html`, and `page1contact.html`. Selected Work groups projects under Multi-Agent Systems, Data analysis & interaction, Physical computing, and Creative work.

Project case studies live in `case-studies/`, academic reports in `reports/`, and images and media in `assets/`. The `archive/` directory retains the earlier Vat Lexicon context page; `bot-lexicon/` contains the separate visualizer project files. Shared presentation and navigation are in `style.css` and `site.js`. Site navigation points to `resume/Kaiser_Resume_Data_QA_Eval.pdf`.


## Design credit

The desktop navigation's folder-tab treatment is inspired by the [Puxel Tabs component](https://github.com/lumpenspace/puxel/blob/main/src/components/Tabs.tsx) by lumpenspace. The portfolio uses its own static HTML, CSS, and JavaScript implementation.


## Legal

I am not liable for any misfortune that may come from your usage of this website. 


## Local preview

From this checkout, use the workspace launcher:

```sh
dev start portfolio --detach --json --yes
```

Open the URL in its ready response, then visit `datascience.html` for Selected Work. Direct file access may not exercise all navigation and interactive behavior.

## Route policy

- The canonical academic report archives live at
  `reports/rate-my-professor.html` and `reports/movie-ratings.html`, with their
  exported image folders alongside them. The historic root report URLs remain
  as short redirect aliases for existing links.
- `ising_model.html` and `grid_bg.html` are intentionally retained as standalone
  experimental demos.
- Retired transition mocks are removed from deployment. The old comments route
  and duplicate `CatchFall/index.html` game entry point redirect to their
  canonical replacements.
- The linked Pixel Chase original course writeup is intentionally retained as
  a source archive alongside the adapted build journal.
- The earlier Vat Lexicon project-context page is retained at
  `archive/bot-lexicon-portal.html`. Its images remain in their existing asset
  folders; the former root URL redirects to the archive for old links. The
  active card opens the standalone live visualizer.
- The active WearabLLM case study presents the Bluefruit wearable prototype
  and its servo video.
- The ADHD Jacket case study keeps the existing `case-studies/jacket-link.html`
  route for older links. Its Android companion is named ADHD Jacket Link.
