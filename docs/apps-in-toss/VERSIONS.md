# 할인 주유소 지도 앱인토스 버전 기록

## 20270102-1 업데이트 후보 (가는 길 포함, 콘솔 등록 전)

- 파일: `platforms/apps-in-toss/generated/toss-update-20270102/fuel-deals-map-20270102-1.ait` · SHA-256 `630a3b3c894c73cf7e2b4ffc9f8e8391e937d326d2a0670ceb5151bf1888f807`
- 20270101-1에 '가는 길 주유소 찾기'와 상세의 '들렀다 가기'를 더했다. 2026-11까지 시험 기능이라 제외했으나 사용자 결정으로 포함해 검토를 받는다.
- 검토에서 이 기능이 문제되면 기능이 없는 콘솔 `20270101-6`을 대신 제출한다.
- 좌표가 OSRM에 전달된다는 안내를 찾기 버튼 위에 항상 표시한다. 네이버 내비 앱 주소(`nmap://`)는 토스 안에서 확인되지 않아 빼고 카카오맵 웹 길찾기만 연다.
- 확인: `localhost:8080`에서 실제 카카오맵으로 경로·추천·지도 표시, 들렀다 가기, 위치 거절, OSRM 장애 시 직선거리 추천. 토스 앱 안 동작은 미확인이다.

## 20270101-1 업데이트 후보 (콘솔 20270101-6)

- 상태: 2027-01-01 23:44 KST 콘솔 등록, 빌드 완료. 휴대폰 시험, 검토 요청, 출시는 아직이다.

- 파일: `platforms/apps-in-toss/generated/toss-update-20270101/fuel-deals-map-20270101-1.ait` · SHA-256 `cec214c47b95111fbb96d9199bd02aa3e9d0d25fb14cc359e7d280e567fc6bda`
- 현재 출시본은 콘솔 `20261110-5`(2026-11-12 출시)다. 그 소스는 저장소에 없고 옛 작업본 `gwangju-gas-map-pin-visibility`에만 있어 이번에 옮겼다.
- 포함: 2026-12-29~2027-01-01 유가, 웹 `8d0b1c4`·`a091b8b`의 위치 교정과 화면 정리, 출시본의 카카오맵 길찾기·네이버지도·주소 복사.
- 바뀐 점: 네이버지도는 좌표로 연다. 좌표가 없는 주유소는 이름·주소 검색으로 연다.
- 가격 자동 갱신: 앱을 열 때 공개 저장소의 `output/gas_prices.json`을 읽는다. 기준일이 3일을 넘은 가격은 숨긴다. 읽지 못하면 내장 가격에도 같은 규칙을 적용한다.
- 제외: 가는 길 추천, 제보, 방문 통계는 기존 토스 빌드 방침대로 뺐다.
- 검사: 토스 JS 7개, Python 8개, 번들 검사 11개, 웹 JS 140개 통과. 393px 화면에서 목록·상세·링크 확인. 지도 표시와 토스 앱 안 동작은 미확인이다.

아래 `generated/` 링크의 이전 파일은 옛 작업본에 보관돼 있다.

**모바일 상세 개선판의 콘솔 테스트 버전은 20261110-5입니다.** 등록에 사용한 로컬 파일은 `fuel-deals-map-20261110-1.ait`입니다.

- [20261109-2 업로드 번들](../../platforms/apps-in-toss/generated/toss-update-20261109/web-directions-02/fuel-deals-map-20261109-2.ait)
- [20261109-2 모바일 상세 화면](../../platforms/apps-in-toss/generated/toss-update-20261109/web-directions-02/mobile-station-detail.png)
- [20261109-2 번들 검수 기록](../../platforms/apps-in-toss/generated/toss-update-20261109/web-directions-02/artifact-audit.json)
- [20261109-1 토스용 패키지](../../platforms/apps-in-toss/generated/toss-update-20261109/fuel-deals-map-brand-kit-20261109-1.zip)
- [앱인토스 앱 출시 화면](https://apps-in-toss.toss.im/workspace/105239/mini-app/onnuri-fuel-map/app-build)

새 표시 이름은 **할인 주유소 지도**, 영문은 **Fuel Deals Map**, 부제는 **상품권 사용처와 주유 가격**이다. 기존 앱의 내부 ID는 `onnuri-fuel-map`이다.

## 토스 콘솔에서 확인한 상태

2026-11-10 KST에 앱의 버전 목록을 확인했다. 콘솔의 버전 번호와 로컬 파일의 번호를 따로 기록한다.

| 콘솔 버전 | 상태 | 확인 내용 |
| --- | --- | --- |
| 20270101-6 | 등록됨, 시험 전 | 유가 자동 갱신판 `fuel-deals-map-20270101-1.ait` 등록 및 빌드 완료 |
| 20261110-5 | 현재 출시됨 (2026-11-12) | 모바일 상세 개선판 `fuel-deals-map-20261110-1.ait` 등록 및 빌드 완료. 테스트 버튼 활성 확인 |
| 20261109-4 | 검토 필요 | 웹 길찾기판 `fuel-deals-map-20261109-2.ait` 등록 및 빌드 완료. 콘솔에서 테스트 QR 확인 |
| 20261103-1 | 이전 출시본 | 2026-11-04 11:20 KST에 출시 |
| 20261108-3 | 요청 취소됨 | 로컬에 보관된 동명 후보와 동일한 파일인지는 미확인 |
| 20261107-2 | 검토 필요 | 2026-11-07에 생성. 아래 로컬 후보와 동일한 파일인지는 미확인 |

## 로컬 업로드 후보

| 후보 번호 | 당시 이름과 디자인 | 정확한 업로드 파일 | 사용 구분 |
| --- | --- | --- | --- |
| 20261110-1 | 할인 주유소 지도 · 모바일 상세 정리. 카카오맵 길찾기와 네이버지도 검색을 한 줄에 표시 | [fuel-deals-map-20261110-1.ait](../../platforms/apps-in-toss/generated/toss-update-20261110/station-detail-01/fuel-deals-map-20261110-1.ait) | 콘솔 **20261110-5**로 테스트 등록 |
| 20261109-3 | 할인 주유소 지도 · 네이버 장소 검색 추가 | [fuel-deals-map-20261109-3.ait](../../platforms/apps-in-toss/generated/toss-update-20261109/naver-search-03/fuel-deals-map-20261109-3.ait) | 로컬 테스트 후보 |
| 20261109-2 | **할인 주유소 지도 · 웹 길찾기판**. 카카오맵 웹 길찾기에 도착지 입력 | [fuel-deals-map-20261109-2.ait](../../platforms/apps-in-toss/generated/toss-update-20261109/web-directions-02/fuel-deals-map-20261109-2.ait) | 콘솔 **20261109-4**로 테스트 등록 |
| 20261109-1 | 할인 주유소 지도 · 상세 개선판. 지도에서 보기, 한 줄 주소 복사 | [fuel-deals-map-20261109-1.ait](../../platforms/apps-in-toss/generated/toss-update-20261109/detail-01/fuel-deals-map-20261109-1.ait) | 이전 후보 보관 |
| 20261108-4 | 할인 주유소 지도 · 남색 그라데이션판. 주황 핀, 흰 주유기, 분리된 할인 배지 | [fuel-deals-map-20261108-4.ait](../../platforms/apps-in-toss/generated/toss-update-20261108/brand-kit-04/fuel-deals-map-20261108-4.ait) | 주소 복사만 제공한 이전 후보 |
| 20261108-3 | 할인 주유소 지도 · 크림색판. 주유기와 핀을 합친 로고, 화면 안의 % 표시 | [fuel-deals-map-20261108-3.ait](../../platforms/apps-in-toss/generated/toss-update-20261108/brand-kit-03/fuel-deals-map-20261108-3.ait) | 이전 디자인 보관 |
| 20261108-2 | 할인 주유소 지도 · 이름 변경판. 크림색 배경의 주황 핀과 별도 할인 배지 | [fuel-deals-map-20261108-2.ait](../../platforms/apps-in-toss/generated/toss-update-20261108/fuel-deals-map-20261108-2.ait) | 이전 디자인 보관 |
| 20261108-1 | 온누리 주유소 지도 · 전국 시·군·구 경계 추가판 | [onnuri-fuel-map-20261108-1.ait](../../platforms/apps-in-toss/generated/toss-update-20261108/onnuri-fuel-map-20261108-1.ait) | 이름 변경 전 후보 보관 |
| 20261106-1 | 온누리 주유소 지도 · 주황 팔레트와 전국 기본 지도 후보 | [당시 준비 기록](UPDATE_PREPARATION_20261106.md) | 이력 참고 |

20261109-1 번들 SHA-256은 `964aaeea829dd2476236ab430560082492eb13668f5a8603038dd127d16d2ec4`이다. 이전 20261108-4는 [당시 브랜드 패키지](../../platforms/apps-in-toss/generated/toss-update-20261108/fuel-deals-map-brand-kit-20261108-4.zip)와 SHA-256 `84fd793cd0da453f630dd8d13e371e2b39354e254dba203a39ce00f9192c7b2a`로 식별한다.

## 20261110-1 모바일 상세 검수

유가가 없는 지점의 빈 가격 카드와 상시 안내 두 줄을 제거했다. 가맹 확인일, 있는 유가, 주소 복사는 표시한다. 320px·393px 모바일 모의 화면에서 버튼 배치와 터치 시 각각의 지도 링크 전달을 확인했다. 상세 캡처는 지도 없이 검색 목록에서 열린 화면이다. [스크린샷](../../platforms/apps-in-toss/generated/toss-update-20261110/station-detail-01/mobile-station-detail.png) · [번들 검수](../../platforms/apps-in-toss/generated/toss-update-20261110/station-detail-01/artifact-audit.json)

## 20261109-3 네이버 장소 검색 검수

- 주유소 상세의 ‘네이버지도에서 검색’은 선택한 지점의 이름·주소가 담긴 HTTPS 검색 링크를 연다. 카카오맵 웹 길찾기와 주소 복사는 기존 동작을 유지한다.
- iPhone 320px·Android 393px 모의 화면에서 버튼 노출, 이름·주소 전달, 키보드·터치, 외부 URL 열기 실패 시 주소 복사를 확인했다. 네이버 검색 결과 로딩은 시간 초과였고 토스 실기기는 미검증이다. [번들 검수](../../platforms/apps-in-toss/generated/toss-update-20261109/naver-search-03/artifact-audit.json)

## 20261109-2 웹 길찾기 검수

- ‘웹에서 길찾기’에서 해당 주유소 이름과 좌표를 카카오맵의 HTTPS 링크에 전달한다. ‘설치없이 지도보기’를 선택하면 도착지가 입력되며 출발지는 카카오맵에서 선택한다. ‘지도에서 보기’와 ‘주소 복사’는 상세에서 함께 제공한다. [카카오맵 길찾기 링크](https://apis.map.kakao.com/web/guide/#routeurl) · [토스 URL 열기](https://developers-apps-in-toss.toss.im/documentation/sdk/domains-api/device/device.openurl)
- 최종 번들의 안드로이드·아이폰 모의 브라우저에서 참좋은셀프주유소의 도착지 입력과 상세 복귀를 확인했다. PC에서 외부 링크 열기 실패를 모의해 복구 안내와 주소 복사를 확인했다. 지도 로딩이 실패한 경우의 상세, 위치 미확인 지점, 320px 버튼 배치도 확인했다.
- 번들 SHA-256은 `c8a4c4261d659b79a5c1955ca7434f768beb1997d6c31a917c9cc1702f07da96`이다. 콘솔 버전 `20261109-4` 빌드 완료와 테스트 QR을 확인했다. 실제 토스 앱에서 웹 열기와 상세 화면 복귀를 확인할 차례다.

## 2026-11-09 상세 동작 비교와 검수

- ‘참좋은셀프주유소’를 같은 조건으로 열었을 때 공개 웹은 PC·모바일 브라우저 모두 ‘길찾기’와 ‘주소 복사’가 보였다. 보관된 토스 후보 20261108-4는 두 화면 크기 모두 ‘주소 복사’만 보였다. 토스 빌드에서 웹 길찾기 기능을 제외했기 때문이다.
- 공개 웹의 카카오 길찾기 연결은 Android·iPhone 모의 환경에서 앱 설치 안내로 이어졌다. 새 토스 후보는 내장 지도에서 해당 위치를 보여주고, 지도 앱에 붙여넣을 도로명 주소만 복사한다. 지도를 불러오지 못하면 주소 복사로 이어지며, 복사가 거절되면 길게 눌러 복사하도록 안내한다. [앱인토스 서비스 오픈 정책](https://developers-apps-in-toss.toss.im/intro/guide) · [카카오맵 길찾기 연결](https://apis.map.kakao.com/web/guide/#routeurl)
- 최종 번들로 PC 1280px, Android 모의 393px, 모바일 모의 320px에서 검색→상세→지도 위치 확인, 버튼 크기, 복사·복사 실패·지도 로딩 실패를 검사했다. 플랫폼 검사 11개와 번들 검사 11개가 통과했다. 토스 콘솔 업로드와 실기기 QR 검수는 아직이다.

새 후보는 날짜와 순번을 파일명에 넣고 이전 파일을 덮어쓰지 않는다. 콘솔에 등록하면 로컬 파일명과 콘솔에 나타난 번호를 연결해 기록한다. 상태는 준비, 등록, 검토, 출시를 구분해 갱신한다.
