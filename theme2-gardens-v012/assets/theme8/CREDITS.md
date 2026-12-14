# Theme 8 (India landmarks garden) – asset credits

## Landmark 3D models (made by us, assets/theme8/models/)

Generated 2026-12-14 with Tripo Studio (image to 3D, model H3.5 Preview) from concept images we generated in Tripo's image tab (Nano Banana 2) from our own prompts. Prompts asked for no text, inscriptions, logos, flags, religious symbols or people. Exported as GLB with 1k textures, then reduced with gltf-transform 4.5.1 (weld, simplify, resize 1024, WebP q82, Draco). Loaded only when the player comes within 110 m of the landmark; ?glb8=0 turns them off.

- qutb.dr.glb: tall fluted sandstone victory tower inspired by the Qutb Minar (Tripo task d9a81f35-6e73-4f61-bf9d-6041f8cc1bf1). Raw export 147,580 triangles / 5.24 MB → 17,706 triangles / 340 KB (base colour + normal 1024 WebP).
- hawa.dr.glb: five-storey pink sandstone palace facade inspired by the Hawa Mahal (Tripo task e8b90aab-e245-4f9e-a675-9fa4941feb50). Raw export 148,118 triangles / 5.74 MB → 31,982 triangles / 530 KB (base colour, normal, metallic-roughness 1024 WebP).
- mysore.dr.glb: Indo-Saracenic royal palace with gilded central dome inspired by the Mysore Palace (Tripo task 3fd88c62-f0f3-4f22-8370-b4ef80518e77). Raw export 145,952 triangles / 6.35 MB → 41,558 triangles / 611 KB (base colour, normal, metallic-roughness 1024 WebP).
- gateway.dr.glb: yellow basalt triumphal arch inspired by the Gateway of India, plaque panels left blank on purpose (Tripo task 121094f1-f39d-40ab-905e-52e724b972f2). Raw export 143,772 triangles / 6.50 MB → 48,612 triangles / 701 KB (base colour, normal, metallic-roughness 1024 WebP).

- 2026-12-14 (x8, 점토 느낌 수정) mysore.dr.glb 다시 만듦: 같은 Tripo 작업(3fd88c62)을 4k 텍스처로 내보낸 뒤 삼각형 145,952 → 120,160, 텍스처 2048 WebP(색 · 노멀 · 거칠기/금속) · Draco → 1.62MB. 엔진에서 모델의 거칠기 · 금속 지도를 그대로 쓰고(금빛 돔) 텍스처 선명도(anisotropy)를 올림. 추가 크레딧 없음.

- 2026-12-14 (x9, 점토 느낌 수정) qutb · hawa · gateway 도 같은 방식으로 다시 만듦: 각 Tripo 작업(d9a81f35 · e8b90aab · 121094f1)을 4k 텍스처로 내보낸 뒤 삼각형 약 6할 유지, 텍스처 2048 WebP(색 · 노멀 · 거칠기/금속) · Draco. qutb 88,542 tri 1.08MB · hawa 88,868 tri 1.61MB · gateway 108,238 tri 1.69MB. 추가 크레딧 없음.
