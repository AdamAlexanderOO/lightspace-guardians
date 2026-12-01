# Credits

## TRELLIS

[TRELLIS](https://github.com/microsoft/TRELLIS) (Microsoft, and community Hugging Face spaces used for some image-to-3D runs) is licensed under the MIT License. Storm, Shadow, and Quantum raw meshes in `trellis/` and their game-ready rigged versions in `trellis/game-ready/` (also copied as `game-ready/storm.glb`, `game-ready/shadow.glb`, and `game-ready/quantum.glb`) were produced with TRELLIS. The earlier Hero and Lumina scans in `trellis-earlier/` were also produced with TRELLIS and then rigged in Blender.

## TripoSR

[TripoSR](https://github.com/VAST-AI-Research/TripoSR) (Stability AI / VAST) is licensed under the MIT License. It was used for depth in the local v17 creator that produced the meshes in `v17/` and the v17-based game-ready files (`game-ready/dusk.glb`, `nexus.glb`, `light.glb`, `prism.glb`, `solenne.glb`).

## Local v17 creator and reference art

The local v17 “inside-out” creator code and models were built on the development box from Daniel Alexander's Guardian key art. They are not Meshy exports (Meshy's Storm model could not be downloaded on the free plan). No Meshy-generated GLBs are included in this repository.

Reference images in `refs/` are derived from Daniel Alexander's Guardian key art.

- `tools/rebind_fix24.mjs` (fix24 skin re-bind) uses [three.js](https://github.com/mrdoob/three.js) (MIT), [glTF Transform](https://github.com/donmccurdy/glTF-Transform) (MIT) and [meshoptimizer](https://github.com/zeux/meshoptimizer) (MIT).
