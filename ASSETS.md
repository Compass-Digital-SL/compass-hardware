# KERF — asset checklist and licences

KERF is a fictional brand concept. Every product image on the site is an **original 3D render** made for this project with procedurally modelled Three.js scenes (no photographs, no third-party models, no real brand marks). There is no stock imagery.

Most images ship at two widths (`name.webp` full size, `name-<width>.webp` for smaller screens via `srcset`).

| File (assets/img) | Size (px) | Description | Section |
|---|---|---|---|
| hero (-1280) | 2400×1350 | KRF-01 concept tower, three-quarter view, glass side panel, cut-line floor | Hero (desktop/tablet) |
| hero-m (-720) | 1080×2160 | Same tower framed for portrait phones | Hero (≤760px) |
| ch-systems (-1000) | 2000×1250 | Tower off-centre with rim light | Range: Systems |
| ch-components (-1000) | 2000×1250 | Top-down flat-lay: graphics card, memory, CPU, fan, M.2 SSD | Range: Components |
| ch-peripherals (-1000) | 2000×1250 | KRF-K1 keyboard and mouse, low angle | Range: Peripherals |
| ch-displays (-1000) | 2000×1250 | KRF-D27 display on a desk | Range: Displays |
| ch-smart (-1000) | 2000×1250 | Speaker and hub on a plinth | Range: Smart devices |
| study-{tower,keyboard,display} (-800) | 1600×2000 | Portrait product studies | Studies |
| explode-{chassis,glass,board,cooler,gpu,psu} (-800) | 1600×1600, transparent | Same camera, one assembly per layer | Inside: exploded view |
| mat-{aluminium,keycap,pcb,fins} (-1280) | 2400×1350 | Material macro shots | Materials |
| perf (-1280) | 2400×1350 | Tower interior, dark, lit cooling path | Performance |
| setup-studio / setup-night (-1200) | 2400×1350 | Same desk, daylight and night lighting | Setup |
| final (-1280) | 2400×1350 | Dark tower silhouette for the enquiry backdrop | Enquire |
| assets/og.jpg | 1200×630 | Social preview built from the hero render | Meta |
| assets/favicon.svg | vector | Brand mark | Meta |

The airflow diagram, hotspot markers and brand mark are inline SVG/CSS drawn for this project.

## Third-party code and fonts
| Item | Source | Licence |
|---|---|---|
| Anybody, Host Grotesk, IBM Plex Mono | Google Fonts | SIL Open Font License 1.1 |
| GSAP 3.12.5 + ScrollTrigger | cdnjs | GSAP Standard License (free, including commercial use) |
| Lenis 1.1.13 | jsDelivr | MIT |
| Three.js 0.170 (used offline to render images only, not shipped) | npm | MIT |

## Naming note
"KERF" was screened only for obvious conflicts in consumer electronics/PC hardware (December 2026). This is not trademark clearance and does not imply availability.
