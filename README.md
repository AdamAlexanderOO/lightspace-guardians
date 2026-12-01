# LIGHTSPACE Guardians

Private-origin character models for Daniel Alexander's LIGHT / Coda work, published here so they are easy to open from ChatGPT, three.js, or Blender.

All files are **GLB** (glTF 2.0 binary), each well under GitHub's 100 MB file limit. There are eight Guardians: Storm, Shadow, Quantum, Dusk, Nexus, Light, Prism, and Solenne. The repo also includes earlier TRELLIS Hero and Lumina models under `trellis-earlier/`.

**Repository:** https://github.com/AdamAlexanderOO/lightspace-guardians

## What's in each folder

| Folder | What it is |
|--------|------------|
| `v17/` | Raw local v17 creator meshes for all eight Guardians (~35k tris, 16-bone bind pose, no animation clips) |
| `game-ready/` | The Coda production GLBs (`coda_*.glb`): rigged, with Attack / Idle / Run / Walk clips, meshopt-compressed. Storm, Shadow, and Quantum are TRELLIS-based; the other five are v17-based |
| `trellis/` | Raw TRELLIS meshes for Storm, Shadow, and Quantum (the three TRELLIS runs that finished) |
| `trellis/game-ready/` | The same three, rigged and compressed for the Coda game (identical to `game-ready/storm.glb`, `game-ready/shadow.glb`, and `game-ready/quantum.glb`) |
| `trellis-earlier/` | Earlier TRELLIS Hero and Lumina rigged scans (including v5), copied from lightspace-3d; not previously on GitHub. Rigged, no animation clips |
| `previews/` | Front and three-quarter renders for every Guardian, TRELLIS comparison renders, and contact sheets |
| `refs/` | Source reference photos and cropped key art |

## Usage

- **ChatGPT / code:** download a GLB from the raw URLs in the tables below (or from `https://raw.githubusercontent.com/AdamAlexanderOO/lightspace-guardians/main/<path>`).
- **three.js:** `new GLTFLoader().load(url, (gltf) => { scene.add(gltf.scene); })`. Game-ready files expose clips on `gltf.animations` named `Attack`, `Idle`, `Run`, and `Walk`.
- **Blender:** File → Import → glTF 2.0 (`.glb`). Game-ready armatures use a Mixamo-style bone hierarchy (67–73 bones). Raw v17 files have a simple 16-bone skin in bind pose only. Raw TRELLIS files are static, unrigged meshes.
- Prefer `game-ready/` (or `trellis/game-ready/` for the TRELLIS three) for in-engine use. Prefer `v17/` or `trellis/` when you want the unmodified source mesh. The earlier Hero/Lumina files in `trellis-earlier/` are rigged in Blender but have no animation clips.

Credits: [TRELLIS](https://github.com/microsoft/TRELLIS) (MIT, Microsoft) and [TripoSR](https://github.com/VAST-AI-Research/TripoSR) (MIT). See [CREDITS.md](CREDITS.md). No Meshy-generated GLBs are included.

## v17 raw (all eight)

| Name | File | Tris | Size | Source | Rigged | Raw download |
|------|------|-----:|-----:|--------|--------|--------------|
| Storm | `v17/storm.glb` | 35,000 | 1.96 MB | Local v17 creator (TripoSR MIT for depth) | Yes (16-bone bind pose, no animation clips) | [v17/storm.glb](https://raw.githubusercontent.com/AdamAlexanderOO/lightspace-guardians/main/v17/storm.glb) |
| Shadow | `v17/shadow.glb` | 35,000 | 1.89 MB | Local v17 creator (TripoSR MIT for depth) | Yes (16-bone bind pose, no animation clips) | [v17/shadow.glb](https://raw.githubusercontent.com/AdamAlexanderOO/lightspace-guardians/main/v17/shadow.glb) |
| Quantum | `v17/quantum.glb` | 35,000 | 1.92 MB | Local v17 creator (TripoSR MIT for depth) | Yes (16-bone bind pose, no animation clips) | [v17/quantum.glb](https://raw.githubusercontent.com/AdamAlexanderOO/lightspace-guardians/main/v17/quantum.glb) |
| Dusk | `v17/dusk.glb` | 35,000 | 1.97 MB | Local v17 creator (TripoSR MIT for depth) | Yes (16-bone bind pose, no animation clips) | [v17/dusk.glb](https://raw.githubusercontent.com/AdamAlexanderOO/lightspace-guardians/main/v17/dusk.glb) |
| Nexus | `v17/nexus.glb` | 34,986 | 1.99 MB | Local v17 creator (TripoSR MIT for depth) | Yes (16-bone bind pose, no animation clips) | [v17/nexus.glb](https://raw.githubusercontent.com/AdamAlexanderOO/lightspace-guardians/main/v17/nexus.glb) |
| Light | `v17/light.glb` | 35,000 | 1.79 MB | Local v17 creator (TripoSR MIT for depth) | Yes (16-bone bind pose, no animation clips) | [v17/light.glb](https://raw.githubusercontent.com/AdamAlexanderOO/lightspace-guardians/main/v17/light.glb) |
| Prism | `v17/prism.glb` | 35,000 | 2.00 MB | Local v17 creator (TripoSR MIT for depth) | Yes (16-bone bind pose, no animation clips) | [v17/prism.glb](https://raw.githubusercontent.com/AdamAlexanderOO/lightspace-guardians/main/v17/prism.glb) |
| Solenne | `v17/solenne.glb` | 34,998 | 1.90 MB | Local v17 creator (TripoSR MIT for depth) | Yes (16-bone bind pose, no animation clips) | [v17/solenne.glb](https://raw.githubusercontent.com/AdamAlexanderOO/lightspace-guardians/main/v17/solenne.glb) |

## Game-ready (Coda production, all eight)

| Name | File | Tris | Size | Source | Rigged | Raw download |
|------|------|-----:|-----:|--------|--------|--------------|
| Storm | `game-ready/storm.glb` | 16,790 | 875 KB | TRELLIS (MIT), rigged and meshopt-compressed for Coda | Yes (67-bone, clips: Attack, Idle, Run, Walk) | [game-ready/storm.glb](https://raw.githubusercontent.com/AdamAlexanderOO/lightspace-guardians/main/game-ready/storm.glb) |
| Shadow | `game-ready/shadow.glb` | 12,411 | 733 KB | TRELLIS (MIT), rigged and meshopt-compressed for Coda | Yes (73-bone, clips: Attack, Idle, Run, Walk) | [game-ready/shadow.glb](https://raw.githubusercontent.com/AdamAlexanderOO/lightspace-guardians/main/game-ready/shadow.glb) |
| Quantum | `game-ready/quantum.glb` | 6,458 | 481 KB | TRELLIS (MIT), rigged and meshopt-compressed for Coda | Yes (67-bone, clips: Attack, Idle, Run, Walk) | [game-ready/quantum.glb](https://raw.githubusercontent.com/AdamAlexanderOO/lightspace-guardians/main/game-ready/quantum.glb) |
| Dusk | `game-ready/dusk.glb` | 26,250 | 493 KB | Local v17 creator, rigged and decimated for Coda | Yes (67-bone, clips: Attack, Idle, Run, Walk) | [game-ready/dusk.glb](https://raw.githubusercontent.com/AdamAlexanderOO/lightspace-guardians/main/game-ready/dusk.glb) |
| Nexus | `game-ready/nexus.glb` | 26,239 | 515 KB | Local v17 creator, rigged and decimated for Coda | Yes (67-bone, clips: Attack, Idle, Run, Walk) | [game-ready/nexus.glb](https://raw.githubusercontent.com/AdamAlexanderOO/lightspace-guardians/main/game-ready/nexus.glb) |
| Light | `game-ready/light.glb` | 26,249 | 453 KB | Local v17 creator, rigged and decimated for Coda | Yes (67-bone, clips: Attack, Idle, Run, Walk) | [game-ready/light.glb](https://raw.githubusercontent.com/AdamAlexanderOO/lightspace-guardians/main/game-ready/light.glb) |
| Prism | `game-ready/prism.glb` | 26,250 | 535 KB | Local v17 creator, rigged and decimated for Coda | Yes (73-bone, clips: Attack, Idle, Run, Walk) | [game-ready/prism.glb](https://raw.githubusercontent.com/AdamAlexanderOO/lightspace-guardians/main/game-ready/prism.glb) |
| Solenne | `game-ready/solenne.glb` | 26,248 | 508 KB | Local v17 creator, rigged and decimated for Coda | Yes (73-bone, clips: Attack, Idle, Run, Walk) | [game-ready/solenne.glb](https://raw.githubusercontent.com/AdamAlexanderOO/lightspace-guardians/main/game-ready/solenne.glb) |

## TRELLIS raw (Storm, Shadow, Quantum)

| Name | File | Tris | Size | Source | Rigged | Raw download |
|------|------|-----:|-----:|--------|--------|--------------|
| Storm | `trellis/storm.glb` | 16,790 | 1.62 MB | TRELLIS (MIT), unrigged static mesh | No | [trellis/storm.glb](https://raw.githubusercontent.com/AdamAlexanderOO/lightspace-guardians/main/trellis/storm.glb) |
| Shadow | `trellis/shadow.glb` | 12,411 | 1.71 MB | TRELLIS (MIT), unrigged static mesh | No | [trellis/shadow.glb](https://raw.githubusercontent.com/AdamAlexanderOO/lightspace-guardians/main/trellis/shadow.glb) |
| Quantum | `trellis/quantum.glb` | 6,458 | 1.45 MB | TRELLIS (MIT), unrigged static mesh | No | [trellis/quantum.glb](https://raw.githubusercontent.com/AdamAlexanderOO/lightspace-guardians/main/trellis/quantum.glb) |

## TRELLIS game-ready (rigged)

| Name | File | Tris | Size | Source | Rigged | Raw download |
|------|------|-----:|-----:|--------|--------|--------------|
| Storm | `trellis/game-ready/storm.glb` | 16,790 | 875 KB | TRELLIS (MIT), rigged and meshopt-compressed for Coda (same file as game-ready/storm.glb) | Yes (67-bone, clips: Attack, Idle, Run, Walk) | [trellis/game-ready/storm.glb](https://raw.githubusercontent.com/AdamAlexanderOO/lightspace-guardians/main/trellis/game-ready/storm.glb) |
| Shadow | `trellis/game-ready/shadow.glb` | 12,411 | 733 KB | TRELLIS (MIT), rigged and meshopt-compressed for Coda (same file as game-ready/shadow.glb) | Yes (73-bone, clips: Attack, Idle, Run, Walk) | [trellis/game-ready/shadow.glb](https://raw.githubusercontent.com/AdamAlexanderOO/lightspace-guardians/main/trellis/game-ready/shadow.glb) |
| Quantum | `trellis/game-ready/quantum.glb` | 6,458 | 481 KB | TRELLIS (MIT), rigged and meshopt-compressed for Coda (same file as game-ready/quantum.glb) | Yes (67-bone, clips: Attack, Idle, Run, Walk) | [trellis/game-ready/quantum.glb](https://raw.githubusercontent.com/AdamAlexanderOO/lightspace-guardians/main/trellis/game-ready/quantum.glb) |

## Earlier TRELLIS (Hero and Lumina)

These four GLBs are earlier TRELLIS Hero and Lumina character scans, copied unchanged from `/workspace/lightspace-3d/web/assets/models/` (the lightspace-3d tree itself was not modified). They were not on GitHub before this commit. They are rigged, but unlike the Coda game-ready Guardians they have no animation clips.

| Name | File | Tris | Size | Source | Rigged | Raw download |
|------|------|-----:|-----:|--------|--------|--------------|
| Hero | `trellis-earlier/hero_trellis_rigged.glb` | 16,104 | 682 KB | TRELLIS (MIT), earlier Hero scan, rigged in Blender | Yes (82-bone, no animation clips) | [trellis-earlier/hero_trellis_rigged.glb](https://raw.githubusercontent.com/AdamAlexanderOO/lightspace-guardians/main/trellis-earlier/hero_trellis_rigged.glb) |
| Hero v5 | `trellis-earlier/hero_trellis_v5_rigged.glb` | 11,928 | 585 KB | TRELLIS (MIT), earlier Hero v5 scan, rigged in Blender | Yes (67-bone, no animation clips) | [trellis-earlier/hero_trellis_v5_rigged.glb](https://raw.githubusercontent.com/AdamAlexanderOO/lightspace-guardians/main/trellis-earlier/hero_trellis_v5_rigged.glb) |
| Lumina | `trellis-earlier/lumina_trellis_rigged.glb` | 12,103 | 597 KB | TRELLIS (MIT), earlier Lumina scan, rigged in Blender | Yes (72-bone, no animation clips) | [trellis-earlier/lumina_trellis_rigged.glb](https://raw.githubusercontent.com/AdamAlexanderOO/lightspace-guardians/main/trellis-earlier/lumina_trellis_rigged.glb) |
| Lumina v5 | `trellis-earlier/lumina_trellis_v5_rigged.glb` | 12,379 | 591 KB | TRELLIS (MIT), earlier Lumina v5 scan, rigged in Blender | Yes (73-bone, no animation clips) | [trellis-earlier/lumina_trellis_v5_rigged.glb](https://raw.githubusercontent.com/AdamAlexanderOO/lightspace-guardians/main/trellis-earlier/lumina_trellis_v5_rigged.glb) |

## Previews and refs

- v17 contact sheet: [`previews/contact_v17.png`](https://raw.githubusercontent.com/AdamAlexanderOO/lightspace-guardians/main/previews/contact_v17.png)
- Older / TRELLIS contact sheet: [`previews/contact_sheet.png`](https://raw.githubusercontent.com/AdamAlexanderOO/lightspace-guardians/main/previews/contact_sheet.png)
- Front and three-quarter stills: `previews/<name>_front.png`, `previews/<name>_q34.png` (and `previews/trellis_<name>_*.png` for the TRELLIS three)
- Reference images: `refs/<name>.jpg`; cropped key art: `refs/<name>-key.png`
