# 업종별 홈페이지 예시 자료 출처

## 화면과 영상
이 폴더의 사진과 영상은 모두 `v2/`의 데모와 메인 화면을 직접 열어 캡처하거나 녹화한 것입니다. 밖에서 가져온 사진은 없습니다. 데모 안에 들어 있는 원본 소재의 출처와 라이선스는 각 데모의 CREDITS.md에 있습니다.

| 폴더 | 녹화한 곳 | 원본 소재 출처 |
|---|---|---|
| `pension/media` | 파도결 | `../stay/CREDITS.md` |
| `restaurant/media` | 밤의 정원 | `../bar/CREDITS.md` |
| `nail/media` | 손톱달네일 | `../beauty-nail/CREDITS.md` |
| `pet-clinic/media` | 네발동물병원 | `../clinic-pet/CREDITS.md` |
| `brand-shop/media` | 온결 | `../scent/CREDITS.md` |
| `manufacturing/media` | 반듯상자 | `../factory-box/CREDITS.md` |
| `home-service/media` | 해뜰이사 | `../service-move/CREDITS.md` |
| `3d/media` | 메인 화면의 건물, 손톱달네일, 밤의 정원 | `../hub/CREDITS.md`와 위 데모 |
| `media` | 위 데모와 반듯상자 | 위와 같음, `../factory-box/CREDITS.md` |

`nail/media/nail-tip-flower.webp`, `brand-shop/media/one-scene-for-one-scent.webp`, `many-products.webp`, `pink-silk.webp`는 데모에 쓰려고 직접 만든 3D 그림을 다시 잘라 쓴 것입니다. `3d/media/main-without-webgl.webp`는 3D를 끈 브라우저로 메인 화면을 연 사진입니다.

`3d/media/folding-box.webp`는 `3d/page.js`가 그린 상자를 저장한 것입니다. `3d/media/before-*.webp`, `after-*.webp`는 공개 주소의 메인 화면을 처음 여는 상태로 기록한 사진입니다.

`manufacturing/media/hero*`, `paper-town-*`, `board-edges*`, `flat-packed-boxes*`, `blue-dieline*`, `hundred-boxes*`는 반듯상자 데모에 쓰려고 직접 만든 3D 그림을 다시 다듬은 것입니다. 첫 화면의 달과 별은 그 그림에서 떼어 흔들리게 했습니다. `box/`의 연속 사진과 `numbers.json`은 데모의 견적 화면을 한 칸씩 움직이며 찍고 적은 것이고, 수량별 막대그림은 데모의 예시 단가로 계산해 그렸습니다.

`home-service/media`의 하늘, 양탄자, 방, 마룻바닥, 트럭은 해뜰이사 데모에 쓰려고 직접 만든 3D 그림입니다. `load/`의 연속 사진과 `frames.json`은 데모의 짐 싣기 화면에 짐을 하나씩 더하며 찍고 적은 것이고, 사다리와 짐판은 데모의 사다리차 모형을 따로 그린 것입니다. 달 그림은 데모와 같은 달 사진으로 만들었으며 출처는 `../service-move/CREDITS.md`에 있습니다. 첫 화면의 해는 CSS로 그렸습니다.

## 글꼴
모두 SIL Open Font License 1.1이며, 페이지에서 쓰는 글자만 남긴 부분 글꼴입니다.

| 쓰인 곳 | 글꼴 |
|---|---|
| 업종별 예시, 3D | Hahmlet, SUIT |
| 펜션·숙소 | 마루 부리, Pretendard |
| 식당·바 | Diphylleia, Pretendard |
| 네일샵 | Orbit, SUIT |
| 동물병원 | Jua, Gowun Dodum |
| 향수 브랜드 | Grandiflora One, Gowun Batang |
| 제조업 | Do Hyeon, Noto Sans KR |
| 이사업체 | Dongle, Wanted Sans |
| 업종별 예시의 가게 이름 | 마루 부리, Orbit, Jua, Diphylleia, Grandiflora One, Do Hyeon, Dongle |

## 코드
Lenis (MIT, `vendor/lenis`), three.js (MIT, `vendor/three`). three.js는 3D 페이지에서 단추를 눌렀을 때만 내려받습니다.
