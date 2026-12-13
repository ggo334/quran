/* Al-Qur'an Offline — seluruh data dari js/data.js, tidak ada permintaan jaringan. */
(function () {
  "use strict";
  var Q = window.QURAN;
  var AR_DIGITS = ["٠", "١", "٢", "٣", "٤", "٥", "٦", "٧", "٨", "٩"];
  var TAJWEED = /[ً-ٰٟۖ-ۭؐ-ۧ٠-٩]/g;

  function arNum(n) {
    return String(n).replace(/[0-9]/g, function (d) { return AR_DIGITS[+d]; });
  }
  function strip(s) { return (s || "").replace(TAJWEED, "").replace(/\s+/g, " ").trim(); }
  function lsGet(k, fb) { try { var v = localStorage.getItem(k); return v == null ? fb : JSON.parse(v); } catch (e) { return fb; } }
  function lsSet(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }

  var bookmarks = lsGet("alqr_bookmarks", []); // [{s:a, a:n}]
  var lastRead = lsGet("alqr_last", null);     // {s, a}
  var fontSize = lsGet("alqr_font", 26);

  function applyFont() { document.documentElement.style.setProperty("--arabic-size", fontSize + "px"); }
  applyFont();

  var $ = function (id) { return document.getElementById(id); };
  var viewHome = $("view-home"), viewSurah = $("view-surah");

  function show(which) {
    viewHome.classList.toggle("hidden", which !== "home");
    viewSurah.classList.toggle("hidden", which !== "surah");
    window.scrollTo(0, 0);
  }

  /* ---------- Home ---------- */
  function renderLast() {
    var card = $("last-card");
    if (!lastRead) { card.classList.add("hidden"); return; }
    var ch = Q.chapters[lastRead.s - 1];
    if (!ch) { card.classList.add("hidden"); return; }
    card.classList.remove("hidden");
    card.innerHTML =
      '<div class="lc-title">⏳ Terakhir dibaca</div>' +
      '<div class="lc-body">Surah ' + ch.ar + ' · ' + ch.lat + ' — ayat ' + arNum(lastRead.a) + '</div>' +
      '<div class="lc-body" style="font-size:12px;color:#0f5132">Ketuk untuk melanjutkan →</div>';
    card.onclick = function () { location.hash = "#/s/" + lastRead.s + "/" + lastRead.a; };
  }

  function typeLabel(t) { return t === "meccan" ? "Mekah" : "Madinah"; }

  function renderList(filter) {
    var box = $("surah-list");
    var hits = $("search-hits");
    var q = (filter || "").trim();
    if (q) { box.classList.add("hidden"); hits.classList.remove("hidden"); hits.innerHTML = renderHits(q); return; }
    box.classList.remove("hidden"); hits.classList.add("hidden");
    var html = Q.chapters.map(function (c) {
      return '<div class="surah-item" data-s="' + c.id + '">' +
        '<div class="num-badge">' + arNum(c.id) + '</div>' +
        '<div class="si-main">' +
          '<div class="si-ar">' + c.ar + '</div>' +
          '<div class="si-id">' + c.lat + ' — ' + c.arti + '</div>' +
          '<span class="type-pill">' + typeLabel(c.type) + '</span>' +
        '</div>' +
        '<div class="si-side">' + arNum(c.count) + '<br>ayat</div>' +
      '</div>';
    }).join("");
    box.innerHTML = html;
    Array.prototype.forEach.call(box.querySelectorAll(".surah-item"), function (el) {
      el.onclick = function () { location.hash = "#/s/" + el.getAttribute("data-s"); };
    });
  }

  function renderHits(q) {
    var qn = strip(q);
    var out = [];
    var metaHit = [];
    Q.chapters.forEach(function (c) {
      if (metaHit.length < 50 && (String(c.id) === qn ||
        c.lat.toLowerCase().indexOf(q.toLowerCase()) >= 0 ||
        c.arti.toLowerCase().indexOf(q.toLowerCase()) >= 0 ||
        strip(c.ar).indexOf(qn) >= 0)) {
        metaHit.push('<div class="hit-item" data-s="' + c.id + '">' +
          '<div class="num-badge">' + arNum(c.id) + '</div>' +
          '<div class="si-main"><div class="si-ar">' + c.ar + '</div>' +
          '<div class="si-id">' + c.lat + ' — ' + c.arti + '</div></div></div>');
      }
    });
    Q.chapters.forEach(function (c) {
      if (out.length >= 20) return;
      c.verses.forEach(function (v) {
        if (out.length >= 20) return;
        if (strip(v.t).indexOf(qn) >= 0) {
          var snip = v.t;
          out.push('<div class="hit-item" data-s="' + c.id + '" data-a="' + v.n + '">' +
            '<div class="num-badge">' + arNum(c.id) + '</div>' +
            '<div class="si-main"><div class="si-id">QS ' + c.lat + ' · ayat ' + arNum(v.n) + '</div>' +
            '<div class="hit-snippet">' + snip + "</div></div></div>");
        }
      });
    });
    return (metaHit.concat(out)).join("") ||
      '<div class="hit-item"><div class="si-main"><div class="si-id">Tidak ditemukan.</div></div></div>';
  }

  function bindHits() {
    var hits = $("search-hits");
    hits.onclick = function (e) {
      var el = e.target.closest(".hit-item"); if (!el) return;
      var s = el.getAttribute("data-s"), a = el.getAttribute("data-a");
      location.hash = "#/s/" + s + (a ? "/" + a : "");
    };
  }

  /* ---------- Surah ---------- */
  function isBookmarked(s, a) { return bookmarks.some(function (b) { return b.s === s && b.a === a; }); }

  function renderSurah(id, anchorAyah) {
    var c = Q.chapters[id - 1];
    if (!c) { location.hash = "#/"; return; }
    show("surah");
    $("surah-title-ar").textContent = c.ar;
    $("surah-title-id").textContent = c.lat + " — " + c.arti;
    $("surah-meta").textContent = typeLabel(c.type) + " · " + c.count + " ayat";
    $("basmala").textContent = (c.id !== 9 && c.id !== 1) ? Q.basmala : "";

    var html = c.verses.map(function (v) {
      var on = isBookmarked(c.id, v.n) ? " on" : "";
      return '<div class="ayah" id="a-' + v.n + '" data-s="' + c.id + '" data-a="' + v.n + '">' +
        '<div class="ayah-text">' + v.t + "</div>" +
        '<div class="ayah-foot">' +
          '<button class="star-btn' + on + '" data-s="' + c.id + '" data-a="' + v.n + '">★</button>' +
          '<span class="ayah-chip">' + arNum(v.n) + "</span>" +
        "</div></div>";
    }).join("");
    $("verses").innerHTML = html;

    Array.prototype.forEach.call($("verses").querySelectorAll(".ayah"), function (el) {
      el.addEventListener("click", function (e) {
        if (e.target.classList.contains("star-btn")) return;
        var s = +el.getAttribute("data-s"), a = +el.getAttribute("data-a");
        lastRead = { s: s, a: a }; lsSet("alqr_last", lastRead);
      });
    });
    Array.prototype.forEach.call($("verses").querySelectorAll(".star-btn"), function (btn) {
      btn.onclick = function (e) {
        e.stopPropagation();
        var s = +btn.getAttribute("data-s"), a = +btn.getAttribute("data-a");
        var i = bookmarks.findIndex(function (b) { return b.s === s && b.a === a; });
        if (i >= 0) { bookmarks.splice(i, 1); btn.classList.remove("on"); }
        else { bookmarks.push({ s: s, a: a }); btn.classList.add("on"); }
        lsSet("alqr_bookmarks", bookmarks);
      };
    });

    if (anchorAyah) {
      var node = $("a-" + anchorAyah);
      if (node) setTimeout(function () { node.scrollIntoView({ behavior: "smooth", block: "center" }); }, 120);
    }
  }

  /* ---------- Router ---------- */
  function route() {
    var h = location.hash || "#/";
    var m = h.match(/^#\/s\/(\d+)(?:\/(\d+))?/);
    if (m) { renderSurah(+m[1], m[2] ? +m[2] : null); }
    else { show("home"); renderLast(); renderList($("search").value); }
  }

  $("search").addEventListener("input", function () { renderList(this.value); });
  $("btn-back").onclick = function () { history.length > 1 ? history.back() : (location.hash = "#/"); };
  $("btn-home").onclick = function () { location.hash = "#/"; };
  $("font-plus").onclick = function () { fontSize = Math.min(40, fontSize + 2); lsSet("alqr_font", fontSize); applyFont(); };
  $("font-minus").onclick = function () { fontSize = Math.max(18, fontSize - 2); lsSet("alqr_font", fontSize); applyFont(); };

  bindHits();
  window.addEventListener("hashchange", route);
  route();
})();
