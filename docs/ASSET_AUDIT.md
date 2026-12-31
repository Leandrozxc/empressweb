# Stage 1 Asset Audit — Empress and Co.

> **Read-Only Guarantee:** `src/assets/incoming/` was scanned strictly read-only. No files inside `src/assets/incoming/` were modified, renamed, moved, or deleted. All scripts, structured JSON inventory, and contact sheets live exclusively in `C:\Users\LOQ\.gemini\antigravity\brain\28dafb21-87b8-46ae-8076-32612a8b053e\scratch\`.

## Executive Summary

| Metric | DOCUMENTATIONS | SOFT COPIES | Total |
|---|---:|---:|---:|
| Total files scanned | 360 | 507 | **867** |
| Standard readable images (`.jpg`/`.png`) | 345 | 507 | **852** |
| Non-image video files (`.mov`) | 7 | 0 | **7** |
| Unsupported image formats (`.heic`)* | 8 | 0 | **8** |
| Corrupt / unreadable standard images | 0 | 0 | **0** |
| Exact SHA-256 duplicates | 0 | 0 | **0** |
| Low-resolution images (`min(W, H) < 400`) | 0 | 0 | **0** |
| Filename-flagged test shots (`TEST?`) | 0 | 18 | **18** |
| Blur outlier flagged (`BLUR?`)** | 1 | 0 | **1** |
| **Unique reviewable images on sheets** | **345** | **507** | **852** |
| **Contact sheets generated (4×4, Q82 JPEG)** | **25** | **35** | **60** |

*\* `.HEIC` files cannot be decoded directly by Pillow (`pillow_heif` is not installed); listed below separately alongside the 7 `.MOV` videos.*
*\*\* Blur heuristic uses 2D Laplacian variance on a grayscale thumbnail (max side 512px). Distribution across 852 unique images: min `82.2`, p1 `292.13`, p2 `307.32`, p5 `336.50`, median `931.04`, p95 `2839.16`, max `3832.64`. Extreme low-outlier threshold: `< 201.9` (`max(15.0, min(p2, p5 * 0.6))`). Visual confirmation confirmed the single flagged file is an accidental close-up misfire.*

- **Total incoming size:** `1.93 GB`
- **Dimension & orientation profile:**
  - `DOCUMENTATIONS` (345): W `1080–4032`, H `1080–4032` — **324 landscape**, 15 portrait, 6 square
  - `SOFT COPIES` (507): W `1200–1800`, H `1200–1800` — **482 portrait**, 25 landscape, 0 square
- **Structured inventory:** `C:\Users\LOQ\.gemini\antigravity\brain\28dafb21-87b8-46ae-8076-32612a8b053e\scratch\inventory.json`
- **Contact sheets:** `25` sheets in `scratch\sheets\documentations\` (`8.89 MB`, avg `364 KB/sheet`) and `35` sheets in `scratch\sheets\soft_copies\` (`15.50 MB`, avg `453 KB/sheet`).

## Per-Event Breakdown

### DOCUMENTATIONS

| Event Folder | Files | Std Images | Non-Img / HEIC | Dup | Corrupt | Low-Res | TEST? | BLUR? | Unique Reviewable | Sheets |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| `CSS Akwe - Documentations` | 42 | 42 | 0 | 0 | 0 | 0 | 0 | 0 | 42 | 3 |
| `EM - Documentations` | 18 | 18 | 0 | 0 | 0 | 0 | 0 | 0 | 18 | 2 |
| `EPSILON ERIDANI - Documentations` | 22 | 22 | 0 | 0 | 0 | 0 | 0 | 0 | 22 | 2 |
| `PICECUP - Documentations` | 48 | 48 | 0 | 0 | 0 | 0 | 0 | 0 | 48 | 3 |
| `PSYCH - Documentations` | 61 | 46 | 15 (7 `.mov` + 8 `.heic`) | 0 | 0 | 0 | 0 | 1 | 46 | 3 |
| `SHANEN - Documentation` | 79 | 79 | 0 | 0 | 0 | 0 | 0 | 0 | 79 | 5 |
| `SHS- Documentations` | 20 | 20 | 0 | 0 | 0 | 0 | 0 | 0 | 20 | 2 |
| `UC Tourism - Documentations` | 70 | 70 | 0 | 0 | 0 | 0 | 0 | 0 | 70 | 5 |
| **Subtotal** | **360** | **345** | **15** | **0** | **0** | **0** | **0** | **1** | **345** | **25** |

### SOFT COPIES

| Event Folder | Files | Std Images | Non-Img / HEIC | Dup | Corrupt | Low-Res | TEST? | BLUR? | Unique Reviewable | Sheets |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| `BANGAW LGBTQ` | 58 | 58 | 0 | 0 | 0 | 0 | 0 | 0 | 58 | 4 |
| `DEBUT Shanen` | 56 | 56 | 0 | 0 | 0 | 0 | 0 | 0 | 56 | 4 |
| `KFF - JADON` | 65 | 65 | 0 | 0 | 0 | 0 | 0 | 0 | 65 | 5 |
| `PICE SOFT COPIES - EmPress` | 79 | 79 | 0 | 0 | 0 | 0 | 5 | 0 | 79 | 5 |
| `PSYCH` | 78 | 78 | 0 | 0 | 0 | 0 | 1 | 0 | 78 | 5 |
| `SHS 11M 12K` | 51 | 51 | 0 | 0 | 0 | 0 | 3 | 0 | 51 | 4 |
| `UC Tourism - SOFT COPIES` | 120 | 120 | 0 | 0 | 0 | 0 | 9 | 0 | 120 | 8 |
| **Subtotal** | **507** | **507** | **0** | **0** | **0** | **0** | **18** | **0** | **507** | **35** |

## Non-Image & Unsupported Files (15 — all in `DOCUMENTATIONS/PSYCH - Documentations`)

| Filename | Extension | Classification | Size |
|---|---|---|---:|
| `IMG_8244.HEIC` | `.heic` | Unsupported image format (needs `pillow_heif`/conversion) | 1.82 MB |
| `IMG_8271.HEIC` | `.heic` | Unsupported image format | 0.94 MB |
| `IMG_8291.MOV` | `.mov` | Video (non-image) | 42.83 MB |
| `IMG_8304.MOV` | `.mov` | Video (non-image) | 51.39 MB |
| `IMG_8305.MOV` | `.mov` | Video (non-image) | 50.09 MB |
| `IMG_8306.MOV` | `.mov` | Video (non-image) | 53.94 MB |
| `IMG_8307.MOV` | `.mov` | Video (non-image) | 44.86 MB |
| `IMG_8319.MOV` | `.mov` | Video (non-image) | 37.99 MB |
| `IMG_8321.MOV` | `.mov` | Video (non-image) | 56.63 MB |
| `IMG_8325.HEIC` | `.heic` | Unsupported image format | 5.43 MB |
| `IMG_8326.HEIC` | `.heic` | Unsupported image format | 2.38 MB |
| `IMG_8330.HEIC` | `.heic` | Unsupported image format | 2.63 MB |
| `IMG_8335.HEIC` | `.heic` | Unsupported image format | 2.10 MB |
| `IMG_8338.HEIC` | `.heic` | Unsupported image format | 0.77 MB |
| `IMG_8339.HEIC` | `.heic` | Unsupported image format | 0.72 MB |

## Flagged Items Requiring Curator Attention

### Blur Outlier (1)
- `DOCUMENTATIONS/PSYCH - Documentations/dclassic 2026-11-29 211227716A1439AECD.jpg` — sharpness `82.2` (`psych_documentations_sheet_03.jpg` `#039`; visually confirmed accidental close-up misfire).

### Filename-Flagged Test Shots (18 — included & badged `TEST?` on sheets)
- **PICE SOFT COPIES - EmPress (5):** `test12_2026-11-15_17-00-19.jpg` (`sheet_04 #063`), `test123_2026-11-15_13-51-24.jpg` (`sheet_04 #064`), `test_2026-11-15_14-41-31.jpg` (`sheet_05 #065`), `test_2026-11-15_15-06-30.jpg` (`sheet_05 #066`), `test_2026-11-15_16-36-37.jpg` (`sheet_05 #067`)
- **PSYCH (1):** `sid test print_2026-11-29_17-23-20.jpg` (`sheet_03 #034`)
- **SHS 11M 12K (3):** `atesttsetste_2026-12-18_10-27-53.jpg` (`sheet_01 #009`), `test kris_2026-12-18_09-38-55.jpg` (`sheet_03 #042`), `test_2026-12-18_10-08-39.jpg` (`sheet_03 #043`)
- **UC Tourism - SOFT COPIES (9):** `test 2x6_2026-11-20_14-55-04.jpg` (`sheet_07 #097`), `test 4x6_2026-11-20_14-53-29.jpg` (`sheet_07 #098`), `test bnw real_2026-11-20_14-47-19.jpg` (`sheet_07 #099`), `test bnw_2026-11-20_14-43-49.jpg` (`sheet_07 #100`), `test_2026-11-20_18-58-24.jpg` (`sheet_07 #101`), `test_2026-11-20_19-05-09.jpg` (`sheet_07 #102`), `testtt_2026-11-20_17-01-34.jpg` (`sheet_07 #103`), `UCPT-TEST_2026-11-20_00-14-50.jpg` (`sheet_07 #112`), `UCPT-TEST_2026-11-20_17-30-56.jpg` (`sheet_08 #113`)

### Miscategorized Observation
- `DOCUMENTATIONS/PSYCH - Documentations/IMG_8337.JPG` (`psych_documentations_sheet_03.jpg #046`) is a `1200×1800` portrait soft-copy photostrip placed inside Documentations.

## Contact Sheet Index (for Agents 2 & 3)

### Documentation Sheets (`...\scratch\sheets\documentations\`)
- **CSS Akwe - Documentations (3):** `css_akwe_documentations_sheet_01.jpg`, `css_akwe_documentations_sheet_02.jpg`, `css_akwe_documentations_sheet_03.jpg`
- **EM - Documentations (2):** `em_documentations_sheet_01.jpg`, `em_documentations_sheet_02.jpg`
- **EPSILON ERIDANI - Documentations (2):** `epsilon_eridani_documentations_sheet_01.jpg`, `epsilon_eridani_documentations_sheet_02.jpg`
- **PICECUP - Documentations (3):** `picecup_documentations_sheet_01.jpg`, `picecup_documentations_sheet_02.jpg`, `picecup_documentations_sheet_03.jpg`
- **PSYCH - Documentations (3):** `psych_documentations_sheet_01.jpg`, `psych_documentations_sheet_02.jpg`, `psych_documentations_sheet_03.jpg`
- **SHANEN - Documentation (5):** `shanen_documentation_sheet_01.jpg`, `shanen_documentation_sheet_02.jpg`, `shanen_documentation_sheet_03.jpg`, `shanen_documentation_sheet_04.jpg`, `shanen_documentation_sheet_05.jpg`
- **SHS- Documentations (2):** `shs_documentations_sheet_01.jpg`, `shs_documentations_sheet_02.jpg`
- **UC Tourism - Documentations (5):** `uc_tourism_documentations_sheet_01.jpg`, `uc_tourism_documentations_sheet_02.jpg`, `uc_tourism_documentations_sheet_03.jpg`, `uc_tourism_documentations_sheet_04.jpg`, `uc_tourism_documentations_sheet_05.jpg`

### Soft Copy Sheets (`...\scratch\sheets\soft_copies\`)
- **BANGAW LGBTQ (4):** `bangaw_lgbtq_sheet_01.jpg`, `bangaw_lgbtq_sheet_02.jpg`, `bangaw_lgbtq_sheet_03.jpg`, `bangaw_lgbtq_sheet_04.jpg`
- **DEBUT Shanen (4):** `debut_shanen_sheet_01.jpg`, `debut_shanen_sheet_02.jpg`, `debut_shanen_sheet_03.jpg`, `debut_shanen_sheet_04.jpg`
- **KFF - JADON (5):** `kff_jadon_sheet_01.jpg`, `kff_jadon_sheet_02.jpg`, `kff_jadon_sheet_03.jpg`, `kff_jadon_sheet_04.jpg`, `kff_jadon_sheet_05.jpg`
- **PICE SOFT COPIES - EmPress (5):** `pice_soft_copies_empress_sheet_01.jpg`, `pice_soft_copies_empress_sheet_02.jpg`, `pice_soft_copies_empress_sheet_03.jpg`, `pice_soft_copies_empress_sheet_04.jpg`, `pice_soft_copies_empress_sheet_05.jpg`
- **PSYCH (5):** `psych_sheet_01.jpg`, `psych_sheet_02.jpg`, `psych_sheet_03.jpg`, `psych_sheet_04.jpg`, `psych_sheet_05.jpg`
- **SHS 11M 12K (4):** `shs_11m_12k_sheet_01.jpg`, `shs_11m_12k_sheet_02.jpg`, `shs_11m_12k_sheet_03.jpg`, `shs_11m_12k_sheet_04.jpg`
- **UC Tourism - SOFT COPIES (8):** `uc_tourism_soft_copies_sheet_01.jpg`, `uc_tourism_soft_copies_sheet_02.jpg`, `uc_tourism_soft_copies_sheet_03.jpg`, `uc_tourism_soft_copies_sheet_04.jpg`, `uc_tourism_soft_copies_sheet_05.jpg`, `uc_tourism_soft_copies_sheet_06.jpg`, `uc_tourism_soft_copies_sheet_07.jpg`, `uc_tourism_soft_copies_sheet_08.jpg`

> Note: Contact sheet visual spot-check completed on `psych_documentations_sheet_03.jpg` and `uc_tourism_soft_copies_sheet_07.jpg` — aspect ratios preserved without cropping, labels legible, badges positioned beneath thumbnails.

---

## Incremental Upload Addendum — 2026-12-31

Owner uploaded **166 newly exported branded Empress Documentation PNGs** (replacing the previous unbranded `PSYCH - Documentations` set and adding dedicated branded folders for `BANGAW` and `KFF`). All files in `src/assets/incoming/` remain strictly read-only.

| Event Folder | Files | `1800×1440` (`5:4`) | `1080×1080` (`photobooth pics.png`) | Contact Sheets Generated |
|---|---:|---:|---:|---:|
| `BANGAW Yearend Party- Documentations` | 72 | 71 | 1 | 5 |
| `KFF - Documentations` | 55 | 54 | 1 | 4 |
| `PSYCH - Documentations` *(replaced prior unbranded set)* | 39 | 38 | 1 | 3 |
| **New Upload Subtotal** | **166** | **163** | **3** | **12** |

- **Updated `src/assets/incoming/` total:** **`972` files** (`465` Documentations across **10** branded event folders + `507` Soft Copies across 7 folders).
- Prior `.MOV`/`.HEIC`/unbranded `dclassic` files in `PSYCH - Documentations` were replaced on disk by the owner with 39 official branded PNG exports.
