
async function loadDetail() {
  const detail = document.getElementById("detail");
  const id = getParam("id");
  if (!id) {
    setState(detail, "error", "영화 번호가 없습니다. 보드에서 영화를 선택해 주세요.");
    return;
  }
  setState(detail, "loading", "영화 정보를 불러오는 중입니다.");
  try {
    const data = await fetchJSON(tmdbUrl("movie/" + id));
    const movie = toMovie(data);
    const poster = movie.poster
      ? `<img class="poster" src="${posterUrl(movie.poster, "w342")}" alt="${escapeHTML(movie.title)} 포스터">`
      : `<div class="poster-fallback">${escapeHTML((movie.title || "?").slice(0,1))}</div>`;
    detail.innerHTML = `${poster}<div class="info">
      <h1>${escapeHTML(movie.title)}</h1>
      <p>${escapeHTML(data.tagline || "")}</p>
      <p>장르: ${escapeHTML((data.genres || []).map(g => g.name).join(", ") || "정보 없음")}</p>
      <p>상영시간: ${data.runtime ? data.runtime + "분" : "정보 없음"}</p>
      <p>개봉일: ${escapeHTML(data.release_date || "정보 없음")}</p>
      <p>평점: ${movie.rating ? movie.rating.toFixed(1) : "평점 없음"}</p>
      <p>${escapeHTML(data.overview || "줄거리 정보가 없습니다.")}</p>
    </div>`;
    setState(detail, "done", "");
    document.title = movie.title;
  } catch (err) {
    setState(detail, "error", "영화 정보를 불러오지 못했습니다(" + err.message + ")");
  }
}
loadDetail();
