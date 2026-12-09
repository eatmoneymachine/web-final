# MOVIE FOOD MAP
- 한 줄 소개: 영화를 관람할 영화관을 검색하고 주변 500m 음식점을 음식 종류별로 찾는 페이지
- 만든 사람: eatmoneymachine

## 쓰는 API
| API 이름 | 제공기관 | 대표 요청 주소(키 자리는 KEY) | 키 이름 |
|---|---|---|---|
| 로컬 키워드 장소 검색 | 카카오 | https://dapi.kakao.com/v2/local/search/keyword.json?query=검색어 | KAKAO_REST_API_KEY |
| 로컬 카테고리 장소 검색 | 카카오 | https://dapi.kakao.com/v2/local/search/category.json?category_group_code=FD6&x=경도&y=위도&radius=500 | KAKAO_REST_API_KEY |

## 기능
- 영화관 이름 검색 후 결과에서 직접 선택
- 선택한 영화관 좌표 기준 500m 음식점 검색
- 음식 종류별 필터 및 목록 표시(지도 미사용)
- 카페는 CE7 카테고리로 별도 검색

## 키 입력 위치
이 폴더의 keys.js에서 KAKAO_REST_API_KEY의 빈 문자열 안에 카카오 REST API 키를 입력합니다.
