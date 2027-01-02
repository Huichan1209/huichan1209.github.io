# 해뜰이사 자료 출처

## 직접 만든 것 (Blender 4.5 Cycles로 렌더링, 장면과 양탄자, 상자, 부엌 가전, 트럭은 스크립트로 모델링)
- `media/room*.webp`, `media/fly/*`, `media/fly-m/*`: 첫 화면의 양탄자 거실과 위에서 내려다보기까지 이어지는 연속 사진
- `media/room-w*.webp`: 양탄자 가장자리가 흔들리는 정도를 담은 지도
- `media/land.webp`, `media/truck.webp`: 위에서 본 들판과 트럭
- `media/floor*.webp`, `media/home*.webp`, `media/night*.webp`, `media/day/*`: 새집의 마루와 거실
- `media/mv/*`: 원룸, 가정, 사무실, 보관 양탄자와 접사
- `media/items/*.glb`: 트럭에 싣는 짐 모델 (아래 Poly Haven 모델을 줄이고 색을 바꾼 것과 직접 만든 것)
- `media/items/*.webp`: 3D를 그릴 수 없는 브라우저에서 대신 보여 주는 짐과 트럭 그림 (위 모델을 찍은 것)
- `media/items/env.webp`: 트럭에 비치는 방의 반사. three.js 예제 RoomEnvironment(MIT)를 미리 걸러 저장한 그림
- `media/moontruck.webp`, `media/moonwheel.webp`, `media/run/truck-*.webp`: 짐 싣기 화면의 트럭 모델을 three.js로 찍은 그림
- `media/run/{studio,family,office,storage}*.webp`, `media/hem.webp`, `media/knit.webp`, `media/day/ask*.webp`: 시간을 짜 넣은 긴 양탄자, 양탄자 술과 결, 준비물 세 가지. 직접 짠 three.js 장면으로 그렸고, 글자는 Dongle로 쓴 뒤 올 단위로 흐트러뜨렸습니다.
- `media/og.jpg`: 첫 화면을 찍은 링크 미리보기
- 첫 화면의 큰 글자 "이사"와 상자의 표시는 직접 그린 SVG

## 외부 자료
| 파일 | 원본 | 라이선스 |
|---|---|---|
| `media/sky*.webp`, `media/sky*.mp4`, `media/puff*.webp` | Coverr, coverr-ai-generated-sunset-rays-above-the-clouds. **AI로 생성된 영상**이며 색을 다시 입히고 반복되게 이어 붙였습니다. https://coverr.co/ | Coverr License |
| `media/moon*.webp`, `media/moons.webp`, `media/night*.webp` 창밖의 달 | NASA's Scientific Visualization Studio, CGI Moon Kit (LROC 색 지도 lroc_color_poles, LOLA 높이 지도 ldem_16). 보이는 반쪽을 원판으로 펴고, 높이 지도로 분화구의 그림자를 계산했습니다. 달의 모양은 음력 날짜로 계산했습니다. https://svs.gsfc.nasa.gov/4720 | 퍼블릭 도메인 |
| 소파와 쿠션, 안락의자 | Poly Haven: sofa_02, throw_pillows_01, modern_arm_chair_01. https://polyhaven.com/a/sofa_02 | CC0 |
| 의자 | Poly Haven: painted_wooden_chair_02, SchoolChair_01, Rockingchair_01 | CC0 |
| 탁자와 수납장, 선반 | Poly Haven: coffee_table_round_01, round_wooden_table_01, side_table_01, drawer_cabinet, modern_wooden_cabinet, steel_frame_shelves_03 | CC0 |
| 화분 | Poly Haven: potted_plant_01, potted_plant_02, potted_plant_04 | CC0 |
| 소품 | Poly Haven: desk_lamp_arm_01, alarm_clock_01, ceramic_vase_01, concrete_cat_statue, tea_set_01, Ukulele_01, classic_laptop, rubber_duck_toy, hanging_picture_frame_02, ornate_mirror_01, vintage_suitcase, Television_01 (상표 자리는 지웠습니다) | CC0 |
| 마루와 나무 무늬 | Poly Haven: wood_floor, oak_veneer_01 | CC0 |
| Dongle, Comfortaa | Google Fonts. https://fonts.google.com/specimen/Dongle , https://fonts.google.com/specimen/Comfortaa | SIL OFL 1.1 |
| Wanted Sans | https://github.com/wanteddev/wanted-sans | SIL OFL 1.1 |
| three.js, Lenis | `vendor/three`, `vendor/lenis` | MIT |

Poly Haven 자료의 주소는 `https://polyhaven.com/a/` 뒤에 위 이름을 붙인 것과 같습니다.

브랜드, 주소, 전화번호, 금액은 모두 가상입니다. 손 없는 날은 음력 날짜로 계산합니다.
