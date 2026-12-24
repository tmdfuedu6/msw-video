/* =========================================================
   MSW 크리에이터 스쿨 교육영상 — 화면 로직 (보통은 수정 불필요)
   라우트: #/  메인(갤러리형·리스트형) · #/v/{id}  영상
   보기 방식(갤러리/리스트)만 이 브라우저(localStorage)에 남고 서버로 보내지 않음
   ========================================================= */
(function () {
  "use strict";
  const D = window.LMS;
  const T = D.types;
  const S = D.site;
  const LOGO = S.logo || "assets/logo-msw.png";
  const $app = document.getElementById("app");
  /* 공개(public)가 false인 영상은 어디에도 표시하지 않음.
     정렬: 유형 순서(data.js types 순) → 등록된 순서(no가 있으면 no). 번호는 화면에 표시하지 않음 */
  const TORD = Object.keys(T);
  function prep(list) {
    return list.map((v, i) => Object.assign({ _i: i }, v))
      .filter(v => v.public !== false && T[v.type] && v.id && v.title)
      .sort((a, b) => (TORD.indexOf(a.type) - TORD.indexOf(b.type)) || ((a.no ?? a._i) - (b.no ?? b._i)));
  }
  let V = S.sheet ? [] : prep(D.videos);
  const AUD = { all: "학생·강사 공용", teacher: "강사용" };
  const VKEY = "mcs-lms-view";

  /* 메인 상단 형태: data.js 값, 주소에 ?hero=minimal 등을 붙이면 미리보기용으로 덮어씀 */
  const HERO = new URLSearchParams(location.search).get("hero") || S.hero || "packs";

  document.querySelectorAll("img[data-logo]").forEach(i => { i.src = LOGO; });

  /* 필터 상태 */
  const st = { type: "all", q: "", view: load(VKEY) === "list" ? "list" : "gallery" };

  /* ---------- 유틸 ---------- */
  const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  /* 상세 소개: "1. 제목" → 번호 항목, "- 내용" → 불릿, "※ …" → 참고, 그 밖의 줄 → 문단 */
  function sumHTML(text) {
    let out = "", ul = false;
    const close = () => { if (ul) { out += "</ul>"; ul = false; } };
    String(text || "").split(/\n/).map(t => t.trim()).filter(Boolean).forEach(t => {
      let m;
      if ((m = t.match(/^(\d+)[.)]\s*(.+)$/))) { close(); out += `<div class="s-h"><span class="s-n">${m[1]}</span><b>${esc(m[2])}</b></div>`; }
      else if ((m = t.match(/^[-•·]\s*(.+)$/))) { if (!ul) { out += "<ul class=\"s-ul\">"; ul = true; } out += `<li>${esc(m[1])}</li>`; }
      else if (/^※/.test(t)) { close(); out += `<p class="s-note">${esc(t)}</p>`; }
      else { close(); out += `<p>${esc(t)}</p>`; }
    });
    close(); return out;
  }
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
  /* 자료 링크: 구글 드라이브 공유 링크는 '바로 다운로드' 주소로 바꿈
     - 일반 파일 → uc?export=download  - 구글 문서·슬라이드 → PDF  - 구글 시트 → 엑셀(xlsx) */
  function linkOf(f) {
    const p = String(f.path || "").trim();
    let m;
    if ((m = p.match(/docs\.google\.com\/(document|presentation|spreadsheets)\/d\/([\w-]+)/))) {
      const fmt = m[1] === "spreadsheets" ? "xlsx" : "pdf";
      return { href: `https://docs.google.com/${m[1]}/d/${m[2]}/export?format=${fmt}`, ext: fmt.toUpperCase(), direct: true };
    }
    if ((m = p.match(/drive\.google\.com\/(?:file\/d\/|open\?id=|uc\?(?:[^#]*&)?id=)([\w-]+)/))) {
      return { href: `https://drive.google.com/uc?export=download&id=${m[1]}`, ext: nameExt(f) || "FILE", direct: true };
    }
    if (/^https?:\/\//i.test(p)) return { href: p, ext: "LINK", external: true };
    const e = p.match(/\.([a-z0-9]{1,12})$/i);
    return { href: p, ext: e ? e[1].toUpperCase() : (nameExt(f) || "FILE"), local: true };
  }
  /* 자료 이름 끝의 확장자(.pdf 등)는 유형 표시에 쓰고, 화면의 이름에서는 뺌 */
  const EXT_RE = /\.([a-z0-9]{2,12})$/i;
  function nameExt(f) { const m = String(f.name || "").trim().match(EXT_RE); return m ? m[1].toUpperCase() : ""; }
  const nameOf = f => String(f.name || "").trim().replace(EXT_RE, "") || "자료";
  const TYPE_DESC = {
    PDF: "PDF 문서", HWP: "한글 문서", HWPX: "한글 문서", DOC: "워드 문서", DOCX: "워드 문서",
    XLS: "엑셀 파일", XLSX: "엑셀 파일", CSV: "엑셀 파일", PPT: "파워포인트", PPTX: "파워포인트",
    ZIP: "압축 파일", "7Z": "압축 파일", RAR: "압축 파일",
    PNG: "이미지", JPG: "이미지", JPEG: "이미지", GIF: "이미지", WEBP: "이미지", SVG: "이미지",
    MP4: "동영상", MOV: "동영상", MP3: "오디오", WAV: "오디오", TXT: "텍스트 파일",
    MODPACKAGE: "modpackage"
  };
  /* 유형 박스에 다 안 들어가는 긴 확장자는 짧은 표기로 */
  const BADGE = { MODPACKAGE: "MOD" };
  function badgeOf(f) { const e = extOf(f); return e === "FILE" ? "자료" : BADGE[e] || (e.length > 4 ? e.slice(0, 4) : e); }
  function descOf(f) {
    const l = linkOf(f);
    if (l.external) return "새 창에서 열림";
    const d = TYPE_DESC[l.ext] || (l.ext === "FILE" ? "누르면 내려받기" : l.ext + " 파일");
    return f.size ? d + " · " + f.size : d;
  }
  const isExternal = p => linkOf({ path: p }).external === true;
  const extOf = f => linkOf(f).ext;
  function dlName(f) {
    const m = String(f.path).match(/\.[a-z0-9]{1,12}$/i);
    return nameOf(f).replace(/[\\/:*?"<>|]/g, "") + (m ? m[0] : "");
  }
  const dlAttr = f => { const l = linkOf(f); return l.external ? 'target="_blank" rel="noopener"' : l.local ? `download="${esc(dlName(f))}"` : ""; };
  const hrefOf = f => esc(linkOf(f).href);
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
        <img class="lg" src="assets/logo-msw.png" alt="">
      </div>${HB}
    </div>`;
  }

  /* ---------- 메인 상단 ---------- */
  const INTRO = "더 잘 만들고 싶을 때,<br>실습하다 막혔을 때,<br>게임을 더 확장하고 싶을 때,";
  const H1 = `<span class="hbox">나에게 필요한 영상을 찾아보세요!</span>`;

  function heroHTML() {
    if (HERO === "minimal") {
      return `<section class="hero-min grid-bg">
        <div class="wrap hm-in">
          <p class="intro">${INTRO}</p>
          <h1>${H1}</h1>
        </div>
        <img class="peek" src="assets/chars-peek.png" alt="">
      </section>`;
    }

    if (HERO === "banner") {
      return `<section class="hero">
        <div class="hero-in">
          <p class="intro">${INTRO}</p>
          <h1>${H1}</h1>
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
        </div>
        <div class="packs">
          <p class="packs-q">지금 어떤 상황인가요?</p>
          ${TORD.map(k => { const n = V.filter(v => inTab(v, k)).length; return `
          <button type="button" class="pack hb" data-pack="${k}" style="${keyVars(k)}">
            <span class="pk-tag">${esc(T[k].name)}</span>
            <span class="pk-body"><b>${esc(T[k].ask || T[k].name)}</b><small>${n}편 · ${esc(T[k].desc || "")}</small></span>
            <span class="arr"></span>${HB}
          </button>`; }).join("")}
        </div>
      </div>
    </section>`;
  }

  /* ---------- 메인 ---------- */
  /* 기본 목록은 학생용만, 강사용은 '강사' 탭에서만 */
  function inTab(v, k) { return k === "teacher" ? v.audience === "teacher" : v.audience !== "teacher" && (k === "all" || v.type === k); }
  function filtered() {
    const q = st.q.trim().toLowerCase();
    return V.filter(v =>
      inTab(v, st.type) &&
      (!q || (one(v.title) + " " + (v.short || "") + " " + v.summary + " " + (v.toc || []).join(" ") + " " + (v.files || []).map(f => f.name).join(" ")).toLowerCase().includes(q)));
  }

  function renderMain() {
    const cnt = k => V.filter(v => inTab(v, k)).length;
    const tab = ([k, n, c]) => `<button class="tab${st.type === k ? " on" : ""}" data-type="${k}" role="tab" aria-selected="${st.type === k}">
              ${c ? `<span class="dot" style="background:${c}"></span>` : ""}${esc(n)} <span class="n">${cnt(k)}</span></button>`;
    const tabs = [["all", "전체", null]].concat(TORD.map(k => [k, T[k].name, T[k].color]));

    $app.innerHTML = `
      ${heroHTML()}
      <div class="filters">
        <div class="wrap filters-in">
          <div class="tabs" role="tablist" aria-label="영상 유형">
            ${tabs.map(tab).join("")}
            ${cnt("teacher") ? `<span class="tab-sep" aria-hidden="true"></span>${tab(["teacher", "강사님", null])}` : ""}
          </div>
          <div class="f-right">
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
    document.getElementById("secTitle").textContent = st.type === "all" ? "전체 영상" : st.type === "teacher" ? "강사님 전용 영상" : T[st.type].name;
    document.getElementById("secSub").textContent = `${list.length}편`;

    const out = document.getElementById("out");
    if (!list.length) {
      out.innerHTML = `<div class="empty"><img src="assets/chars-group.png" alt=""><b>찾는 영상이 없어요</b>다른 검색어나 유형을 선택해 보세요.</div>`;
      return;
    }
    out.innerHTML = st.view === "list" ? listHTML(list) : galleryHTML(list);
  }

  function galleryHTML(list) {
    return `<div class="cards">${list.map(v => `
      <a class="card" href="#/v/${esc(v.id)}" style="${keyVars(v.type)}">
        ${thumb(v)}
        <div class="card-meta">
          ${chip(v.type)}
          ${v.audience === "teacher" ? '<span class="badge-t">강사용</span>' : ""}
          <span class="dur">${(v.files || []).length ? `자료 ${v.files.length}` : ""}</span>
        </div>
        <h3>${esc(one(v.title))}</h3>
        ${v.short ? `<p>${esc(v.short)}</p>` : ""}
      </a>`).join("")}</div>`;
  }

  /* 리스트형: 영상 + 자료를 한 줄에 (자료실 역할 겸함) */
  function listHTML(list) {
    return `<ol class="vlist">${list.map(v => {
      const files = v.files || [];
      return `<li style="${keyVars(v.type)}">
        <a class="vl-main" href="#/v/${esc(v.id)}">
          <span class="vl-body">
            <span class="vl-meta">${chip(v.type)}${v.audience === "teacher" ? '<span class="badge-t">강사용</span>' : ""}</span>
            <b class="vl-title">${esc(one(v.title))}</b>
            ${v.short ? `<span class="vl-sum">${esc(v.short)}</span>` : ""}
          </span>
        </a>
        <div class="vl-files">
          ${files.length ? files.map(f => `<a class="fchip" href="${hrefOf(f)}" ${dlAttr(f)} title="${esc(nameOf(f))}">
              <span class="ext">${esc(badgeOf(f))}</span><span class="fn">${esc(nameOf(f))}</span>${isExternal(f.path) ? EXT_ICON : DL_ICON}</a>`).join("")
            : '<span class="nofile">자료 없음</span>'}
        </div>
      </li>`;
    }).join("")}</ol>`;
  }

  /* ---------- 상세 ---------- */
  function fileRow(f) {
    const ext = isExternal(f.path);
    /* 한 줄 전체(유형·이름·설명·버튼)가 링크 — 어디를 눌러도 내려받기 */
    return `<li><a class="frow" href="${hrefOf(f)}" ${dlAttr(f)} aria-label="${esc(nameOf(f))} ${ext ? "열기" : "내려받기"}">
      <span class="ext">${esc(badgeOf(f))}</span>
      <span class="nm"><b>${esc(nameOf(f))}</b><small>${esc(descOf(f))}</small></span>
      <span class="dl" aria-hidden="true">${ext ? EXT_ICON : DL_ICON}</span>
    </a></li>`;
  }

  function renderVideo(id) {
    const i = V.findIndex(v => v.id === id);
    if (i < 0) { location.hash = "#/"; return; }
    const v = V[i];
    const rel = V.filter(x => x.type === v.type && x.id !== v.id && x.audience !== "teacher").slice(0, 3);
    const others = TORD.filter(k => k !== v.type);
    const yid = ytId(v.youtube);
    const files = v.files || [];
    document.title = one(v.title) + " · " + S.title;

    $app.innerHTML = `
      <article class="detail" style="${keyVars(v.type)}">
        <div class="wrap">
          <a class="back" href="#/">전체 영상</a>
          <div class="d-hd">
            ${chip(v.type)}
            ${v.audience === "teacher" ? '<span class="badge-t">강사용</span>' : ""}
            <span class="chip" style="background:var(--line-2)">${AUD[v.audience] || AUD.all}</span>
          </div>
          <h1 class="d-title">${esc(one(v.title))}</h1>

          <div class="d-grid">
            <div>
              <div class="player"><div class="in">
                ${yid
                  ? `<iframe src="https://www.youtube-nocookie.com/embed/${yid}?rel=0&modestbranding=1" title="${esc(one(v.title))}" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe>`
                  : `<div class="ready grid-bg"><b class="soon">업로드 예정</b><img src="assets/chars-group.png" alt=""></div>`}
              </div></div>
              ${yid ? `<div class="d-bar">
                <a class="btn" href="https://www.youtube.com/watch?v=${yid}" target="_blank" rel="noopener">YouTube에서 보기</a>
              </div>` : ""}
              ${v.summary ? `<div class="d-sum"><strong>이 영상에서는</strong>${sumHTML(v.summary)}</div>` : ""}
            </div>

            <aside class="side">
              ${(v.toc || []).length ? `<div class="toc hb">
                <span class="pill">이 영상에서 다루는 내용</span>
                <ol>${v.toc.map((t, n) => `<li><span class="nb">${n + 1}</span><span>${esc(t)}</span></li>`).join("")}</ol>${HB}
              </div>` : ""}
              <div class="box hb">
                <div class="box-hd">수업 자료 <em>${files.length}개</em></div>
                ${files.length ? `<ul class="files">${files.map(fileRow).join("")}</ul>` : `<p class="nofile">이 영상에는 내려받을 자료가 없어요.</p>`}${HB}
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

  /* ---------- 구글 시트 연결 (data.js site.sheet = 웹에 게시한 CSV 주소) ---------- */
  function parseCSV(text) {
    const rows = []; let row = [], cell = "", q = false;
    text = text.replace(/^\uFEFF/, "");
    for (let i = 0; i < text.length; i++) {
      const c = text[i];
      if (q) {
        if (c === '"') { if (text[i + 1] === '"') { cell += '"'; i++; } else q = false; }
        else cell += c;
      } else if (c === '"') q = true;
      else if (c === ",") { row.push(cell); cell = ""; }
      else if (c === "\n" || c === "\r") {
        if (c === "\r" && text[i + 1] === "\n") i++;
        row.push(cell); rows.push(row); row = []; cell = "";
      } else cell += c;
    }
    if (cell || row.length) { row.push(cell); rows.push(row); }
    return rows;
  }
  const norm = s => String(s || "").replace(/\s+/g, "").toLowerCase();
  function fromSheet(text) {
    const rows = parseCSV(text).filter(r => r.some(c => c.trim()));
    if (!rows.length) return [];
    const head = rows[0].map(norm);
    const col = name => head.indexOf(norm(name));
    const get = (r, name) => { const i = col(name); return i < 0 ? "" : String(r[i] || "").trim(); };
    const typeKey = {}; TORD.forEach(k => { typeKey[norm(T[k].name)] = k; typeKey[k] = k; typeKey[norm(T[k].short)] = k; });
    const seen = new Set();
    return rows.slice(1).map(r => {
      const id = get(r, "영상코드");
      const files = [];
      for (let n = 1; n <= 20; n++) {
        const nm = get(r, `자료${n} 이름`), path = get(r, `자료${n} 링크`);
        if (path) files.push({ name: nm || `자료 ${n}`, path });
      }
      const no = parseFloat(get(r, "순서"));
      return {
        public: /^(o|○|◯|y|yes|true|공개)$/i.test(get(r, "공개")),
        id, no: isNaN(no) ? undefined : no,
        type: typeKey[norm(get(r, "유형"))],
        audience: /강사/.test(get(r, "대상")) ? "teacher" : "all",
        title: get(r, "제목").replace(/\r/g, ""),
        youtube: get(r, "유튜브 링크"),
        short: get(r, "한줄소개").replace(/\s+/g, " ").trim(),
        summary: get(r, "소개").replace(/\r/g, "").trim(),
        toc: get(r, "목차").split(/\r?\n/).map(t => t.trim()).filter(Boolean),
        files
      };
    }).filter(v => {
      if (!/^[\w-]+$/.test(v.id) || seen.has(v.id)) return false;   // 코드 없음·중복·특수문자는 제외
      seen.add(v.id); return true;
    });
  }

  if (S.sheet) {
    $app.innerHTML = '<p class="loading">영상 목록을 불러오는 중…</p>';
    fetch(S.sheet, { cache: "no-store" })
      .then(r => { if (!r.ok) throw new Error(r.status); return r.text(); })
      .then(t => { V = prep(fromSheet(t)); route(); })
      .catch(() => {
        $app.innerHTML = '<p class="loading">영상 목록을 불러오지 못했어요. 잠시 후 새로고침해 주세요.</p>';
      });
  } else {
    route();
  }
})();
