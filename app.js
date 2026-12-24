/* =========================================================
   MSW 크리에이터 스쿨 교육영상 — 화면 로직 (보통은 수정 불필요)
   라우트: #/  목록 · #/v/{id}  영상 · #/files  자료실
   시청 기록은 이 브라우저(localStorage)에만 남고 서버로 보내지 않음
   ========================================================= */
(function () {
  "use strict";
  const D = window.LMS;
  const T = D.types;
  const $app = document.getElementById("app");
  const V = D.videos.slice().sort((a, b) => a.no - b.no);
  const AUD = { all: "학생·강사 공용", teacher: "강사용" };
  const WKEY = "mcs-lms-watched";

  document.getElementById("contact").textContent = D.site.contact;

  /* 필터 상태 (세션 동안 유지) */
  const st = { type: "all", aud: "all", q: "" };

  /* ---------- 유틸 ---------- */
  const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const one = s => String(s).replace(/\n/g, " ");
  const epNo = v => String(v.no).padStart(2, "0");
  const HB = "<i></i><i></i><i></i><i></i>";

  function ytId(url) {
    if (!url) return "";
    url = url.trim();
    if (/^[\w-]{11}$/.test(url)) return url;
    const m = url.match(/(?:youtu\.be\/|[?&]v=|\/embed\/|\/shorts\/|\/live\/)([\w-]{11})/);
    return m ? m[1] : "";
  }
  function watched() { try { return JSON.parse(localStorage.getItem(WKEY)) || []; } catch (e) { return []; } }
  function setWatched(id, on) {
    const w = new Set(watched());
    on ? w.add(id) : w.delete(id);
    try { localStorage.setItem(WKEY, JSON.stringify([...w])); } catch (e) {}
  }
  function isExternal(p) { return /^https?:\/\//i.test(p); }
  function extOf(f) {
    if (isExternal(f.path)) return /drive\.google|docs\.google/.test(f.path) ? "DRIVE" : "LINK";
    const m = f.path.match(/\.([a-z0-9]{1,5})$/i);
    return m ? m[1].toUpperCase() : "FILE";
  }
  function dlName(f) {
    const m = f.path.match(/\.[a-z0-9]{1,5}$/i);
    return f.name.replace(/[\\/:*?"<>|]/g, "") + (m ? m[0] : "");
  }
  function chip(type, on) {
    const t = T[type];
    return `<span class="chip${on === false ? "" : " on"}" style="background:${t.color}">${esc(t.name)}</span>`;
  }
  function keyVars(type) { return `--key:${T[type].color};--key-t:${T[type].tint}`; }
  const DL_ICON = '<svg viewBox="0 0 24 24"><path d="M12 4v11M7 10l5 5 5-5M5 20h14"/></svg>';
  const EXT_ICON = '<svg viewBox="0 0 24 24"><path d="M14 4h6v6M20 4l-9 9M18 14v6H4V6h6"/></svg>';

  function setNav(name) {
    document.querySelectorAll("[data-nav]").forEach(a => a.classList.toggle("on", a.dataset.nav === name));
  }

  /* ---------- 썸네일 (시안 #2 교육주제) ---------- */
  function thumb(v) {
    const chips = Object.keys(T).map(k => `<span class="${k === v.type ? "on" : ""}" style="background:${T[k].color}">${esc(T[k].name)}</span>`).join("");
    return `<div class="thumb hb" style="${keyVars(v.type)}">
      <div class="scr">
        <span class="ep">${v.audience === "teacher" ? "강사용" : "EP." + epNo(v)}</span>
        ${v.audience === "teacher" ? '<span class="tch">FOR TEACHER</span>' : ""}
        <div class="ttl">${esc(v.title)}</div>
        <div class="chips">${chips}</div>
        <img class="lg" src="assets/logo-msw.png" alt="">
        <span class="play" aria-hidden="true"></span>
      </div>${HB}
    </div>`;
  }

  /* ---------- 목록 ---------- */
  function renderList() {
    setNav("list");
    const nFiles = V.reduce((s, v) => s + (v.files || []).length, 0);
    const audOk = v => st.aud === "all" || (st.aud === "common" ? v.audience === "all" : v.audience === st.aud);
    const cnt = k => V.filter(v => (k === "all" || v.type === k) && audOk(v)).length;
    const tabs = [["all", "전체", null]].concat(Object.keys(T).map(k => [k, T[k].name, T[k].color]));

    $app.innerHTML = `
      <section class="hero">
        <div class="hero-in">
          <span class="pill">MSW 크리에이터 스쿨 교육영상</span>
          <h1>보고, 따라 하고,<br><span class="hb">내 게임으로 만들기${HB}</span></h1>
          <p class="lead">수업에서 배운 내용을 영상으로 다시 보고, 실습 자료도 함께 내려받으세요.</p>
          <div class="stats">
            <span>영상 <b>${V.length}</b>편</span>
            <span>수업 자료 <b>${nFiles}</b>개</span>
            ${Object.keys(T).map(k => `<span><i style="width:10px;height:10px;border-radius:50%;background:${T[k].color};border:1.5px solid var(--ink)"></i>${esc(T[k].name)}</span>`).join("")}
          </div>
          <img class="hero-art" src="assets/banner-yellow.png" alt="">
        </div>
      </section>

      <div class="filters">
        <div class="wrap filters-in">
          <div class="tabs" role="tablist" aria-label="영상 유형">
            ${tabs.map(([k, n, c]) => `<button class="tab${st.type === k ? " on" : ""}" data-type="${k}" role="tab" aria-selected="${st.type === k}">
              ${c ? `<span class="dot" style="background:${c}"></span>` : ""}${esc(n)} <span class="n">${cnt(k)}</span></button>`).join("")}
          </div>
          <div class="f-right">
            <label class="sel" title="시청 대상">
              <select id="aud" aria-label="시청 대상">
                <option value="all">전체 대상</option>
                <option value="common">학생·강사 공용</option>
                <option value="teacher">강사용</option>
              </select>
            </label>
            <input class="search" id="q" type="search" placeholder="제목·내용 검색" value="${esc(st.q)}" aria-label="영상 검색">
          </div>
        </div>
      </div>

      <section class="section">
        <div class="wrap">
          <div class="sec-hd">
            <h2 id="secTitle"></h2><span class="sub" id="secSub"></span>
            <div class="progress" id="prog"></div>
          </div>
          <div class="cards" id="cards"></div>
        </div>
      </section>`;

    const sel = document.getElementById("aud");
    sel.value = st.aud;
    sel.addEventListener("change", () => { st.aud = sel.value; renderList(); });
    $app.querySelectorAll(".tab").forEach(b => b.addEventListener("click", () => { st.type = b.dataset.type; renderList(); }));
    const q = document.getElementById("q");
    q.addEventListener("input", () => { st.q = q.value; drawCards(); });
    drawCards();
  }

  function drawCards() {
    const list = filteredAud();
    const w = new Set(watched());
    const tName = st.type === "all" ? "전체 영상" : T[st.type].name;
    document.getElementById("secTitle").textContent = tName;
    document.getElementById("secSub").textContent = `${list.length}편` + (st.aud !== "all" ? ` · ${st.aud === "teacher" ? "강사용" : "학생·강사 공용"}` : "");
    const done = V.filter(v => w.has(v.id)).length;
    document.getElementById("prog").innerHTML = `내 시청 ${done}/${V.length} <span class="bar"><span style="width:${Math.round(done / V.length * 100)}%"></span></span>`;

    const box = document.getElementById("cards");
    if (!list.length) {
      box.innerHTML = `<div class="empty" style="grid-column:1/-1"><img src="assets/chars-group.png" alt=""><b>찾는 영상이 없어요</b>다른 검색어나 유형을 선택해 보세요.</div>`;
      return;
    }
    box.innerHTML = list.map(v => `
      <a class="card" href="#/v/${esc(v.id)}" style="${keyVars(v.type)}">
        ${thumb(v)}
        <div class="card-meta">
          ${chip(v.type)}
          ${v.audience === "teacher" ? '<span class="badge-t">강사용</span>' : ""}
          ${w.has(v.id) ? '<span class="watched">시청 완료</span>' : ""}
          <span class="dur">${v.youtube ? esc(v.duration || "") : "영상 준비중"}</span>
        </div>
        <h3>${esc(one(v.title))}</h3>
        <p>${esc(v.summary)}</p>
      </a>`).join("");
  }

  /* st.aud: "all"(전체) / "common"(공용만) / "teacher"(강사용만) */
  function filteredAud() {
    const q = st.q.trim().toLowerCase();
    return V.filter(v =>
      (st.type === "all" || v.type === st.type) &&
      (st.aud === "all" || (st.aud === "common" ? v.audience === "all" : v.audience === st.aud)) &&
      (!q || (one(v.title) + " " + v.summary + " " + (v.toc || []).join(" ")).toLowerCase().includes(q)));
  }

  /* ---------- 상세 ---------- */
  function fileRow(f) {
    const ext = isExternal(f.path);
    return `<li>
      <span class="ext">${esc(extOf(f))}</span>
      <span class="nm"><b>${esc(f.name)}</b><small>${ext ? "새 창에서 열림" : esc(f.size || "")}</small></span>
      <a class="dl" href="${esc(f.path)}" ${ext ? 'target="_blank" rel="noopener"' : `download="${esc(dlName(f))}"`} aria-label="${esc(f.name)} ${ext ? "열기" : "내려받기"}">${ext ? EXT_ICON : DL_ICON}</a>
    </li>`;
  }

  function renderVideo(id) {
    const i = V.findIndex(v => v.id === id);
    if (i < 0) { location.hash = "#/"; return; }
    setNav("");
    const v = V[i], prev = V[i - 1], next = V[i + 1];
    const yid = ytId(v.youtube);
    const isW = watched().includes(v.id);
    const files = v.files || [];
    document.title = one(v.title) + " · " + D.site.title;

    $app.innerHTML = `
      <article class="detail" style="${keyVars(v.type)}">
        <div class="wrap">
          <a class="back" href="#/">영상 목록</a>
          <div class="d-hd">
            <span class="nb">${v.audience === "teacher" ? "강사용" : "EP." + epNo(v)}</span>
            ${chip(v.type)}
            <span class="chip" style="background:var(--line-2)">${AUD[v.audience]}</span>
          </div>
          <h1 class="d-title">${esc(one(v.title))}</h1>

          <div class="d-grid">
            <div>
              <div class="player"><div class="in">
                ${yid
                  ? `<iframe src="https://www.youtube-nocookie.com/embed/${yid}?rel=0&modestbranding=1" title="${esc(one(v.title))}" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe>`
                  : `<div class="ready grid-bg"><img src="assets/chars-group.png" alt=""><b>영상 준비중이에요</b><span>곧 업로드될 예정입니다.</span></div>`}
              </div></div>
              <div class="d-bar">
                <button class="btn${isW ? " done" : ""}" id="wbtn" type="button">${isW ? "시청 완료" : "시청 완료로 표시"}</button>
                ${yid ? `<a class="btn" href="https://www.youtube.com/watch?v=${yid}" target="_blank" rel="noopener">YouTube에서 보기</a>` : ""}
                <span class="dur">${yid && v.duration ? "재생 시간 " + esc(v.duration) : ""}</span>
              </div>
              <div class="d-sum"><strong>이 영상에서는</strong>${esc(v.summary)}</div>
            </div>

            <aside class="side">
              <div class="toc">
                <span class="pill">오늘 수업 내용</span>
                <ol>${(v.toc || []).map((t, n) => `<li><span class="nb">${n + 1}</span><span>${esc(t)}</span></li>`).join("")}</ol>
              </div>
              <div class="box">
                <div class="box-hd">수업 자료 <em>${files.length}개</em></div>
                ${files.length ? `<ul class="files">${files.map(fileRow).join("")}</ul>` : `<p class="nofile">이 영상에는 내려받을 자료가 없어요.</p>`}
              </div>
            </aside>
          </div>

          <nav class="pn" aria-label="다른 영상">
            ${prev ? `<a href="#/v/${esc(prev.id)}" style="--k:${T[prev.type].color}"><small>이전 영상</small><b>${esc(one(prev.title))}</b></a>` : "<span></span>"}
            ${next ? `<a class="nx" href="#/v/${esc(next.id)}" style="--k:${T[next.type].color}"><small>다음 영상</small><b>${esc(one(next.title))}</b></a>` : ""}
          </nav>
        </div>
      </article>`;

    const b = document.getElementById("wbtn");
    b.addEventListener("click", () => {
      const on = !watched().includes(v.id);
      setWatched(v.id, on);
      b.classList.toggle("done", on);
      b.textContent = on ? "시청 완료" : "시청 완료로 표시";
    });
  }

  /* ---------- 자료실 ---------- */
  function renderFiles() {
    setNav("files");
    const rows = [];
    V.forEach(v => (v.files || []).forEach(f => rows.push({ v, f })));
    $app.innerHTML = `
      <section class="section">
        <div class="wrap">
          <div class="sec-hd"><h2>자료실</h2><span class="sub">영상별 수업 자료 ${rows.length}개</span></div>
          ${rows.length ? `<table class="ftable">
            <thead><tr><th>자료</th><th>영상</th><th>형식·크기</th><th style="width:60px"></th></tr></thead>
            <tbody>${rows.map(({ v, f }) => {
              const ext = isExternal(f.path);
              return `<tr style="${keyVars(v.type)}">
                <td><span class="fn"><span class="ext">${esc(extOf(f))}</span>${esc(f.name)}</span></td>
                <td class="v">${chip(v.type)}${v.audience === "teacher" ? '<span class="badge-t" style="margin-right:6px">강사용</span>' : ""}<a href="#/v/${esc(v.id)}">${esc(one(v.title))}</a></td>
                <td class="c">${ext ? "외부 링크" : esc(extOf(f) + (f.size ? " · " + f.size : ""))}</td>
                <td><a class="dl" href="${esc(f.path)}" ${ext ? 'target="_blank" rel="noopener"' : `download="${esc(dlName(f))}"`} aria-label="${esc(f.name)} 내려받기">${ext ? EXT_ICON : DL_ICON}</a></td>
              </tr>`;
            }).join("")}</tbody></table>`
          : `<div class="empty"><img src="assets/chars-group.png" alt=""><b>아직 등록된 자료가 없어요</b></div>`}
        </div>
      </section>`;
  }

  /* ---------- 라우터 ---------- */
  function route() {
    const h = location.hash.replace(/^#/, "") || "/";
    document.title = D.site.title;
    const m = h.match(/^\/v\/([\w-]+)/);
    if (m) renderVideo(m[1]);
    else if (h.startsWith("/files")) renderFiles();
    else renderList();
    window.scrollTo(0, 0);
  }
  window.addEventListener("hashchange", route);
  route();
})();
