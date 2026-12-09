function getKey(name) {
  try {
    if (typeof KEYS !== "undefined" && KEYS[name]) {
      return String(KEYS[name]).trim();
    }
  } catch (err) {
  }
  return "";
}
function tmdbUrl(path, params) {
  const query = new URLSearchParams();
  query.set("api_key", getKey("TMDB_KEY"));
  query.set("language", "ko-KR");
  for (const name in params) {
    query.set(name, params[name]);     // 한글, 띄어쓰기, & 같은 값의 인코딩은 여기서 함
  }
  return "https://api.themoviedb.org/3/" + path + "?" + query.toString();
}
function kobisUrl(path, params) {
  const query = new URLSearchParams();
  query.set("key", getKey("KOBIS_KEY"));
  for (const name in params) {
    query.set(name, params[name]);
  }
  return "https://www.kobis.or.kr/kobisopenapi/webservice/rest/" + path + ".json?" + query.toString();
}
function yesterday() {
  const d = new Date();
  d.setDate(d.getDate() - 1);
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return String(d.getFullYear()) + month + day;
}
async function fetchJSON(url) {
  let data;
  let ok = true;
  let status = 200;
  const sampleTmdb = url.startsWith("https://api.themoviedb.org/") && isSampleMode("tmdb") && typeof sampleTMDB === "function";
  const sampleKobis = url.startsWith("https://www.kobis.or.kr/") && isSampleMode("kobis") && typeof sampleKOBIS === "function";
  if (sampleTmdb || sampleKobis) {
    await new Promise(function (resolve) { setTimeout(resolve, 300); });
    if (sampleTmdb) {
      data = sampleTMDB(url);
    } else {
      data = sampleKOBIS(url);
    }
  } else {
    let res;
    try {
      res = await fetch(url);
    } catch (err) {
      throw new Error("연결 실패: " + err.message);     // 인터넷이 끊겼거나 CORS로 막힘
    }
    ok = res.ok;
    status = res.status;
    const text = await res.text();
    if (text.trim().startsWith("<")) {
      const doc = new DOMParser().parseFromString(text, "text/xml");
      throw new Error("XML로 왔습니다: " + (xmlError(doc) || "주소에 JSON을 달라는 값(_type=json 등)이 있는지 확인하세요"));
    }
    try {
      data = JSON.parse(text);
    } catch (err) {
      const start = text.trim().slice(0, 40);            // 무엇이 왔는지 앞부분만 보여 줌
      throw new Error("JSON이 아닌 응답입니다" + (start ? ": " + start : ""));
    }
  }
  if (data && data.success === false) {
    throw new Error(data.status_message || "TMDB 오류 " + data.status_code);
  }
  if (data && data.faultInfo) {
    throw new Error(data.faultInfo.message || "KOBIS 오류");
  }
  if (data && data.OpenAPI_ServiceResponse) {
    const head = data.OpenAPI_ServiceResponse.cmmMsgHeader || {};
    throw new Error(head.returnAuthMsg || head.errMsg || "공공데이터포털 오류");
  }
  if (!ok) {
    throw new Error("응답 오류 " + status);
  }
  return data;
}
async function fetchXML(url, tag) {
  if (!tag) {
    tag = "item";
  }
  let res;
  try {
    res = await fetch(url);
  } catch (err) {
    throw new Error("연결 실패: " + err.message);
  }
  const text = await res.text();
  if (!text.trim().startsWith("<")) {
    throw new Error("XML이 아닌 응답입니다(JSON이면 fetchJSON을 씁니다)");
  }
  const doc = new DOMParser().parseFromString(text, "text/xml");
  if (doc.querySelector("parsererror")) {
    throw new Error("XML을 읽지 못했습니다(주소를 확인하세요)");
  }
  const reason = xmlError(doc);
  if (reason) {
    throw new Error(reason);           // 예: SERVICE_KEY_IS_NOT_REGISTERED_ERROR
  }
  if (!res.ok) {
    throw new Error("응답 오류 " + res.status);
  }
  return [...doc.querySelectorAll(tag)].map(function (el) {
    const obj = {};
    for (const child of el.children) {
      obj[child.tagName] = child.textContent.trim();
    }
    return obj;
  });
}
function xmlError(doc) {
  const code = doc.querySelector("resultCode");
  if (code && code.textContent.trim() !== "" && Number(code.textContent) === 0) {
    return "";                         // resultCode가 0으로만 된 값(00, 0000)이면 정상
  }
  for (const name of ["returnAuthMsg", "errMsg", "resultMsg"]) {
    const el = doc.querySelector(name);
    if (el && el.textContent.trim() !== "") {
      return el.textContent.trim();
    }
  }
  return "";
}
function toMovie(r) {
  const date = r.release_date || "";
  return {
    id: r.id,
    title: r.title,
    year: Number(date.slice(0, 4)),    // 개봉 연도 숫자(개봉일이 없으면 0)
    date: date,
    rating: Math.round(r.vote_average * 10) / 10,   // 평가가 하나도 없으면 0
    audience: 0,
    poster: r.poster_path || null,
    type: "tmdb",
    rank: null,
    overview: r.overview || "줄거리 정보가 없습니다."
  };
}
function posterUrl(path, size) {
  return "https://image.tmdb.org/t/p/" + size + path;
}
function setState(el, kind, message) {
  let msg = el.previousElementSibling;
  if (!msg || !msg.classList.contains("state-msg")) {
    msg = document.createElement("p");
    msg.setAttribute("role", "status");
    msg.setAttribute("aria-live", "polite");
    el.before(msg);
  }
  msg.className = "state-msg";
  if (kind === "done") {
    msg.textContent = "";
    msg.hidden = true;
  } else {
    msg.classList.add("is-" + kind);   // is-loading, is-empty, is-error(색은 common.css)
    msg.textContent = message;
    msg.hidden = false;
  }
  el.dataset.state = kind;
}
function escapeHTML(s) {
  return String(s)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}
function getParam(name) {
  return new URLSearchParams(location.search).get(name);
}
function loadLiked() {
  try {
    const list = JSON.parse(localStorage.getItem("final-liked") || "[]");
    return Array.isArray(list) ? list : [];
  } catch (err) {
    return [];                         // 저장값이 깨졌으면 빈 배열로 시작
  }
}
function saveLiked(list) {
  localStorage.setItem("final-liked", JSON.stringify(list));
}
function isSampleMode(kind) {
  let name = "TMDB_KEY";
  if (kind === "kobis") {
    name = "KOBIS_KEY";
  }
  return getKey(name) === "" || getParam("sample") === "1";
}
function hasConfig() {
  try {
    return typeof CONFIG === "object" && CONFIG !== null;
  } catch (err) {
    return false;                      // 값에 따옴표가 빠지면 CONFIG를 만들다 멈춰 읽기만 해도 오류
  }
}
function keysState() {
  try {
    if (typeof KEYS !== "undefined") {
      return "ok";
    }
  } catch (err) {
    return "broken";                   // 값에 따옴표가 빠지면 KEYS를 만들다 멈춰 읽기만 해도 오류
  }
  const found = performance.getEntriesByType("resource").filter(function (e) {
    return e.name.endsWith("/keys.js");
  });
  if (found.length > 0 && found[0].responseStatus === 200) {
    return "broken";
  }
  return "missing";
}
function rootPath() {
  const script = document.querySelector('script[src$="common.js"]');
  if (!script) {
    return "";
  }
  const src = script.getAttribute("src");
  return src.slice(0, src.length - "common.js".length);
}
function renderLayout() {
  if (!hasConfig()) {
    document.body.insertAdjacentHTML("afterbegin",
      '<p class="state-msg is-error">config.js를 읽지 못했습니다. config.js의 쉼표와 따옴표를 확인하세요(F12 Console의 첫 빨간 줄).</p>');
    return;
  }
  const root = rootPath();
  const myId = String(CONFIG.MY_ID || "").trim().toLowerCase();   // 폴더 이름은 아이디 소문자
  const parts = location.pathname.split("/");
  let here = parts[parts.length - 1] || "index.html";
  if (root !== "") {
    here = "pages/" + parts[parts.length - 2] + "/" + here;
  }
  const menu = [
    { href: "index.html", name: "보드" },
    { href: "boxoffice.html", name: "박스오피스" },
    { href: "pages/" + myId + "/index.html", name: "내 플러스원" },
    { href: "pages.html", name: "동료 페이지" },
    { href: "about.html", name: "고지" }
  ];
  let items = "";
  for (const m of menu) {
    if (m.name === "내 플러스원" && myId === "") {
      continue;                        // MY_ID가 비어 있으면 메뉴에서 뺌
    }
    const current = m.href === here ? ' aria-current="page"' : "";
    items += `<li><a href="${escapeHTML(root + m.href)}"${current}>${m.name}</a></li>`;
  }
  const header = document.getElementById("site-header");
  if (header) {
    header.insertAdjacentHTML("afterbegin", `
      <a class="site-name" href="${root}index.html">${escapeHTML(CONFIG.SITE_NAME || "영화 플러스원")}</a>
      <nav aria-label="사이트 메뉴"><ul>${items}</ul></nav>`);
  }
  const footer = document.getElementById("site-footer");
  if (footer) {
    footer.insertAdjacentHTML("afterbegin", `
      <p lang="en">This product uses the TMDB API but is not endorsed or certified by TMDB.</p>
      <p>자료 출처와 개인정보 처리는 <a href="${root}about.html">고지 페이지</a>에 있습니다.</p>`);
  }
  const keys = keysState();
  if (keys === "broken") {
    document.body.insertAdjacentHTML("afterbegin",
      '<p class="state-msg is-error">keys.js를 읽지 못했습니다. keys.js의 쉼표와 따옴표를 확인하세요(F12 Console의 첫 빨간 줄).</p>');
  }
  let banner = "";
  if (keys === "missing" && root !== "") {
    banner = "이 폴더에 <code>keys.js</code>가 없습니다(<code>pages/README.md</code> 빈 틀의 <code>keys.js</code>를 이 폴더에 만드세요)";
  } else if (keys === "missing") {
    banner = "<code>keys.js</code>가 없어 샘플 모드입니다(스타터의 <code>keys.js</code>를 맨 위 폴더에 두세요)";
  } else if (typeof sampleTMDB === "function") {
    const names = [];
    if (isSampleMode("tmdb")) {
      names.push("TMDB");
    }
    if (isSampleMode("kobis")) {
      names.push("KOBIS");
    }
    let why = "<code>keys.js</code>에 " + names.join(", ") + " 키가 없어";
    if (keys === "broken") {
      why = "<code>keys.js</code>를 읽지 못해";
    }
    if (getParam("sample") === "1") {
      why = "주소에 <code>?sample=1</code>이 있어";
    }
    if (names.length > 0) {
      banner = "샘플 모드(" + names.join(", ") + "): " + why + " 가상 영화를 보여 줍니다. 플러스원 API는 실제로 부릅니다.";
    }
  }
  if (banner !== "") {
    const html = '<p class="sample-banner">' + banner + "</p>";
    if (header) {
      header.insertAdjacentHTML("afterend", html);
    } else {
      document.body.insertAdjacentHTML("afterbegin", html);
    }
  }
  if (getParam("sample") === "1") {
    document.addEventListener("click", function (e) {
      const link = e.target.closest("a");
      const href = link ? link.getAttribute("href") || "" : "";
      if (href.includes(".html") && !href.includes(":") && !href.includes("#") && !href.includes("sample=")) {
        link.setAttribute("href", href + (href.includes("?") ? "&" : "?") + "sample=1");
      }
    });
  }
}
function renderPeerPages() {
  const box = document.getElementById("peer-pages");
  if (!box || !hasConfig()) {
    return;
  }
  const list = Array.isArray(CONFIG.PAGES) ? CONFIG.PAGES : [];
  if (list.length === 0) {
    setState(box, "empty", "아직 받은 페이지가 없습니다(안내문 6절)");
    return;
  }
  let html = "";
  for (const p of list) {
    const id = String(p.id || "").trim().toLowerCase();         // 폴더 이름은 아이디 소문자
    html += `
      <a class="peer-card" href="${escapeHTML(rootPath() + "pages/" + id + "/index.html")}">
        <h2>${escapeHTML(p.name || id)}</h2>
        <p>만든 사람: ${escapeHTML(id)}</p>
        <p class="peer-path">pages/${escapeHTML(id)}/</p>
      </a>`;
  }
  box.innerHTML = html;
}

renderLayout();      // 페이지를 열면 바로 한 번 실행(공용 헤더와 푸터)
renderPeerPages();   // pages.html에서만 동료 페이지 카드를 그림
