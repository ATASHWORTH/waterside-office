// Waterside Office — the day's Office, with the psalms and lessons printed in full.
// Date policy (same as the site): the phone's local date. Psalms follow the 1662
// day-of-month psalter; lessons follow the Waterside continuous-reading plan from PLAN.epoch.
(function () {
  'use strict';
  var PLAN = window.OFFICE_PLAN, KJV = window.KJV || {};
  var Native = window.OfficeNative || null;
  var root = document.getElementById('office-root');
  var html = document.documentElement;

  function store(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  function load(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
  function scripture(s) {
    return esc(s).replace(/\bLORD\b/g, '<span class="sc">Lord</span>').replace(/\bGOD\b/g, '<span class="sc">God</span>').replace(/\bJEHOVAH\b/g, '<span class="sc">Jehovah</span>');
  }
  function midnight(d) { return new Date(d.getFullYear(), d.getMonth(), d.getDate()); }

  var current = midnight(new Date());

  // ── The plan ──
  function dayIndex(d) {
    var e = PLAN.epoch.split('-');
    return Math.round((Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) - Date.UTC(+e[0], +e[1] - 1, +e[2])) / 86400000);
  }
  function chapterAt(books, n) {
    var total = books.reduce(function (a, b) { return a + b[1]; }, 0);
    n = ((n % total) + total) % total;
    for (var i = 0; i < books.length; i++) {
      if (n < books[i][1]) return { book: books[i][0], chapter: n + 1 };
      n -= books[i][1];
    }
  }
  var ORDINAL = ['First', 'Second', 'Third', 'Fourth', 'Fifth', 'Sixth', 'Seventh', 'Eighth', 'Ninth', 'Tenth', 'Eleventh', 'Twelfth', 'Thirteenth', 'Fourteenth', 'Fifteenth', 'Sixteenth', 'Seventeenth', 'Eighteenth', 'Nineteenth'];
  var TENS = { 20: 'Twentieth', 30: 'Thirtieth', 40: 'Fortieth', 50: 'Fiftieth', 60: 'Sixtieth' };
  var TENS_C = { 20: 'Twenty', 30: 'Thirty', 40: 'Forty', 50: 'Fifty', 60: 'Sixty' };
  function ordinal(n) {
    if (n < 20) return ORDINAL[n - 1];
    var t = Math.floor(n / 10) * 10, u = n % 10;
    return u ? TENS_C[t] + '-' + ORDINAL[u - 1].toLowerCase() : TENS[t];
  }
  function esvUrl(ref) { return 'https://www.esv.org/' + ref.replace(/[–]/g, '-').replace(/\s+/g, '+') + '/'; }

  // ── Which text: KJV (bundled) or ESV (fetched with the reader's own key) ──
  function isModern() { return html.classList.contains('modern'); }
  function gloria() { return isModern() ? PLAN.gloriaModern : PLAN.gloria; }
  function kjvVerses(book, ch, from, to) {
    var vs = (KJV[book] || [])[ch - 1] || [], out = [];
    from = from || 1; to = to || vs.length;
    for (var v = from; v <= to && v <= vs.length; v++) out.push([v, vs[v - 1]]);
    return out;
  }
  function tag(t) { return ' <span class="tr">' + t + '</span>'; }

  // ── Psalms ──
  function psalmBlock(ref, esv) {
    var m = /^(\d+)(?::(\d+)-(\d+))?$/.exec(ref);
    var ch = +m[1];
    var label = m[2] ? 'Psalm ' + ch + ':' + m[2] + '–' + m[3] : 'Psalm ' + ch;
    var vs = esv || kjvVerses('Psalms', ch, m[2] && +m[2], m[3] && +m[3]);
    var out = '<div class="psalm"><h4>' + label + tag(esv ? 'ESV' : 'KJV') + '</h4>';
    if (!vs.length) return out + '<p class="meta">The text of this psalm is missing. Please reinstall the app.</p></div>';
    vs.forEach(function (v, i) {
      out += '<p class="pv' + (i % 2 ? ' all' : '') + '"><sup>' + v[0] + '</sup>' + scripture(v[1]) + '</p>';
    });
    return out + '<p class="gloria">' + esc(gloria()).replace(/ : /g, ' <span class="colon">:</span> ') + '</p></div>';
  }

  // ── The lesson ──
  function lessonBlock(l, which, esv) {
    var vs = esv || kjvVerses(l.book, l.chapter);
    var ref = l.book + ' ' + l.chapter;
    var single = (PLAN.ot.concat(PLAN.nt).filter(function (b) { return b[0] === l.book; })[0] || [0, 2])[1] === 1;
    var out = '<div class="chapter"><h4>' + esc(ref) + tag(esv ? 'ESV' : 'KJV') + '</h4>';
    // The announcement before and after each lesson follows the 1662 rubric at Morning and Evening
    // Prayer: "before every Lesson, the Minister shall say, Here beginneth such a Chapter … of such a
    // Book: And after every Lesson, Here endeth the First, or the Second Lesson." Modern English
    // keeps the same words with "begins" and "ends".
    var said = function (t) { return '<p class="versicle"><b>Reader</b><span>' + t + '</span></p>'; };
    var m = isModern();
    out += '<p class="rubric">The reader announces the lesson:</p>' +
      said((m ? 'Here begins ' : 'Here beginneth ') + (single ? '' : 'the ' + (m ? ordinal(l.chapter).toLowerCase() + ' chapter of ' : ordinal(l.chapter) + ' Chapter of ')) + esc(bookTitle(l.book)) + '.');
    if (!vs.length) return out + '<p class="meta">The text of this chapter is missing. Please reinstall the app.</p></div>';
    out += '<div class="chapter-text">';
    vs.forEach(function (v) { out += '<p class="cv"><sup>' + v[0] + '</sup>' + scripture(v[1]) + '</p>'; });
    out += '</div><p class="rubric endeth">At the end of the lesson:</p>' + said(m ? 'Here ends the ' + which.toLowerCase() + ' lesson.' : 'Here endeth the ' + which + ' Lesson.');
    out += '<p class="lesson-tools">' + (esv
      ? '<a href="https://www.esv.org/' + ref.replace(/\s+/g, '+') + '/" rel="noopener">' + esc(ref) + ' at esv.org</a>'
      : '<a href="' + esvUrl(ref) + '" rel="noopener">Read ' + esc(ref) + ' in the ESV</a> <span class="meta">(needs a connection)</span>') + '</p></div>';
    return out;
  }

  // ── ESV API ──
  // Crossway's terms (api.esv.org): non-commercial use, your own unpublished key, "ESV" with each
  // passage, a link to www.esv.org, and no more than 500 verses kept. The app keeps only the day
  // on screen, so the cache never holds more than one day's readings.
  var ESV_PARAMS = 'include-passage-references=false&include-verse-numbers=true&include-first-verse-numbers=true' +
    '&include-footnotes=false&include-footnote-body=false&include-headings=false&include-short-copyright=false' +
    '&include-copyright=false&include-selahs=true&indent-paragraphs=0&indent-poetry=false&indent-declares=0&indent-psalm-doxology=0';
  function esvKey() { return (load('wo-esv-key') || '').trim(); }
  var esvCalls = 0;
  function esvGet(query, key, done) {
    var url = 'https://api.esv.org/v3/passage/text/?q=' + encodeURIComponent(query) + '&' + ESV_PARAMS;
    if (Native && Native.esvFetch) {
      var cb = '__esv' + (++esvCalls);
      window[cb] = function (body, status) { delete window[cb]; done(status, body); };
      try { Native.esvFetch(url, key, cb); } catch (e) { delete window[cb]; done(0, ''); }
      return;
    }
    // On the web, go through the site's own /esv-api/ address (the ESV API refuses cross-site page requests).
    var viaSite = /^https?:$/.test(location.protocol) ? url.replace('https://api.esv.org/', '/esv-api/') : url;
    fetch(viaSite, { headers: { Authorization: 'Token ' + key } })
      .then(function (r) { return r.text().then(function (t) { done(r.status, t); }); }, function () { done(0, ''); });
  }
  function parsePassage(text) {
    var bits = String(text).split(/\[(\d+)\]/), out = [];
    for (var i = 1; i < bits.length; i += 2) {
      var t = bits[i + 1].replace(/\s+/g, ' ').trim();
      if (t) out.push([+bits[i], t]);
    }
    return out;
  }
  function dateKey(d) { return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
  function readCache() { try { return JSON.parse(load('wo-esv') || 'null'); } catch (e) { return null; } }
  var esvState = {}; // dateKey → 'loading' | 'failed' | 'badkey'
  function loadEsv(d, refs) {
    var k = dateKey(d), key = esvKey();
    // Only one day is kept (the ESV's storage limit), so a day loaded earlier is fetched again when revisited.
    if (!key || (esvState[k] && esvState[k] !== 'ok')) return; // loading, or failed ("Try again" clears it)
    esvState[k] = 'loading';
    esvGet(refs.join(';'), key, function (status, body) {
      var data = null;
      try { data = JSON.parse(body); } catch (e) {}
      if (status === 200 && data && data.passages && data.passages.length === refs.length) {
        var passages = {}, count = 0;
        refs.forEach(function (r, i) { passages[r] = parsePassage(data.passages[i]); count += passages[r].length; });
        if (count <= 500) store('wo-esv', JSON.stringify({ date: k, passages: passages }));
        else { try { localStorage.removeItem('wo-esv'); } catch (e) {} }
        esvState[k] = 'ok';
        memo = { date: k, passages: passages };
      } else {
        esvState[k] = status === 401 || status === 403 ? 'badkey' : 'failed';
      }
      if (dateKey(current) === k) render(true);
    });
  }
  var memo = readCache();

  function noteFor(k) {
    if (!esvKey()) return '<p class="text-note">Showing the King James Version. To read the ESV, add your free ESV key in <button type="button" class="linkish" data-open="settings">Aa settings</button>.</p>';
    var st = esvState[k];
    if (st === 'loading') return '<p class="text-note loading">Loading the ESV…</p>';
    if (st === 'badkey') return '<p class="text-note">The ESV key was not accepted, so the King James Version is shown. Check it in <button type="button" class="linkish" data-open="settings">Aa settings</button>.</p>';
    if (st === 'failed') return '<p class="text-note">Couldn’t reach the ESV (no connection?), so the King James Version is shown. <button type="button" class="linkish" data-retry>Try again</button></p>';
    return '';
  }

  function bookTitle(b) {
    var n = /^(\d) (.*)$/.exec(b);
    var names = { 1: 'First', 2: 'Second', 3: 'Third' };
    if (n) {
      if (/^(Samuel|Kings|Chronicles)$/.test(n[2])) return 'the ' + names[n[1]] + ' Book of ' + n[2];
      if (/^(Corinthians|Thessalonians|Timothy|Peter|John)$/.test(n[2])) return 'the ' + names[n[1]] + ' Epistle ' + (n[2] === 'Peter' || (n[2] === 'John' && n[1] === '1') ? 'General ' : '') + 'of ' + (n[2] === 'Corinthians' || n[2] === 'Thessalonians' ? 'Saint Paul to the ' : n[2] === 'Timothy' ? 'Saint Paul to ' : 'Saint ') + n[2];
    }
    var special = {
      Genesis: 'Genesis', Exodus: 'Exodus', Leviticus: 'Leviticus', Numbers: 'Numbers', Deuteronomy: 'Deuteronomy',
      Matthew: 'the Gospel according to Saint Matthew', Mark: 'the Gospel according to Saint Mark', Luke: 'the Gospel according to Saint Luke', John: 'the Gospel according to Saint John',
      Acts: 'the Acts of the Apostles', Romans: 'the Epistle of Saint Paul to the Romans', Galatians: 'the Epistle of Saint Paul to the Galatians',
      Ephesians: 'the Epistle of Saint Paul to the Ephesians', Philippians: 'the Epistle of Saint Paul to the Philippians', Colossians: 'the Epistle of Saint Paul to the Colossians',
      Titus: 'the Epistle of Saint Paul to Titus', Philemon: 'the Epistle of Saint Paul to Philemon', Hebrews: 'the Epistle to the Hebrews',
      James: 'the General Epistle of Saint James', Jude: 'the General Epistle of Saint Jude', Revelation: 'the Revelation of Saint John the Divine',
      Proverbs: 'the Proverbs', Ecclesiastes: 'Ecclesiastes', 'Song of Solomon': 'the Song of Solomon', Lamentations: 'the Lamentations of Jeremiah',
      Ruth: 'the Book of Ruth', Ezra: 'the Book of Ezra', Nehemiah: 'the Book of Nehemiah', Esther: 'the Book of Esther', Job: 'the Book of Job',
      Joshua: 'the Book of Joshua', Judges: 'the Book of Judges'
    };
    if (special[b]) return special[b];
    if (b === '2 John' || b === '3 John') return 'the ' + names[b[0]] + ' Epistle of Saint John';
    return 'the Prophet ' + b; // Isaiah … Malachi
  }

  // ── The Church year ──
  // Advent Sunday is the Sunday nearest 30 November (the fourth Sunday before Christmas Day).
  // Advent runs from then until Christmas Eve. Other seasons are added in tools/church-year.mjs.
  var SEASONS = window.OFFICE_SEASONS || {};
  function adventSunday(y) {
    var xmas = new Date(y, 11, 25), back = xmas.getDay() || 7;
    return new Date(y, 11, 25 - back - 21);
  }
  function seasonOf(d) {
    var start = adventSunday(d.getFullYear());
    if (SEASONS.advent && d >= start && d < new Date(d.getFullYear(), 11, 25)) {
      var wk = Math.floor(Math.round((d - start) / 86400000) / 7);
      return { key: 'advent', s: SEASONS.advent, week: SEASONS.advent.weeks[wk], n: wk };
    }
    return null;
  }
  function parseRef(ref) {
    var m = /^(.+?) (\d+):(\d+)-(\d+)$/.exec(ref);
    return { book: m[1], chapter: +m[2], from: +m[3], to: +m[4] };
  }
  function collectHtml(c) {
    var k = '<span class="kind">Historic text</span>';
    var older = '<p class="source">' + k + esc(c.source) + '</p><p>' + esc(c.text) + '</p>' +
      (c.note ? '<details class="note"><summary>A word in this prayer</summary><p>' + esc(c.note) + '</p></details>' : '');
    var newer = '<p class="source">' + k + esc(c.source) + ' · Wording modernized by Waterside Press</p><p>' + esc(c.modern) + '</p>';
    return '<h4>' + esc(c.title) + '</h4><div class="old-only">' + older + '</div><div class="new-only">' + newer + '</div>';
  }
  function seasonReading(ref, isGospel, esv) {
    var r = parseRef(ref), m = isModern();
    var vs = esv || kjvVerses(r.book, r.chapter, r.from, r.to);
    var said = function (t) { return '<p class="versicle"><b>Reader</b><span>' + t + '</span></p>'; };
    var where = (m ? ordinal(r.chapter).toLowerCase() + ' chapter of ' : ordinal(r.chapter) + ' Chapter of ') + esc(bookTitle(r.book)) +
      ', beginning at the ' + ordinal(r.from).toLowerCase() + ' verse.';
    var label = ref.replace('-', '–');
    var out = '<div class="chapter season-reading"><h4>' + (isGospel ? 'The Gospel' : 'The Epistle') + ' · ' + esc(label) + tag(esv ? 'ESV' : 'KJV') + '</h4>';
    out += '<p class="rubric">The reader announces it:</p>' + said((isGospel ? 'The holy Gospel is written in the ' : 'The Epistle is written in the ') + where);
    out += '<div class="chapter-text">';
    vs.forEach(function (v) { out += '<p class="cv"><sup>' + v[0] + '</sup>' + scripture(v[1]) + '</p>'; });
    out += '</div><p class="rubric endeth">At the end:</p>' + said(isGospel ? (m ? 'Here ends the holy Gospel.' : 'Here endeth the holy Gospel.') : (m ? 'Here ends the Epistle.' : 'Here endeth the Epistle.'));
    out += '<p class="lesson-tools"><a href="' + esvUrl(ref) + '" rel="noopener">' + esc(label) + (esv ? ' at esv.org' : ' in the ESV') + '</a>' + (esv ? '' : ' <span class="meta">(needs a connection)</span>') + '</p></div>';
    return out;
  }

  // ── Render the day ──
  var fmt, fmtYear;
  try {
    fmt = new Intl.DateTimeFormat(undefined, { weekday: 'long', month: 'long', day: 'numeric' });
    fmtYear = new Intl.DateTimeFormat(undefined, { year: 'numeric' });
  } catch (e) { fmt = null; }

  function render(keepScroll) {
    var isSunday = current.getDay() === 0;
    var dom = current.getDate();
    var day = Math.min(dom, 30); // 1662 rubric: on the 31st the psalms of the 30th day are read again
    var idx = dayIndex(current);
    var today = midnight(new Date());
    var diff = Math.round((current - today) / 86400000);
    var k = dateKey(current);

    document.getElementById('office-date').innerHTML = esc(fmt ? fmt.format(current) : current.toDateString()) +
      '<small>' + (diff === 0 ? 'Today' : diff === -1 ? 'Yesterday' : diff === 1 ? 'Tomorrow' : esc(fmtYear ? fmtYear.format(current) : current.getFullYear())) + '</small>';
    document.getElementById('back-today').hidden = diff === 0;
    root.classList.toggle('is-sunday', isSunday);
    root.classList.toggle('is-weekday', !isSunday);
    document.getElementById('date-pick').value = k;

    var plan = ['morning', 'evening'].map(function (o, oi) {
      var lesson = o === 'morning' ? chapterAt(PLAN.ot, idx) : chapterAt(PLAN.nt, idx);
      return { o: o, psalms: PLAN.psalter[day - 1][oi], lesson: lesson, lessonRef: lesson.book + ' ' + lesson.chapter };
    });
    var season = seasonOf(current);
    var refs = [];
    plan.forEach(function (p) { p.psalms.forEach(function (x) { refs.push('Psalm ' + x); }); refs.push(p.lessonRef); });
    if (season) refs.push(season.week.epistle, season.week.gospel);
    var esv = null;
    if (isModern() && esvKey()) {
      if (memo && memo.date === k && refs.every(function (r) { return memo.passages[r] && memo.passages[r].length; })) esv = memo.passages;
      else loadEsv(current, refs);
    }
    var tnote = isModern() && !esv ? noteFor(k) : '';

    plan.forEach(function (p) {
      var panel = document.getElementById('panel-' + p.o);
      var slot = function (name) { return panel.querySelector('[data-slot="' + name + '"]'); };
      slot('psalter-day').textContent = 'day ' + day + ', ' + p.o + (dom === 31 ? ' (the 30th day read again, as the 1662 rubric directs)' : '');
      slot('psalm-refs').textContent = p.psalms.map(function (x) { return 'Psalm ' + x.replace('-', '–'); }).join(', ');
      slot('psalms').innerHTML = tnote + p.psalms.map(function (x, i) {
        var b = psalmBlock(x, esv && esv['Psalm ' + x]);
        return i ? b.replace('class="psalm"', 'class="psalm full-only"') : b;
      }).join('');
      slot('lesson-ref').textContent = p.lessonRef;
      slot('lesson').innerHTML = tnote + lessonBlock(p.lesson, p.o === 'morning' ? 'First' : 'Second', esv && esv[p.lessonRef]);
      if (season) {
        var sref = p.o === 'morning' ? season.week.epistle : season.week.gospel;
        slot('season-reading').innerHTML = '<p class="rubric">' + esc(season.s.name) + ': after the lesson is read the ' + (p.o === 'morning' ? 'Epistle' : 'Gospel') + ' appointed for ' + esc(season.week.title.replace(/^The /, 'the ')) + '.</p>' +
          seasonReading(sref, p.o === 'evening', esv && esv[sref]);
        slot('season-collect').innerHTML = '<p class="rubric">The collect of the season is said first.</p>' + collectHtml(season.week.collect) +
          (season.n > 0 ? '<div class="full-only"><p class="rubric">And every day until Christmas Eve, the collect of Advent Sunday:</p>' + collectHtml(season.s.everyDay) + '</div>' : '');
      } else {
        slot('season-reading').innerHTML = '';
        slot('season-collect').innerHTML = '';
      }
    });
    var sn = document.querySelector('[data-slot="season-notice"]');
    sn.innerHTML = season ? '<p class="notice season">' + esc(season.s.name) + ' · ' +
      esc(isSunday ? season.week.title : 'In the week of ' + season.week.title.replace(/^The /, 'the ')) +
      '. ' + esc(season.s.about) + '</p>' : '';
    renderHymns();
    document.querySelectorAll('.psalter tbody tr').forEach(function (tr, i) { tr.classList.toggle('today', i === day - 1); });
  }
  root.addEventListener('click', function (e) {
    var o = e.target.closest('[data-open]');
    if (o) { open(o.getAttribute('data-open')); return; }
    if (e.target.closest('[data-retry]')) { esvState[dateKey(current)] = null; render(true); }
  });

  // ── Hymn of the week ──
  var HYMNS = window.OFFICE_HYMNS;
  function weekOf(d) {
    var a = HYMNS.anchor.split('-');
    var days = Math.round((Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) - Date.UTC(+a[0], +a[1] - 1, +a[2])) / 86400000);
    var n = HYMNS.morning.length;
    return ((Math.floor(days / 7) % n) + n) % n;
  }
  function hymnHtml(h, wk, next) {
    var out = '<h4>' + esc(h.title) + '</h4>';
    out += '<p class="source"><span class="kind">Trinity Hymnal ' + esc(h.th) + '</span>' + esc(h.source) + '</p>';
    out += '<p class="meta">Tune: ' + esc(h.tune) + ' · Week ' + (wk + 1) + ' of ' + HYMNS.morning.length + '</p>';
    out += '<p class="hymn-listen"><a href="' + esc(h.video) + '" rel="noopener">' + (/results\?search_query/.test(h.video) ? '▶ Find the tune on YouTube' : '▶ Hear the tune on YouTube') + '</a> <span class="meta">(needs a connection)</span></p>';
    h.stanzas.forEach(function (st, i) {
      out += '<p class="stanza"><span class="stanza-n">' + (i + 1) + '</span>' + esc(st) + '</p>';
      if (h.refrain && i === 0) out += '<p class="stanza refrain"><span class="stanza-n">R</span>' + esc(h.refrain) + '</p>';
    });
    if (h.refrain) out += '<p class="rubric">The refrain is sung after each stanza.</p>';
    if (h.note) out += '<details class="note"><summary>About this hymn</summary><p>' + esc(h.note) + '</p></details>';
    out += '<p class="meta next-hymn">Next week: ' + esc(next.title) + '</p>';
    return out;
  }
  function renderHymns() {
    var wk = weekOf(current), n = HYMNS.morning.length;
    ['morning', 'evening'].forEach(function (o) {
      var slot = document.querySelector('#panel-' + o + ' [data-slot="hymn"]');
      slot.innerHTML = hymnHtml(HYMNS[o][wk], wk, HYMNS[o][(wk + 1) % n]);
    });
  }

  function go(d) { current = midnight(d); render(); window.scrollTo(0, 0); }
  function shift(n) { go(new Date(current.getFullYear(), current.getMonth(), current.getDate() + n)); }
  document.getElementById('prev-day').addEventListener('click', function () { shift(-1); });
  document.getElementById('next-day').addEventListener('click', function () { shift(1); });
  document.getElementById('back-today').addEventListener('click', function () { go(new Date()); });
  var pick = document.getElementById('date-pick');
  document.getElementById('office-date').addEventListener('click', function () {
    try { if (pick.showPicker) { pick.showPicker(); return; } } catch (e) {}
    pick.focus(); pick.click();
  });
  pick.addEventListener('change', function () {
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(pick.value);
    if (m) go(new Date(+m[1], +m[2] - 1, +m[3]));
  });

  // Swipe left/right on the text to change day.
  var sx = null, sy = null;
  root.addEventListener('touchstart', function (e) { if (e.touches.length === 1) { sx = e.touches[0].clientX; sy = e.touches[0].clientY; } }, { passive: true });
  root.addEventListener('touchend', function (e) {
    if (sx === null) return;
    var dx = e.changedTouches[0].clientX - sx, dy = e.changedTouches[0].clientY - sy;
    sx = null;
    if (Math.abs(dx) > 90 && Math.abs(dx) > Math.abs(dy) * 2.5) shift(dx < 0 ? 1 : -1);
  }, { passive: true });

  // ── Morning / Evening ──
  var tabs = [document.getElementById('tab-morning'), document.getElementById('tab-evening')];
  var panels = [document.getElementById('panel-morning'), document.getElementById('panel-evening')];
  function select(i, focus) {
    tabs.forEach(function (t, j) { t.setAttribute('aria-selected', i === j ? 'true' : 'false'); t.tabIndex = i === j ? 0 : -1; panels[j].hidden = i !== j; });
    if (focus) tabs[i].focus();
    window.scrollTo(0, 0);
  }
  tabs.forEach(function (t, i) {
    t.addEventListener('click', function () { select(i); });
    t.addEventListener('keydown', function (e) { if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); select(1 - i, true); } });
  });
  function byHour() { return new Date().getHours() < 15 ? 0 : 1; } // before 3 p.m. → Morning

  // ── Sheets ──
  var openSheet = null;
  function open(name) {
    close();
    openSheet = document.getElementById('sheet-' + name);
    openSheet.hidden = false;
    openSheet.querySelector('.sheet-card').scrollTop = 0;
    var card = openSheet.querySelector('.sheet-card'); card.tabIndex = -1; card.focus({ preventScroll: true });
  }
  function close() {
    if (!openSheet) return false;
    if (openSheet.id === 'sheet-letter') store('wo-letter-seen', '1');
    openSheet.hidden = true; openSheet = null; return true;
  }
  // In the letter, the link to the Daily Office simply closes it.
  document.getElementById('sheet-letter').addEventListener('click', function (e) {
    var a = e.target.closest('a[href="#close-letter"]');
    if (a) { e.preventDefault(); close(); }
  });
  document.querySelectorAll('[data-open]').forEach(function (b) { b.addEventListener('click', function () { open(b.getAttribute('data-open')); }); });
  document.querySelectorAll('.sheet').forEach(function (s) {
    s.addEventListener('click', function (e) { if (e.target === s || e.target.closest('[data-close]')) close(); });
  });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') close(); });
  window.officeBack = function () { return close(); }; // Android back button

  // Section chips scroll within the page
  document.querySelectorAll('.office-index a').forEach(function (a) {
    a.addEventListener('click', function (e) {
      var t = document.querySelector(a.getAttribute('href'));
      if (t) { e.preventDefault(); t.scrollIntoView({ block: 'start' }); }
    });
  });

  // ── Settings ──
  var wordBtn = document.getElementById('wording-toggle');
  var keyBox = document.getElementById('esv-key-box'), keyIn = document.getElementById('esv-key'), keyStatus = document.getElementById('esv-key-status');
  function setWording(modern, rerender) {
    html.classList.toggle('modern', modern);
    wordBtn.setAttribute('aria-checked', modern ? 'true' : 'false');
    keyBox.hidden = !modern;
    document.getElementById('wording-hint').textContent = modern
      ? 'ESV readings; prayers in today’s English.'
      : 'King James readings; 1662 prayers.';
    store('wo-modern', modern ? '1' : '0');
    if (rerender) render(true);
  }
  wordBtn.addEventListener('click', function () { setWording(wordBtn.getAttribute('aria-checked') !== 'true', true); });
  document.querySelectorAll('.slide-label').forEach(function (l) {
    l.addEventListener('click', function () { setWording(l.getAttribute('data-side') === 'new', true); });
  });
  keyIn.value = esvKey();
  function saveKey() {
    var key = keyIn.value.trim();
    store('wo-esv-key', key);
    esvState = {}; memo = null;
    try { localStorage.removeItem('wo-esv'); } catch (e) {}
    if (!key) { keyStatus.textContent = 'Key removed. The King James Version will be shown.'; keyStatus.className = 'key-status'; render(true); return; }
    keyStatus.textContent = 'Checking…'; keyStatus.className = 'key-status';
    esvGet('John 11:35', key, function (status) {
      if (status === 200) { keyStatus.textContent = '✓ Key works. The ESV will load each day.'; keyStatus.className = 'key-status ok'; }
      else if (status === 401 || status === 403) { keyStatus.textContent = 'That key was not accepted. Check it and try again.'; keyStatus.className = 'key-status bad'; }
      else { keyStatus.textContent = 'Saved, but couldn’t check it (no connection?).'; keyStatus.className = 'key-status bad'; }
      render(true);
    });
  }
  document.getElementById('esv-key-save').addEventListener('click', saveKey);
  keyIn.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); saveKey(); } });
  setWording(load('wo-modern') === '1', false);

  var shortBtn = document.getElementById('short-toggle');
  function setShort(on) { root.classList.toggle('short', on); shortBtn.setAttribute('aria-checked', on ? 'true' : 'false'); store('wo-short', on ? '1' : '0'); }
  shortBtn.addEventListener('click', function () { setShort(shortBtn.getAttribute('aria-checked') !== 'true'); });
  setShort(load('wo-short') === '1');

  var scale = parseFloat(load('wo-scale')) || 1;
  function setScale(s) {
    scale = Math.min(1.8, Math.max(0.8, Math.round(s * 100) / 100));
    html.style.setProperty('--reading-scale', scale);
    document.getElementById('size-label').textContent = Math.round(scale * 100) + '%';
    store('wo-scale', String(scale));
  }
  document.getElementById('size-down').addEventListener('click', function () { setScale(scale - 0.1); });
  document.getElementById('size-up').addEventListener('click', function () { setScale(scale + 0.1); });
  setScale(scale);

  var themeBtns = document.querySelectorAll('[data-theme-choice]');
  function setTheme(t) {
    if (t === 'light' || t === 'dark') html.setAttribute('data-theme', t); else html.removeAttribute('data-theme');
    themeBtns.forEach(function (b) { b.setAttribute('aria-checked', b.getAttribute('data-theme-choice') === (t || 'auto') ? 'true' : 'false'); });
    store('wo-theme', t || 'auto');
    var dark = t === 'dark' || (t !== 'light' && window.matchMedia && matchMedia('(prefers-color-scheme: dark)').matches);
    if (Native && Native.setDark) try { Native.setDark(!!dark); } catch (e) {}
  }
  themeBtns.forEach(function (b) { b.addEventListener('click', function () { setTheme(b.getAttribute('data-theme-choice')); }); });
  setTheme(load('wo-theme') || 'auto');
  if (window.matchMedia) try { matchMedia('(prefers-color-scheme: dark)').addEventListener('change', function () { setTheme(load('wo-theme') || 'auto'); }); } catch (e) {}

  var awakeBtn = document.getElementById('awake-toggle');
  var lock = null;
  function applyAwake(on) {
    if (Native && Native.keepAwake) { try { Native.keepAwake(on); } catch (e) {} return; }
    if (on && navigator.wakeLock && document.visibilityState === 'visible') navigator.wakeLock.request('screen').then(function (l) { lock = l; }, function () {});
    else if (!on && lock) { lock.release(); lock = null; }
  }
  function setAwake(on) { awakeBtn.setAttribute('aria-checked', on ? 'true' : 'false'); store('wo-awake', on ? '1' : '0'); applyAwake(on); }
  awakeBtn.addEventListener('click', function () { setAwake(awakeBtn.getAttribute('aria-checked') !== 'true'); });
  setAwake(load('wo-awake') !== '0');

  // Coming back to the app on a new day (or after the 3 p.m. turn) brings up the right Office.
  var shownDay = midnight(new Date()).getTime(), shownHalf = byHour();
  function resume() {
    var now = midnight(new Date()).getTime(), half = byHour();
    if (now !== shownDay && current.getTime() === shownDay) { current = new Date(now); render(); window.scrollTo(0, 0); }
    if (now !== shownDay || half !== shownHalf) select(half);
    shownDay = now; shownHalf = half;
    if (awakeBtn.getAttribute('aria-checked') === 'true') applyAwake(true);
  }
  document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'visible') resume(); });
  window.addEventListener('focus', resume);

  document.querySelectorAll('[data-year]').forEach(function (n) { n.textContent = new Date().getFullYear(); });
  select(byHour());
  render();
  // The first time the app is opened, it begins with the open letter.
  if (load('wo-letter-seen') !== '1') open('letter');

  // Web version: keep working offline after the first visit.
  if (!Native && 'serviceWorker' in navigator && /^https?:$/.test(location.protocol)) {
    try { navigator.serviceWorker.register('sw.js'); } catch (e) {}
  }
})();
