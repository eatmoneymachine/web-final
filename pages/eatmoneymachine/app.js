
const kakaoKey = getKey("KAKAO_REST_API_KEY");
let selectedTheater = null;
let foodItems = [];
let foodFilter = "all";
let currentFoodCategory = "FD6";

function kakaoHeaders() {
  return { Authorization: "KakaoAK " + kakaoKey };
}
async function searchTheaters() {
  const box = document.getElementById("theaterResults");
  const query = document.getElementById("theaterQuery").value.trim();
  if (!kakaoKey) { setState(box, "error", "pages/eatmoneymachine/keys.js에 KAKAO_REST_API_KEY를 입력하세요."); return; }
  if (!query) { setState(box, "error", "영화관 이름을 입력하세요."); return; }
  setState(box, "loading", "영화관을 검색하는 중입니다.");
  try {
    const url = "https://dapi.kakao.com/v2/local/search/keyword.json?query=" + encodeURIComponent(query) + "&size=10";
    const data = await fetchJSONWithHeaders(url, kakaoHeaders());
    renderTheaters(data.documents || []);
  } catch (err) { setState(box, "error", "영화관 검색 실패: " + err.message); }
}
async function fetchJSONWithHeaders(url, headers) {
  const response = await fetch(url, { headers: headers });
  const data = await response.json();
  if (!response.ok) throw new Error(data.message || ("HTTP " + response.status));
  return data;
}
function renderTheaters(items) {
  const box = document.getElementById("theaterResults");
  box.innerHTML = "";
  if (!items.length) { setState(box, "empty", "검색 결과가 없습니다."); return; }
  setState(box, "done", "");
  items.forEach(function (place, index) {
    const article = document.createElement("article");
    const title = document.createElement("strong");
    title.textContent = place.place_name;
    const address = document.createElement("p");
    address.textContent = place.road_address_name || place.address_name || "";
    const button = document.createElement("button");
    button.type = "button"; button.textContent = "이 영화관 선택";
    button.addEventListener("click", function () { chooseTheater(place); });
    article.append(title, address, button);
    box.appendChild(article);
  });
}
function chooseTheater(place) {
  selectedTheater = place;
  document.getElementById("foodArea").hidden = false;
  document.getElementById("selectedTheater").textContent = place.place_name + " 주변 음식점 (500m)";
  loadFood("FD6");
}
async function loadFood(categoryCode) {
  const box = document.getElementById("foodResults");
  if (!selectedTheater) return;
  setState(box, "loading", "주변 음식점을 불러오는 중입니다.");
  try {
    const params = new URLSearchParams({
      category_group_code: categoryCode,
      x: selectedTheater.x, y: selectedTheater.y,
      radius: "500", sort: "distance", size: "15"
    });
    const data = await fetchJSONWithHeaders("https://dapi.kakao.com/v2/local/search/category.json?" + params.toString(), kakaoHeaders());
    currentFoodCategory = categoryCode;
    foodItems = data.documents || [];
    renderFood();
  } catch (err) { setState(box, "error", "음식점 검색 실패: " + err.message); }
}
function classifyFood(place) {
  const category = place.category_name || "";
  if (category.includes("한식")) return "한식";
  if (category.includes("중식") || category.includes("중국")) return "중식";
  if (category.includes("일식") || category.includes("일본")) return "일식";
  if (category.includes("양식") || category.includes("이탈리안") || category.includes("패밀리레스토랑")) return "양식";
  if (category.includes("분식")) return "분식";
  return "기타";
}
function renderFood() {
  const box = document.getElementById("foodResults");
  const list = foodItems.filter(function (place) {
    return foodFilter === "all" || foodFilter === "cafe" || classifyFood(place) === foodFilter;
  });
  box.innerHTML = "";
  if (!list.length) { setState(box, "empty", "조건에 맞는 음식점이 없습니다."); return; }
  setState(box, "done", "");
  list.forEach(function (place) {
    const article = document.createElement("article");
    const name = document.createElement("strong"); name.textContent = place.place_name;
    const category = document.createElement("p"); category.textContent = place.category_name || "분류 정보 없음";
    const address = document.createElement("p"); address.textContent = place.road_address_name || place.address_name || "";
    const distance = document.createElement("p"); distance.textContent = (place.distance || "-") + "m";
    const link = document.createElement("a"); link.href = place.place_url; link.target = "_blank"; link.rel = "noopener"; link.textContent = "장소 정보";
    article.append(name, category, address, distance, link);
    box.appendChild(article);
  });
}
document.getElementById("searchTheater").addEventListener("click", searchTheaters);
document.getElementById("theaterQuery").addEventListener("keydown", function (e) { if (e.key === "Enter") searchTheaters(); });
document.querySelector(".filters").addEventListener("click", function (e) {
  const button = e.target.closest("button[data-food]");
  if (!button) return;
  foodFilter = button.dataset.food;
  if (foodFilter === "cafe") { if (currentFoodCategory !== "CE7") loadFood("CE7"); else renderFood(); return; }
  if (selectedTheater && currentFoodCategory !== "FD6") loadFood("FD6");
  else renderFood();
});
