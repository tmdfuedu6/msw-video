/* =========================================================
   MSW 크리에이터 스쿨 교육영상 — 화면 로직 (보통은 수정 불필요)
   라우트: #/  메인(갤러리형·리스트형) · #/v/{id}  영상
   시청 기록·보기 방식은 이 브라우저(localStorage)에만 남고 서버로 보내지 않음
   ========================================================= */
(function () {
  "use strict";
  const D = window.LMS;
  const T = D.types;
  const S = D.site;
  const LOGO = S.logo || "assets/logo-msw.png";
  const $app = document.getElementById("app");
  /* 정렬: 유형 순서(data.js types 순) → no. 순서대로 보는 강좌가 아니므로 번호는 화면에 표시하지 않음 */
  const TORD = Object.keys(T);
  const V = D.videos.slice().sort((a, b) => (TORD.indexOf(a.type) - TORD.indexOf(b.type)) || (a.no - b.no));
  const AUD = { all: "학생·강사 공용", teacher: "강사용" };
  const WKEY = "mcs-lms-watched", VKEY = "mcs-lms-view";

  /* 메인 상단 형태: data.js 값, 주소에 ?hero=minimal 등을 붙이면 미리보기용으로 덮어씀 */
  const HERO = new URLSearchParams(location.search).get("hero") || S.hero || "packs";

  document.querySelectorAll("img[data-logo]").forEach(i => { i.src = LOGO; });

  /* 필터 상태 */
  const st = { type: "all", aud: "all", q: "", view: load(VKEY) === "list" ? "list" : "gallery" };

  /* ---------- 유틸 ---------- */
  const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const one = s => String(s).replace(/\n/g, " ");
  const HB = "<i></i><i></i><i></i><i></i>";

  function load(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function save(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  function ytId(url) {
    if (!url) return "";
    url = url.trim();
    if (/^[\w-]{11}$/.test(url)) return url;
    const m = url.match(/(?:youtu\.be\/|[?&]v=|\/embed\/|\/shorts\/|\/live\/)([\w-]{11})/);
    return m ? m[1] : "";
  }
  function watched() { try { return JSON.parse(load(WKEY)) || []; } catch (e) { return []; } }
  function setWatched(id, on) {
    const w = new Set(watched());
    on ? w.add(id) : w.delete(id);
    save(WKEY, JSON.stringify([...w]));
  }
  const isExternal = p => /^https?:\/\//i.test(p);
  function extOf(f) {
    if (isExternal(f.path)) return /drive\.google|docs\.google/.test(f.path) ? "DRIVE" : "LINK";
    const m = f.path.match(/\.([a-z0-9]{1,5})$/i);
    return m ? m[1].toUpperCase() : "FILE";
  }
  function dlName(f) {
    const m = f.path.match(/\.[a-z0-9]{1,5}$/i);
    return f.name.replace(/[\\/:*?"<>|]/g, "") + (m ? m[0] : "");
  }
  const dlAttr = f => isExternal(f.path) ? 'target="_blank" rel="noopener"' : `download="${esc(dlName(f))}"`;
  function chip(type) {
    const t = T[type];
    return `<span class="chip" style="background:${t.color}">${esc(t.name)}</span>`;
  }
  const keyVars = type => `--key:${T[type].color};--key-t:${T[type].tint}`;
  const DL_ICON = '<svg viewBox="0 0 24 24"><path d="M12 4v11M7 10l5 5 5-5M5 20h14"/></svg>';
  const EXT_ICON = '<svg viewBox="0 0 24 24"><path d="M14 4h6v6M20 4l-9 9M18 14v6H4V6h6"/></svg>';
  const ICON_GAL = '<svg viewBox="0 0 24 24"><rect x="3" y="3" width="8" height="8"/><rect x="13" y="3" width="8" height="8"/><rect x="3" y="13" width="8" height="8"/><rect x="13" y="13" width="8" height="8"/></svg>';
  const ICON_LIST = '<svg viewBox="0 0 24 24"><path d="M9 6h12M9 12h12M9 18h12"/><rect x="3" y="4.5" width="3" height="3"/><rect x="3" y="10.5" width="3" height="3"/><rect x="3" y="16.5" width="3" height="3"/></svg>';

  /* ---------- 썸네일 (시안 #2 교육주제) ---------- */
  function thumb(v, cls) {
    const chips = Object.keys(T).map(k => `<span class="${k === v.type ? "on" : ""}" style="background:${T[k].color}">${esc(T[k].name)}</span>`).join("");
    return `<div class="thumb hb ${cls || ""}" style="${keyVars(v.type)}">
      <div class="scr">
        ${v.audience === "teacher" ? '<span class="ep">강사용</span><span class="tch">FOR TEACHER</span>' : ""}
        <div class="ttl">${esc(v.title)}</div>
        <div class="chips">${chips}</div>
        <img class="lg" src="${esc(LOGO)}" alt="">
        <span class="play" aria-hidden="true"></span>
      </div>${HB}
    </div>`;
  }

  /* ---------- 메인 상단 ---------- */
  const INTRO = "더 잘 만들고 싶을 때,<br>실습하다 막혔을 때,<br>게임을 더 확장하고 싶을 때,";
  const H1 = `<span class="hb">나에게 필요한 영상을 찾아보세요.${HB}</span>`;

  function heroHTML() {
    const nFiles = V.reduce((s, v) => s + (v.files || []).length, 0);
    const stats = `<div class="stats">
        <span>영상 <b>${V.length}</b>편</span>
        <span>수업 자료 <b>${nFiles}</b>개</span>
      </div>`;

    if (HERO === "minimal") {
      return `<section class="hero-min grid-bg">
        <div class="wrap hm-in">
          <p class="intro">${INTRO}</p>
          <h1>${H1}</h1>
          ${stats}
        </div>
        <img class="peek" src="assets/chars-peek.png" alt="">
      </section>`;
    }

    if (HERO === "banner") {
      return `<section class="hero">
        <div class="hero-in">
          <p class="intro">${INTRO}</p>
          <h1>${H1}</h1>
          ${stats}
          <img class="hero-art" src="assets/banner-yellow.png" alt="">
        </div>
      </section>`;
    }

    /* packs: 상황별로 유형(확장팩)을 고르는 카드가 메인 비주얼 */
    return `<section class="hero-pk grid-bg">
      <div class="wrap hp-in">
        <div class="hp-txt">
          <p class="intro">${INTRO}</p>
          <h1>${H1}</h1>
          ${stats}
        </div>
        <div class="packs">
          <p class="packs-q">지금 어떤 상황인가요?</p>
          ${TORD.map(k => { const n = V.filter(v => v.type === k).length; return `
          <button type="button" class="pack hb" data-pack="${k}" style="${keyVars(k)}">
            <span class="pk-tag">${esc(T[k].short || "")}</span>
            <span class="pk-body"><b>${esc(T[k].ask || T[k].name)}</b><small>${esc(T[k].name)} · ${n}편 — ${esc(T[k].desc || "")}</small></span>
            <span class="arr"></span>${HB}
          </button>`; }).join("")}
        </div>
      </div>
    </section>`;
  }

  /* ---------- 메인 ---------- */
  function audOk(v) { return st.aud === "all" || (st.aud === "common" ? v.audience === "all" : v.audience === st.aud); }
  function filtered() {
    const q = st.q.trim().toLowerCase();
    return V.filter(v =>
      (st.type === "all" || v.type === st.type) && audOk(v) &&
      (!q || (one(v.title) + " " + v.summary + " " + (v.toc || []).join(" ") + " " + (v.files || []).map(f => f.name).join(" ")).toLowerCase().includes(q)));
  }

  function renderMain() {
    const cnt = k => V.filter(v => (k === "all" || v.type === k) && audOk(v)).length;
    const tabs = [["all", "전체", null]].concat(Object.keys(T).map(k => [k, T[k].name, T[k].color]));

    $app.innerHTML = `
      ${heroHTML()}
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
            <input class="search" id="q" type="search" placeholder="제목·내용·자료 검색" value="${esc(st.q)}" aria-label="영상 검색">
            <div class="views" role="group" aria-label="보기 방식">
              <button type="button" data-view="gallery" class="${st.view === "gallery" ? "on" : ""}" aria-pressed="${st.view === "gallery"}" title="갤러리형">${ICON_GAL}<span>갤러리</span></button>
              <button type="button" data-view="list" class="${st.view === "list" ? "on" : ""}" aria-pressed="${st.view === "list"}" title="리스트형">${ICON_LIST}<span>리스트</span></button>
            </div>
          </div>
        </div>
      </div>

      <section class="section" id="videos">
        <div class="wrap">
          <div class="sec-hd">
            <h2 id="secTitle"></h2><span class="sub" id="secSub"></span>
          </div>
          <div id="out"></div>
        </div>
      </section>`;

    const sel = document.getElementById("aud");
    sel.value = st.aud;
    sel.addEventListener("change", () => { st.aud = sel.value; keep(renderMain); });
    $app.querySelectorAll(".tab").forEach(b => b.addEventListener("click", () => { st.type = b.dataset.type; keep(renderMain); }));
    $app.querySelectorAll("[data-view]").forEach(b => b.addEventListener("click", () => {
      st.view = b.dataset.view; save(VKEY, st.view); keep(renderMain);
    }));
    $app.querySelectorAll("[data-pack]").forEach(b => b.addEventListener("click", () => {
      st.type = b.dataset.pack; st.q = ""; renderMain();
      document.getElementById("videos").scrollIntoView({ behavior: "smooth" });
    }));
    const q = document.getElementById("q");
    q.addEventListener("input", () => { st.q = q.value; drawOut(); });
    drawOut();
  }

  /* 필터를 눌러 다시 그릴 때 스크롤 위치 유지 */
  function keep(fn) { const y = window.scrollY; fn(); window.scrollTo(0, y); }

  function drawOut() {
    const list = filtered();
    const w = new Set(watched());
    document.getElementById("secTitle").textContent = st.type === "all" ? "전체 영상" : T[st.type].name;
    document.getElementById("secSub").textContent = `${list.length}편` + (st.aud !== "all" ? ` · ${st.aud === "teacher" ? "강사용" : "학생·강사 공용"}` : "");

    const out = document.getElementById("out");
    if (!list.length) {
      out.innerHTML = `<div class="empty"><img src="assets/chars-group.png" alt=""><b>찾는 영상이 없어요</b>다른 검색어나 유형을 선택해 보세요.</div>`;
      return;
    }
    out.innerHTML = st.view === "list" ? listHTML(list, w) : galleryHTML(list, w);
  }

  function galleryHTML(list, w) {
    return `<div class="cards">${list.map(v => `
      <a class="card" href="#/v/${esc(v.id)}" style="${keyVars(v.type)}">
        ${thumb(v)}
        <div class="card-meta">
          ${chip(v.type)}
          ${v.audience === "teacher" ? '<span class="badge-t">강사용</span>' : ""}
          ${w.has(v.id) ? '<span class="watched">시청 완료</span>' : ""}
          <span class="dur">${(v.files || []).length ? `자료 ${v.files.length} · ` : ""}${v.youtube ? esc(v.duration || "") : "영상 준비중"}</span>
        </div>
        <h3>${esc(one(v.title))}</h3>
        <p>${esc(v.summary)}</p>
      </a>`).join("")}</div>`;
  }

  /* 리스트형: 영상 + 자료를 한 줄에 (자료실 역할 겸함) */
  function listHTML(list, w) {
    return `<ol class="vlist">${list.map(v => {
      const files = v.files || [];
      return `<li style="${keyVars(v.type)}">
        <a class="vl-main" href="#/v/${esc(v.id)}">
          <span class="vl-no">${v.audience === "teacher" ? "강사" : esc(T[v.type].short || "")}</span>
          <span class="vl-body">
            <span class="vl-meta">${chip(v.type)}${v.audience === "teacher" ? '<span class="badge-t">강사용</span>' : ""}${w.has(v.id) ? '<span class="watched">시청 완료</span>' : ""}</span>
            <b class="vl-title">${esc(one(v.title))}</b>
            <span class="vl-sum">${esc(v.summary)}</span>
          </span>
          <span class="vl-dur">${v.youtube ? esc(v.duration || "재생") : "영상 준비중"}</span>
        </a>
        <div class="vl-files">
          ${files.length ? files.map(f => `<a class="fchip" href="${esc(f.path)}" ${dlAttr(f)} title="${esc(f.name)}">
              <span class="ext">${esc(extOf(f))}</span><span class="fn">${esc(f.name)}</span>${isExternal(f.path) ? EXT_ICON : DL_ICON}</a>`).join("")
            : '<span class="nofile">자료 없음</span>'}
        </div>
      </li>`;
    }).join("")}</ol>`;
  }

  /* ---------- 상세 ---------- */
  function fileRow(f) {
    const ext = isExternal(f.path);
    return `<li>
      <span class="ext">${esc(extOf(f))}</span>
      <span class="nm"><b>${esc(f.name)}</b><small>${ext ? "새 창에서 열림" : esc(f.size || "")}</small></span>
      <a class="dl" href="${esc(f.path)}" ${dlAttr(f)} aria-label="${esc(f.name)} ${ext ? "열기" : "내려받기"}">${ext ? EXT_ICON : DL_ICON}</a>
    </li>`;
  }

  function renderVideo(id) {
    const i = V.findIndex(v => v.id === id);
    if (i < 0) { location.hash = "#/"; return; }
    const v = V[i];
    const rel = V.filter(x => x.type === v.type && x.id !== v.id).slice(0, 3);
    const others = TORD.filter(k => k !== v.type);
    const yid = ytId(v.youtube);
    const isW = watched().includes(v.id);
    const files = v.files || [];
    document.title = one(v.title) + " · " + S.title;

    $app.innerHTML = `
      <article class="detail" style="${keyVars(v.type)}">
        <div class="wrap">
          <a class="back" href="#/">전체 영상</a>
          <div class="d-hd">
            ${chip(v.type)}
            ${v.audience === "teacher" ? '<span class="badge-t">강사용</span>' : ""}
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
                <span class="pill">이 영상에서 다루는 내용</span>
                <ol>${(v.toc || []).map((t, n) => `<li><span class="nb">${n + 1}</span><span>${esc(t)}</span></li>`).join("")}</ol>
              </div>
              <div class="box">
                <div class="box-hd">수업 자료 <em>${files.length}개</em></div>
                ${files.length ? `<ul class="files">${files.map(fileRow).join("")}</ul>` : `<p class="nofile">이 영상에는 내려받을 자료가 없어요.</p>`}
              </div>
            </aside>
          </div>

          <section class="rel">
            <div class="sec-hd"><h2>${esc(T[v.type].name)} 영상 더 보기</h2>
              <span class="sub">다른 유형: ${others.map(k => `<a href="#/" data-goto="${k}" class="rel-go">${esc(T[k].name)}</a>`).join(" · ")}</span></div>
            ${rel.length ? `<div class="cards">${rel.map(x => `
              <a class="card" href="#/v/${esc(x.id)}" style="${keyVars(x.type)}">${thumb(x)}
                <h3>${esc(one(x.title))}</h3></a>`).join("")}</div>`
              : `<p class="nofile">이 유형의 다른 영상은 아직 없어요.</p>`}
          </section>
        </div>
      </article>`;

    $app.querySelectorAll("[data-goto]").forEach(a => a.addEventListener("click", () => { st.type = a.dataset.goto; }));
    const b = document.getElementById("wbtn");
    b.addEventListener("click", () => {
      const on = !watched().includes(v.id);
      setWatched(v.id, on);
      b.classList.toggle("done", on);
      b.textContent = on ? "시청 완료" : "시청 완료로 표시";
    });
  }

  /* ---------- 라우터 ---------- */
  function route() {
    const h = location.hash.replace(/^#/, "") || "/";
    document.title = S.title;
    const m = h.match(/^\/v\/([\w-]+)/);
    if (m) renderVideo(m[1]);
    else {
      if (h.startsWith("/files")) { st.view = "list"; history.replaceState(null, "", "#/"); } // 예전 자료실 주소 호환
      renderMain();
    }
    window.scrollTo(0, 0);
  }
  window.addEventListener("hashchange", route);
  route();
})();
