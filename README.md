# MOVIE FOOD MAP
- 한 줄 소개: 영화 정보를 확인하고 영화관 주변 500m 음식점을 검색하는 영화 연계 사이트
- 만든 사람: eatmoneymachine
- 사이트 주소: https://내아이디.github.io/web-final/
- 저장소 주소: https://github.com/내아이디/web-final

## 페이지
| 페이지 | 파일 | 보여 주는 것 |
|---|---|---|
| 보드 | index.html, board.js, board.css | TMDB 상영 중 영화, 검색, 정렬, 찜 |
| 박스오피스 | boxoffice.html, boxoffice.js, boxoffice.css | KOBIS 일일 박스오피스와 TMDB 포스터 |
| 상세 | detail.html, detail.js, detail.css | 영화 상세 정보 |
| 플러스원 | pages/eatmoneymachine/ | 영화관 주변 500m 음식점 검색 |

## 키 입력 위치
- 루트 keys.js: TMDB_KEY와 KOBIS_KEY
- pages/eatmoneymachine/keys.js: KAKAO_REST_API_KEY
- 실제 키는 이 파일들에만 입력하고 JavaScript 로직 파일에는 직접 적지 않습니다.
- GitHub Pages는 브라우저에서 키를 사용하므로 저장소에서 키가 공개됩니다. 교육용 키만 사용하세요.

## 사용 API
| API | 제공기관 | 용도 |
|---|---|---|
| TMDB | The Movie Database | 영화 목록, 검색, 상세, 포스터 |
| KOBIS | 영화진흥위원회 | 일일 박스오피스 |
| Kakao Local | 카카오 | 영화관 키워드 검색, 음식점 카테고리 검색 |

## 생성형 AI 사용 내역
- 2026-12-09: 프로젝트 기능 구현 및 코드 작성 지원을 받음. 결과물을 검토하고 API 키를 직접 입력해야 함.
