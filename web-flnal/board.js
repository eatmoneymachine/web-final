
let currentMovies = [];
let currentSort = "popular";

async function loadMovies(query = "") {
  const board = document.getElementById("board");
  setState(board, "loading", "영화 목록을 불러오는 중입니다.");
  try {
    const path = query ? "search/movie" : "movie/now_playing";
    const params = query ? { query: query, region: "KR" } : { region: "KR" };
    const data = await fetchJSON(tmdbUrl(path, params));
    currentMovies = (data.results || []).map(toMovie);
    renderMovies();
  } catch (err) {
    setState(board, "error", "영화 목록을 불러오지 못했습니다(" + err.message + ")");
  }
}

function renderMovies() {
  const board = document.getElementById("board");
  const list = currentMovies.slice();
  if (currentSort === "rating") list.sort((a, b) => b.rating - a.rating);
  if (currentSort === "date") list.sort((a, b) => (b.year || "").localeCompare(a.year || ""));
  if (currentSort === "popular") list.sort((a, b) => b.popularity - a.popularity);
  const liked = loadLiked();
  let html = "";
  for (const m of list) {
    const poster = m.poster
      ? `<img class="poster" src="${posterUrl(m.poster, "w342")}" alt="${escapeHTML(m.title)} 포스터">`
      : `<div class="poster-fallback">${escapeHTML((m.title || "?").slice(0,1))}</div>`;
    const rating = m.rating > 0 ? m.rating.toFixed(1) : "평점 없음";
    html += `<article class="card">
      <a href="detail.html?id=${m.id}">${poster}<span class="badge">${rating}</span>
      <h2>${escapeHTML(m.title)}</h2><p class="year">${escapeHTML(m.year || "개봉일 미정")}</p></a>
      <button type="button" class="like-button" data-id="${m.id}">${liked.includes(m.id) ? "♥ 찜 취소" : "♡ 찜하기"}</button>
    </article>`;
  }
  board.innerHTML = html;
  document.getElementById("count").textContent = String(list.length);
  document.getElementById("likeCount").textContent = String(liked.length);
  if (!list.length) setState(board, "empty", "조건에 맞는 영화가 없습니다.");
  else setState(board, "done", "");
}

document.getElementById("q").addEventListener("keydown", function (e) {
  if (e.key === "Enter") loadMovies(this.value.trim());
});
document.getElementById("sort").addEventListener("change", function () {
  currentSort = this.value;
  renderMovies();
});
document.getElementById("board").addEventListener("click", function (e) {
  const button = e.target.closest(".like-button");
  if (!button) return;
  const id = Number(button.dataset.id);
  const liked = loadLiked();
  const next = liked.includes(id) ? liked.filter(x => x !== id) : liked.concat(id);
  saveLiked(next);
  renderMovies();
});
document.getElementById("clearLikes").addEventListener("click", function () {
  saveLiked([]);
  renderMovies();
});
loadMovies();
