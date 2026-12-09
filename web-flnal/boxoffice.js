
async function loadBoxOffice() {
  const list = document.getElementById("boxoffice");
  setState(list, "loading", "어제 박스오피스를 불러오는 중입니다.");
  try {
    const data = await fetchJSON(kobisUrl("boxoffice/searchDailyBoxOfficeList", { targetDt: yesterday() }));
    const movies = data.boxOfficeResult.dailyBoxOfficeList || [];
    setState(list, "done", "");
    await renderBoxOffice(movies);
  } catch (err) {
    setState(list, "error", "박스오피스를 불러오지 못했습니다(" + err.message + ")");
  }
}
async function renderBoxOffice(movies) {
  const list = document.getElementById("boxoffice");
  let html = "";
  for (const m of movies) {
    let poster = `<div class="poster-fallback">${escapeHTML((m.movieNm || "?").slice(0,1))}</div>`;
    try {
      const found = await fetchJSON(tmdbUrl("search/movie", { query: m.movieNm }));
      const year = (m.openDt || "").slice(0,4);
      const match = (found.results || []).find(x => x.poster_path &&
        (!year || !x.release_date || x.release_date.slice(0,4) === year));
      if (match) poster = `<img class="poster" src="${posterUrl(match.poster_path, "w342")}" alt="${escapeHTML(m.movieNm)} 포스터">`;
    } catch (err) {  }
    html += `<li class="bo-item">
      <span class="bo-rank">${escapeHTML(m.rank)}</span>
      <div class="bo-poster">${poster}</div>
      <div class="bo-info"><h2>${escapeHTML(m.movieNm)}</h2>
      <p>개봉 ${escapeHTML((m.openDt || "").trim() || "정보 없음")}</p>
      <p>누적 관객 ${formatNumber(m.audiAcc)}명 (어제 ${formatNumber(m.audiCnt)}명)</p>
      <p class="bo-change">순위 변동 ${changeText(m)}</p></div>
    </li>`;
  }
  list.innerHTML = html;
  if (!movies.length) setState(list, "empty", "어제 박스오피스 자료가 없습니다.");
}
function formatNumber(n) { return Number(n).toLocaleString("ko-KR"); }
function changeText(m) {
  if (m.rankOldAndNew === "NEW") return "NEW";
  const n = Number(m.rankInten);
  if (n > 0) return "▲ " + n;
  if (n < 0) return "▼ " + (-n);
  return "-";
}
loadBoxOffice();
