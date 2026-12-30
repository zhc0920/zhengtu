/* 征途 · 逻辑 */
(function () {
  "use strict";

  var TOTAL = 12500;
  var MONTH_GOAL = 15;
  var STATIC = /[?&]static/.test(location.search);
  var DEMO = /[?&]demo=1/.test(location.search);
  var MOBILE = window.innerWidth < 760;

  /* ---------------- 数据 ---------------- */
  var NAMES = ["聂哲坚","徐皖欣","何勇","卢科含","郑予畅","唐瑞霖","张浩程","赵钰","李宸君","成贤哲",
    "杨雨宸","俞海涛","孟万梅","张依玲","王浩民","黄政胜","黄嘉芮","李尚恒","刘昱彤","崔雅璐",
    "胡汉涛","马汶","薛志宇","约麦尔江","刘泽","梁梦涵","陆瑞杰","任冉","赵若希","李师",
    "次旺顿珠","郭昊宇","王照懿","刘天歌"];

  /* 宿舍按学院房源分配表（17 号楼女生 4 间、18 号楼男生 8 间），2026.11 录入 */
  var DORM_OF = {
    "聂哲坚": "18-325", "徐皖欣": "18-121", "何勇": "18-220", "卢科含": "17-104",
    "郑予畅": "17-101", "唐瑞霖": "18-117", "张浩程": "18-220", "赵钰": "17-102",
    "李宸君": "17-103", "成贤哲": "18-225", "杨雨宸": "18-121", "俞海涛": "18-317",
    "孟万梅": "17-104", "张依玲": "17-101", "王浩民": "18-317", "黄政胜": "18-220",
    "黄嘉芮": "17-102", "李尚恒": "18-220", "刘昱彤": "17-102", "崔雅璐": "17-103",
    "胡汉涛": "18-225", "马汶": "18-323", "薛志宇": "17-103", "约麦尔江": "18-222",
    "刘泽": "18-121", "梁梦涵": "17-104", "陆瑞杰": "18-117", "任冉": "17-101",
    "赵若希": "17-102", "李师": "18-225", "次旺顿珠": "18-225", "郭昊宇": "18-117",
    "王照懿": "18-121", "刘天歌": "17-104"
  };

  var KM = {"聂哲坚":25.060,"徐皖欣":40.700,"何勇":38.700,"卢科含":15.916,"郑予畅":15.531,"唐瑞霖":15.000,"张浩程":19.077,"赵钰":30.000,"李宸君":23.090,"成贤哲":26.051,"杨雨宸":7.793,"俞海涛":27.004,"孟万梅":30.079,"张依玲":25.301,"王浩民":40.000,"黄政胜":36.000,"黄嘉芮":19.000,"李尚恒":15.000,"刘昱彤":15.000,"崔雅璐":22.531,"胡汉涛":22.500,"马汶":39.088,"薛志宇":22.438,"约麦尔江":18.552,"刘泽":20.865,"梁梦涵":21.297,"陆瑞杰":19.264,"任冉":25.955,"赵若希":15.000,"李师":30.134,"次旺顿珠":15.000,"郭昊宇":9.649,"王照懿":18.825,"刘天歌":43.170};
  var MO = {"聂哲坚":0,"徐皖欣":15,"何勇":15,"卢科含":15,"郑予畅":15,"唐瑞霖":15,"张浩程":0,"赵钰":15,"李宸君":15,"成贤哲":15,"杨雨宸":0,"俞海涛":15,"孟万梅":15,"张依玲":15,"王浩民":15,"黄政胜":15,"黄嘉芮":15,"李尚恒":15,"刘昱彤":15,"崔雅璐":15,"胡汉涛":15,"马汶":15,"薛志宇":15,"约麦尔江":15,"刘泽":0,"梁梦涵":15,"陆瑞杰":0,"任冉":15,"赵若希":15,"李师":15,"次旺顿珠":15,"郭昊宇":0,"王照懿":15,"刘天歌":15};
  var TEAM = {"郑予畅":"校队","唐瑞霖":"校队","李尚恒":"校队","刘昱彤":"校队","约麦尔江":"校队","赵若希":"校队","次旺顿珠":"校队","王照懿":"校队"};
  function buildSample() {
    var st = [];
    NAMES.forEach(function (name) {
      var dorm = DORM_OF[name] || "?";
      var mo = MO[name] || 0;
      var days = [];
      for (var z = 0; z < Math.min(15, mo); z++) days.push(z);
      st.push({ name: name, dorm: dorm, sex: /^17/.test(dorm) ? "女" : "男", month: mo, km: KM[name] || 0, days: days, team: TEAM[name] || "" });
    });
    return { updated: "2026-12-28", month: "2026 年 12 月", students: st };
  }

  var INLINE = buildSample();
  var DATA = null;

  function aliasOf(i) { return "同学 " + (i < 9 ? "0" : "") + (i + 1); }
  function disp(s) {
    if (!DEMO) return s.name;
    var i = DATA.students.indexOf(s);
    return aliasOf(i < 0 ? 0 : i);
  }

  function loadData() {
    return fetch(DEMO ? "data-demo.csv" : "data.csv", { cache: "no-store" }).then(function (r) {
      if (!r.ok) throw new Error("no csv");
      return r.text();
    }).then(parseCsv).catch(function () { return INLINE; });
  }

  function parseCsv(txt) {
    txt = String(txt).replace(/^\uFEFF/, "");
    var lines = txt.split(/\r?\n/).filter(function (l) { return l.trim() && l[0] !== "#"; });
    var out = { updated: "", month: "", students: [] };
    var head = null;
    function split(line) {
      var res = [], cur = "", q = false;
      for (var i = 0; i < line.length; i++) {
        var ch = line[i];
        if (q) {
          if (ch === '"') { if (line[i + 1] === '"') { cur += '"'; i++; } else q = false; }
          else cur += ch;
        } else if (ch === '"') q = true;
        else if (ch === ",") { res.push(cur); cur = ""; }
        else cur += ch;
      }
      res.push(cur);
      return res.map(function (s) { return s.trim(); });
    }
    lines.forEach(function (line) {
      var c = split(line);
      /* meta,updated,2026-12-14 / meta,month,2026 年 12 月 */
      if (c[0] === "meta") { if (c[1] === "updated") out.updated = c[2] || ""; if (c[1] === "month") out.month = c[2] || ""; return; }
      /* 表头两写均可：student,name,dorm,km,month 或 name,dorm,km,month */
      if (c[0] === "student" && c[1] === "name") { head = c.slice(1); return; }
      if (c[0] === "name") { head = c; return; }
      var cols = head || ["name", "dorm", "km", "month"];
      /* 数据行：student,姓名,宿舍,累计里程,本月达标次数 */
      if (c[0] === "student") {
        var body = c.slice(1), o = {};
        cols.forEach(function (h, i) { o[h] = body[i]; });
        if (!o.name || o.name === "name" || o.name === "姓名") return;
        out.students.push({ name: o.name, dorm: o.dorm || o["宿舍"] || "", km: +(o.km || 0), month: +(o.month || 0), days: [], team: o.team || "" });
        return;
      }
      /* 兼容不带 student 前缀的 姓名,宿舍,里程,达标次数 */
      if (c.length >= 4) {
        out.students.push({ name: c[0], dorm: c[1], km: +c[2], month: +c[3], days: [] });
      }
    });
    if (!out.students.length) return INLINE;
    out.students.forEach(function (s) {
      s.sex = /^17/.test(s.dorm) ? "女" : "男";
      if (!s.month) s.month = 0;
      s.days = [];
      for (var z = 0; z < Math.min(15, s.month); z++) s.days.push(z);
    });
    if (DEMO) out.students.forEach(function (s, i) { s.name = aliasOf(i); });
    return out;
  }

  /* ---------------- 工具 ---------------- */
  function $(s, r) { return (r || document).querySelector(s); }
  function el(t, c, h) { var e = document.createElement(t); if (c) e.className = c; if (h != null) e.innerHTML = h; return e; }
  function fmt(n) { return (Math.round(n * 10) / 10).toFixed(0).replace(/\B(?=(\d{3})+(?!\d))/g, ","); }
  function hv(a, b) {
    var R = 6371, dLat = (b[1] - a[1]) * Math.PI / 180, dLon = (b[0] - a[0]) * Math.PI / 180;
    var la = (a[1] + b[1]) / 2 * Math.PI / 180;
    return Math.hypot(dLon * Math.cos(la), dLat) * R;
  }
  var DORM_C = { "17-101": "#C8102E", "17-102": "#D4562E", "17-103": "#C98A2B", "17-104": "#8E7B22",
    "18-117": "#3E7F6A", "18-121": "#3E6E9E", "18-220": "#5B5FA8", "18-222": "#7A54A0",
    "18-225": "#A0537E", "18-317": "#B0553F", "18-323": "#6E6A52", "18-325": "#4C7A8C" };

  /* ---------------- 版画（木刻风） ---------------- */
  var ART_N = 0;
  function art(kind, seed) {
    seed = seed || 0;
    var id = "a" + (ART_N++);
    function g(n) { return "url(#" + id + n + ")"; }
    function R(i) { var t = (i * 7919 + seed * 104729 + 1721) % 10007; return t / 10007; }

    var defs = '<defs>' +
      '<linearGradient id="' + id + 's" x1="0" y1="0" x2="0" y2="1">' +
      '<stop offset="0" stop-color="#1C060B"/><stop offset=".38" stop-color="#560E1A"/>' +
      '<stop offset=".70" stop-color="#961A2A"/><stop offset="1" stop-color="#C03442"/></linearGradient>' +
      '<radialGradient id="' + id + 'gl" cx=".5" cy=".5" r=".5">' +
      '<stop offset="0" stop-color="#F4CE8A" stop-opacity=".5"/><stop offset="1" stop-color="#F4CE8A" stop-opacity="0"/></radialGradient>' +
      '<radialGradient id="' + id + 'v" cx=".5" cy=".42" r=".84">' +
      '<stop offset=".46" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".38"/></radialGradient>' +
      '<pattern id="' + id + 'ht" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(40)">' +
      '<line x1="0" y1="0" x2="0" y2="5" stroke="#000" stroke-opacity=".5" stroke-width=".9"/></pattern>' +
      '</defs>';

    function ridge(y, amp, fill, op, n) {
      n = n || 11;
      var d = "M0 162 L0 " + y.toFixed(1), i;
      for (i = 0; i <= n; i++) {
        var x = i * 300 / n;
        d += "L" + x.toFixed(1) + " " + (y - amp * (0.28 + 0.72 * R(i * 3 + 1))).toFixed(1);
        if (i < n) d += "L" + (x + 300 / n * 0.5).toFixed(1) + " " + (y - amp * (0.05 + 0.28 * R(i * 5 + 2))).toFixed(1);
      }
      d += "L300 162Z";
      return '<path d="' + d + '" fill="' + fill + '"' + (op == null ? "" : ' opacity="' + op + '"') + '/>';
    }
    function figs(x, y, n, s) {
      var o = "";
      for (var i = 0; i < n; i++) {
        var fx = x + i * (s * 0.92), fy = y - (i % 2) * 1.6;
        o += '<g opacity=".95"><circle cx="' + fx.toFixed(1) + '" cy="' + fy.toFixed(1) + '" r="' + (s * 0.2).toFixed(1) + '" fill="#10060A"/>' +
          '<path d="M' + fx.toFixed(1) + ' ' + (fy + s * 0.16).toFixed(1) + ' l' + (s * 0.24).toFixed(1) + ' ' + (s * 0.52).toFixed(1) +
          ' h' + (-s * 0.48).toFixed(1) + ' z" fill="#10060A"/></g>';
      }
      return o;
    }
    function flag(x, y, s) {
      return '<g><line x1="' + x + '" y1="' + y + '" x2="' + x + '" y2="' + (y - s) + '" stroke="#120709" stroke-width="1.5"/>' +
        '<path d="M' + x + ' ' + (y - s) + ' q' + (s * 0.5) + ' ' + (s * 0.1) + ' ' + (s * 0.62) + ' ' + (s * 0.16) +
        ' q' + (-s * 0.3) + ' ' + (s * 0.1) + ' ' + (-s * 0.62) + ' ' + (s * 0.16) + ' z" fill="#C8102E"/></g>';
    }
    function starP(cx, cy, r, fill) {
      var p = "", i;
      for (i = 0; i < 10; i++) {
        var a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * 0.42 : r;
        p += (i ? "L" : "M") + (cx + Math.cos(a) * rr).toFixed(1) + " " + (cy + Math.sin(a) * rr).toFixed(1);
      }
      return '<path d="' + p + 'Z" fill="' + fill + '"/>';
    }
    function glow(cx, cy, r) {
      return '<ellipse cx="' + cx + '" cy="' + cy + '" rx="' + r + '" ry="' + (r * 0.6) + '" fill="' + g("gl") + '"/>';
    }
    function sky() {
      return '<rect width="300" height="160" fill="' + g("s") + '"/>' +
        '<g fill="#F3D9A6" opacity=".55"><circle cx="' + (30 + R(1) * 40).toFixed(0) + '" cy="' + (14 + R(2) * 10).toFixed(0) + '" r=".9"/>' +
        '<circle cx="' + (250 - R(3) * 40).toFixed(0) + '" cy="' + (12 + R(4) * 12).toFixed(0) + '" r=".7"/>' +
        '<circle cx="' + (150 + R(5) * 60).toFixed(0) + '" cy="' + (18 + R(6) * 8).toFixed(0) + '" r=".8"/>' +
        '<circle cx="' + (70 + R(7) * 30).toFixed(0) + '" cy="' + (26 + R(8) * 8).toFixed(0) + '" r=".6"/></g>';
    }
    function moon(x, y, r) {
      return '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="#F6E7C9" opacity=".9"/>' +
        '<circle cx="' + x + '" cy="' + y + '" r="' + (r + 3) + '" fill="#F6E7C9" opacity=".12"/>';
    }

    var farC = "#521824", midC = "#341018", nearC = "#1E0C12";
    var body = "", extraA = "";

    switch (kind) {
      case "start":
        body = ridge(112, 30, farC, .92) + ridge(128, 20, midC, 1) +
          '<rect y="120" width="300" height="42" fill="#2A0C14"/>' +
          '<path d="M0 122 Q75 117 150 122 T300 121 L300 133 Q225 128 150 133 T0 132Z" fill="#B42336" opacity=".4"/>' +
          '<g stroke="#E6D5B2" stroke-width="1.9" opacity=".92"><line x1="8" y1="131" x2="292" y2="129"/></g>' +
          '<g stroke="#E6D5B2" stroke-width="1.4" opacity=".7">' +
          '<line x1="30" y1="126" x2="30" y2="136"/><line x1="72" y1="126" x2="72" y2="136"/>' +
          '<line x1="114" y1="126" x2="114" y2="136"/><line x1="156" y1="126" x2="156" y2="136"/>' +
          '<line x1="198" y1="126" x2="198" y2="136"/><line x1="240" y1="126" x2="240" y2="136"/></g>' +
          glow(150, 122, 90) + figs(96, 122, 9, 6.4) + flag(186, 120, 17);
        break;

      case "block":
        body = ridge(110, 28, farC, .9) + ridge(132, 18, midC, 1) +
          '<rect y="132" width="300" height="30" fill="' + nearC + '"/>' +
          '<path d="M248 80 L300 104 L300 124 L248 96Z" fill="#F4CE8A" opacity=".16"/>' +
          '<g stroke="#0F0509" stroke-width="4" fill="none">' +
          '<path d="M236 162 L246 100 M264 162 L254 100"/></g>' +
          '<g stroke="#0F0509" stroke-width="2" fill="none">' +
          '<path d="M238 150 L262 126 M262 150 L238 126"/><path d="M240 136 L260 112 M260 136 L240 112"/></g>' +
          '<g fill="#0F0509"><rect x="238" y="94" width="24" height="7"/><rect x="243" y="74" width="14" height="20"/>' +
          '<path d="M239 74 L250 62 L261 74Z"/><rect x="248" y="66" width="4" height="8"/></g>' +
          '<g fill="#F4CE8A" opacity=".9"><rect x="246" y="80" width="8" height="7"/></g>' +
          '<g stroke="#C9B79A" stroke-width="1" opacity=".55">' +
          '<line x1="0" y1="140" x2="300" y2="140"/><line x1="0" y1="152" x2="300" y2="152"/>' +
          '<line x1="0" y1="140" x2="24" y2="152"/><line x1="32" y1="140" x2="56" y2="152"/>' +
          '<line x1="64" y1="140" x2="88" y2="152"/><line x1="96" y1="140" x2="120" y2="152"/>' +
          '<line x1="128" y1="140" x2="152" y2="152"/><line x1="160" y1="140" x2="184" y2="152"/>' +
          '<line x1="192" y1="140" x2="216" y2="152"/></g>' +
          '<g stroke="#C9B79A" stroke-width=".8" fill="none" opacity=".45">' +
          '<circle cx="20" cy="146" r="3.4"/><circle cx="84" cy="146" r="3.4"/>' +
          '<circle cx="148" cy="146" r="3.4"/><circle cx="212" cy="146" r="3.4"/></g>' +
          '<rect y="158" width="300" height="3" fill="#0E0508"/>';
        break;

      case "river":
        body = moon(244, 30, 9) + ridge(108, 26, farC, .9) +
          '<rect y="114" width="300" height="48" fill="#240A11"/>' +
          '<path d="M0 118 Q70 113 150 118 T300 117 L300 127 Q225 122 150 127 T0 126Z" fill="#A82033" opacity=".45"/>' +
          '<path d="M0 134 Q80 129 160 134 T300 133 L300 143 Q210 138 150 143 T0 142Z" fill="#7E1424" opacity=".45"/>' +
          '<path d="M206 30 L246 108 L214 108 Z" fill="#F6E7C9" opacity=".08"/>' +
          '<g fill="#120709"><path d="M96 110 l50 0 l-5 -6 l-40 0z"/><path d="M120 104 l6 -14 l3 14z"/></g>' +
          '<g stroke="#E6D5B2" stroke-width="1.2" opacity=".45"><line x1="26" y1="122" x2="70" y2="122"/><line x1="120" y1="137" x2="176" y2="137"/><line x1="208" y1="126" x2="262" y2="126"/></g>' +
          figs(150, 112, 5, 6.6) + flag(190, 110, 15);
        break;

      case "meeting":
      case "hall":
        body = ridge(116, 22, farC, .85) +
          '<rect y="126" width="300" height="36" fill="' + nearC + '"/>' +
          '<g fill="#0F0509">' +
          '<rect x="92" y="76" width="116" height="50"/>' +
          '<path d="M84 76 L150 50 L216 76 Z"/>' +
          '<rect x="100" y="62" width="100" height="14"/>' +
          '<path d="M92 62 L150 42 L208 62 Z"/>' +
          '<rect x="30" y="96" width="46" height="30"/><path d="M26 96 L53 84 L80 96 Z"/>' +
          '</g>' +
          '<g fill="#F4CE8A" opacity=".92">' +
          '<rect x="104" y="84" width="16" height="14"/><rect x="130" y="84" width="16" height="14"/>' +
          '<rect x="156" y="84" width="16" height="14"/><rect x="182" y="84" width="16" height="14"/>' +
          '<rect x="140" y="112" width="20" height="14"/></g>' +
          '<g fill="#F4CE8A" opacity=".2"><rect x="104" y="84" width="16" height="40"/><rect x="182" y="84" width="16" height="40"/>' +
          '<rect x="140" y="112" width="20" height="18"/></g>' +
          glow(150, 104, 70) +
          (kind === "hall"
            ? flag(110, 100, 20) + flag(150, 100, 24) + flag(190, 100, 20)
            : starP(150, 56, 5, "#C8102E")) +
          figs(122, 126, 5, 6.4);
        break;

      case "ford":
        body = ridge(104, 26, farC, .9) +
          '<path d="M0 162 L0 96 L46 84 L74 104 L74 162Z" fill="#22101A"/>' +
          '<path d="M300 162 L300 92 L254 80 L226 102 L226 162Z" fill="#22101A"/>' +
          '<rect y="126" width="300" height="36" fill="#240A11"/>' +
          '<path d="M0 130 Q60 124 120 130 T240 130 T300 128 L300 140 Q230 134 160 140 T0 144Z" fill="#A82033" opacity=".4"/>' +
          '<g fill="#0F0509"><path d="M118 122 l64 0 l-9 15 l-46 0z"/></g>' +
          '<g stroke="#E6D5B2" stroke-width="1.5" opacity=".75"><line x1="94" y1="122" x2="58" y2="152"/><line x1="206" y1="122" x2="242" y2="152"/></g>' +
          glow(150, 124, 60) + figs(136, 120, 5, 6.2);
        break;

      case "pass":
        body = ridge(98, 26, farC, .9) +
          '<path d="M0 162 L0 88 L40 74 L66 96 L66 162Z" fill="#22101A"/>' +
          '<path d="M300 162 L300 84 L260 72 L234 94 L234 162Z" fill="#22101A"/>' +
          '<g fill="#0F0509"><rect x="60" y="108" width="180" height="54"/>' +
          '<rect x="60" y="100" width="14" height="10"/><rect x="88" y="100" width="14" height="10"/>' +
          '<rect x="116" y="100" width="14" height="10"/><rect x="170" y="100" width="14" height="10"/>' +
          '<rect x="198" y="100" width="14" height="10"/><rect x="226" y="100" width="14" height="10"/>' +
          '<rect x="84" y="112" width="132" height="8" fill="#1A0A10"/></g>' +
          '<path d="M130 162 v-24 a20 20 0 0 1 40 0 v24z" fill="#2A0A10"/>' +
          '<g fill="#F4CE8A" opacity=".35"><path d="M140 162 v-20 a10 10 0 0 1 20 0 v20z"/></g>' +
          '<g stroke="#E6D5B2" stroke-width=".7" opacity=".25"><line x1="70" y1="126" x2="118" y2="126"/>' +
          '<line x1="182" y1="126" x2="230" y2="126"/><line x1="70" y1="140" x2="118" y2="140"/>' +
          '<line x1="182" y1="140" x2="230" y2="140"/></g>' +
          flag(206, 100, 20) + glow(150, 108, 60) + figs(96, 108, 4, 6);
        break;

      case "cross":
        body = ridge(108, 26, farC, .9) +
          '<rect y="122" width="300" height="40" fill="#240A11"/>' +
          '<path d="M-10 136 C40 124 58 152 100 140 S168 114 208 132 S268 154 310 138" stroke="#A82033" stroke-width="8" fill="none" opacity=".45"/>' +
          '<g stroke="#E8C78A" stroke-width="2.1" fill="none">' +
          '<path d="M34 134 L80 126"/><path d="M92 144 L138 132"/><path d="M150 130 L196 126"/><path d="M206 138 L252 130"/></g>' +
          '<g fill="#E8C78A"><path d="M80 126 l-6 -4 v8z"/><path d="M138 132 l-6 -4 v8z"/><path d="M196 126 l-6 -4 v8z"/><path d="M252 130 l-6 -4 v8z"/></g>' +
          figs(70, 128, 4, 6);
        break;

      case "boat":
        body = moon(250, 28, 8) + ridge(112, 22, farC, .85) +
          '<rect y="118" width="300" height="44" fill="#240A11"/>' +
          '<path d="M0 124 Q80 118 160 124 T300 123 L300 134 Q220 128 160 134 T0 133Z" fill="#A82033" opacity=".4"/>' +
          '<g fill="#0F0509"><path d="M104 124 q46 -9 92 0 q-10 17 -46 17 q-36 0 -46 -17z"/>' +
          '<line x1="150" y1="116" x2="150" y2="128" stroke="#0F0509" stroke-width="2"/>' +
          '<path d="M150 116 l26 -9 l-26 3z"/></g>' +
          '<g stroke="#E6D5B2" stroke-width="1.4" opacity=".6"><line x1="100" y1="140" x2="62" y2="154"/><line x1="204" y1="140" x2="242" y2="154"/></g>' +
          glow(150, 126, 58) + figs(132, 120, 4, 6.2);
        break;

      case "ferry":
        body = ridge(108, 24, farC, .9) +
          '<rect y="116" width="300" height="46" fill="#240A11"/>' +
          '<path d="M0 122 Q60 116 120 122 T240 122 T300 120 L300 134 Q230 128 160 134 T0 138Z" fill="#A82033" opacity=".42"/>' +
          '<g fill="#0F0509"><path d="M100 122 q52 -11 100 0 q-11 19 -50 19 q-39 0 -50 -19z"/></g>' +
          '<g fill="#F4CE8A" opacity=".9"><circle cx="44" cy="110" r="2.1"/><circle cx="62" cy="104" r="2.1"/>' +
          '<circle cx="80" cy="112" r="1.7"/><circle cx="256" cy="106" r="2.1"/><circle cx="272" cy="112" r="1.7"/></g>' +
          '<g stroke="#F4CE8A" stroke-width="1" opacity=".3"><line x1="44" y1="110" x2="98" y2="126"/><line x1="256" y1="106" x2="202" y2="126"/></g>' +
          glow(150, 124, 62) + figs(128, 118, 6, 6.2);
        break;

      case "bridge":
        body = '<rect width="300" height="160" fill="#1A0810"/>' +
          '<path d="M0 162 L0 92 L50 78 L88 100 L88 162Z" fill="#241018"/>' +
          '<path d="M300 162 L300 86 L244 74 L212 98 L212 162Z" fill="#241018"/>' +
          '<rect y="146" width="300" height="16" fill="#240A11"/>' +
          '<g stroke="#C9B79A" stroke-width="1.15" opacity=".8">' +
          '<line x1="88" y1="92" x2="212" y2="92"/><line x1="88" y1="101" x2="212" y2="101"/>' +
          '<line x1="88" y1="110" x2="212" y2="110"/><line x1="88" y1="119" x2="212" y2="119"/>' +
          '<line x1="88" y1="128" x2="212" y2="128"/></g>' +
          '<g stroke="#8E7B5A" stroke-width=".9" opacity=".75">' +
          '<line x1="88" y1="92" x2="212" y2="128"/><line x1="88" y1="128" x2="212" y2="92"/></g>' +
          '<g fill="#6A5030"><rect x="94" y="98" width="9" height="3.4"/><rect x="110" y="98" width="9" height="3.4"/>' +
          '<rect x="134" y="98" width="9" height="3.4"/><rect x="182" y="98" width="9" height="3.4"/>' +
          '<rect x="198" y="98" width="9" height="3.4"/></g>' +
          '<g fill="#10060A"><ellipse cx="150" cy="101" rx="7" ry="4.4"/></g>' +
          glow(150, 104, 60) + starP(150, 62, 5, "#C6A15B");
        break;

      case "snow":
        body = '<rect width="300" height="160" fill="#210911"/>' +
          '<path d="M0 104 L28 62 L50 80 L74 38 L100 74 L124 50 L150 84 L176 56 L200 82 L226 44 L252 78 L276 58 L300 80 L300 162 L0 162Z" fill="#2C1219"/>' +
          '<path d="M74 38 L94 64 L82 66 L98 82 L64 80 L78 64 L64 62Z" fill="#EFEADF" opacity=".93"/>' +
          '<path d="M226 44 L246 70 L234 72 L250 86 L216 84 L230 70 L216 68Z" fill="#EFEADF" opacity=".86"/>' +
          '<path d="M28 62 L46 84 L36 86 L50 98 L20 96 L32 84 L22 82Z" fill="#EFEADF" opacity=".8"/>' +
          '<path d="M150 84 L166 104 L156 106 L170 116 L138 114 L152 104 L140 102Z" fill="#EFEADF" opacity=".62"/>' +
          '<g stroke="#EFEADF" stroke-width=".8" opacity=".28"><line x1="6" y1="118" x2="86" y2="110"/>' +
          '<line x1="196" y1="128" x2="294" y2="118"/><line x1="0" y1="104" x2="60" y2="98"/></g>' +
          figs(126, 92, 5, 5.2) + figs(150, 104, 4, 5.2);
        break;

      case "field":
        body = ridge(100, 18, farC, .8) +
          '<rect y="104" width="300" height="58" fill="#2A1216"/>' +
          '<g fill="#3A1A1C" opacity=".95"><ellipse cx="66" cy="128" rx="46" ry="9"/>' +
          '<ellipse cx="182" cy="140" rx="58" ry="10"/><ellipse cx="252" cy="120" rx="32" ry="7"/>' +
          '<ellipse cx="120" cy="112" rx="30" ry="5"/></g>' +
          '<g stroke="#8E7B5A" stroke-width=".9" opacity=".45"><line x1="26" y1="110" x2="30" y2="128"/>' +
          '<line x1="34" y1="110" x2="36" y2="130"/><line x1="214" y1="106" x2="218" y2="124"/>' +
          '<line x1="222" y1="106" x2="224" y2="126"/><line x1="92" y1="106" x2="94" y2="122"/></g>' +
          '<g stroke="#EFEADF" stroke-width=".7" opacity=".14"><line x1="0" y1="106" x2="300" y2="102"/><line x1="0" y1="114" x2="300" y2="111"/></g>' +
          figs(104, 108, 5, 6) + flag(148, 108, 14) + figs(158, 108, 3, 6);
        break;

      case "gate":
        body = ridge(96, 22, farC, .85) +
          '<path d="M0 162 L0 60 L56 52 L86 72 L86 162Z" fill="#22101A"/>' +
          '<path d="M300 162 L300 56 L240 48 L212 70 L212 162Z" fill="#22101A"/>' +
          '<g stroke="#6A5030" stroke-width="1" opacity=".8"><line x1="86" y1="80" x2="86" y2="162"/>' +
          '<line x1="212" y1="78" x2="212" y2="162"/></g>' +
          '<g stroke="#D8C8A6" stroke-width="1.3" opacity=".7" fill="none">' +
          '<path d="M98 162 L126 112 L134 118 L110 162Z"/><path d="M202 162 L174 114 L166 120 L190 162Z"/></g>' +
          figs(144, 132, 5, 6.4) + starP(150, 74, 5, "#C6A15B") + glow(150, 96, 50);
        break;

      case "town":
        body = ridge(112, 20, farC, .8) +
          '<rect y="120" width="300" height="42" fill="#22101A"/>' +
          '<g fill="#10060A">' +
          '<path d="M10 120 v-20 h28 v20z"/><path d="M4 100 l20 -11 l20 11z"/>' +
          '<path d="M48 120 v-16 h24 v16z"/><path d="M42 104 l18 -10 l18 10z"/>' +
          '<path d="M84 120 v-24 h32 v24z"/><path d="M78 96 l22 -13 l22 13z"/>' +
          '<path d="M128 120 v-18 h28 v18z"/><path d="M122 102 l20 -11 l20 11z"/>' +
          '<path d="M166 120 v-26 h40 v26z"/><path d="M160 94 l26 -14 l26 14z"/>' +
          '<path d="M216 120 v-18 h26 v18z"/><path d="M210 102 l19 -11 l19 11z"/>' +
          '<path d="M250 120 v-22 h34 v22z"/><path d="M244 98 l23 -12 l23 12z"/></g>' +
          '<g fill="#F4CE8A" opacity=".8"><rect x="96" y="104" width="9" height="9"/><rect x="180" y="102" width="9" height="9"/>' +
          '<rect x="258" y="106" width="7" height="7"/><rect x="58" y="108" width="7" height="7"/></g>' +
          '<rect x="122" y="126" width="20" height="13" fill="#EFEADF" opacity=".85"/>' +
          '<g stroke="#8E7B5A" stroke-width=".7"><line x1="124" y1="130" x2="140" y2="130"/><line x1="124" y1="134" x2="140" y2="134"/></g>' +
          glow(150, 118, 55) + figs(150, 126, 4, 6) + flag(198, 122, 16);
        break;

      case "mountain":
        body = ridge(96, 40, farC, .9) + ridge(118, 26, midC, 1) +
          '<g stroke="#EFEADF" stroke-width="1.8" opacity=".5" fill="none">' +
          '<path d="M0 112 l30 -16 l18 12 l24 -18 l22 18 l26 -16 l24 18 l26 -16 l26 18 l30 -14"/>' +
          '<path d="M0 124 l30 -16 l18 12 l24 -18 l22 18 l26 -16 l24 18 l26 -16 l26 18 l30 -14" opacity=".55"/></g>' +
          '<g fill="#10060A"><rect x="176" y="112" width="6" height="20"/></g>' +
          flag(179, 112, 22) + figs(130, 118, 4, 6) + starP(234, 46, 4, "#F4CE8A");
        break;

      case "end":
        body = '<rect width="300" height="160" fill="#2A0A10"/>' +
          '<g opacity=".55">' + starP(150, 52, 40, "#7E1424") + '</g>' +
          ridge(132, 16, nearC, 1) +
          '<g fill="#10060A"><rect x="139" y="58" width="22" height="76"/>' +
          '<rect x="130" y="130" width="40" height="9"/><rect x="134" y="66" width="32" height="6"/></g>' +
          starP(150, 74, 7, "#E8C78A") +
          '<g stroke="#EFEADF" stroke-width=".7" opacity=".3"><line x1="150" y1="86" x2="150" y2="126"/></g>' +
          glow(150, 70, 80) + figs(96, 132, 5, 6.4) + figs(186, 132, 5, 6.4) + flag(206, 130, 18);
        break;

      default:
        body = ridge(112, 26, farC, .9) + ridge(130, 18, midC, 1) + figs(140, 122, 4, 6.4);
    }

    var inner = body;
    if (seed % 2) inner = '<g transform="translate(300,0) scale(-1,1)">' + inner + '</g>';

    return '<svg class="art" viewBox="0 0 300 160" preserveAspectRatio="xMidYMid slice" aria-hidden="true">' +
      defs + sky() + inner +
      '<rect width="300" height="160" fill="' + g("ht") + '" opacity=".15"/>' +
      '<rect width="300" height="160" fill="' + g("v") + '"/>' +
      '<rect x="4.5" y="4.5" width="291" height="151" fill="none" stroke="#C6A15B" stroke-width=".7" opacity=".38"/>' +
      '</svg>';
  }

  /* ---------------- 地图 ---------------- */
  var G = window.GEO;
  var P = { x: null, y: null, sc: 1, ox: 0, oy: 0 };

  function setupProj() {
    var bb = G.bbox, pad = 34;
    var W = 1200, H = 720;
    var k = Math.cos((bb[1] + bb[3]) / 2 * Math.PI / 180);
    var w = (bb[2] - bb[0]) * k, h = (bb[3] - bb[1]);
    P.sc = Math.min((W - 2 * pad) / w, (H - 2 * pad) / h);
    P.ox = pad + (W - 2 * pad - w * P.sc) / 2;
    P.oy = pad + (H - 2 * pad - h * P.sc) / 2;
    P.k = k; P.bb = bb;
    P.x = function (lon) { return P.ox + (lon - bb[0]) * k * P.sc; };
    P.y = function (lat) { return P.oy + (bb[3] - lat) * P.sc; };
  }
  function pathOf(pts) {
    if (!pts || !pts.length) return "";
    var d = "M" + P.x(pts[0][0]).toFixed(1) + " " + P.y(pts[0][1]).toFixed(1);
    for (var i = 1; i < pts.length; i++) d += "L" + P.x(pts[i][0]).toFixed(1) + " " + P.y(pts[i][1]).toFixed(1);
    return d;
  }

  function renderRoute(total, nextIdx) {
    var svg = $("#map");
    var bb = G.bbox;
    var walk = total / TOTAL;
    var route = G.route, tail = G.tail;

    /* 分段：累计距离 -> 已走/未走 */
    var cum = [0], i;
    for (i = 1; i < route.length; i++) cum[i] = cum[i - 1] + hv(route[i - 1], route[i]);
    var full = cum[cum.length - 1];
    var target = full * walk;
    var bi = 1;
    while (bi < route.length - 1 && cum[bi] < target) bi++;
    var t = (target - cum[bi - 1]) / Math.max(1e-6, cum[bi] - cum[bi - 1]);
    var cur = route[bi - 1].slice();
    cur[0] += (route[bi][0] - route[bi - 1][0]) * t;
    cur[1] += (route[bi][1] - route[bi - 1][1]) * t;

    var donePts = route.slice(0, bi).concat([cur]);
    var waitPts = [cur].concat(route.slice(bi));

    var s = "";
    /* 省界 */
    (G.prov || []).forEach(function (p) {
      var rings = p[1];
      for (var r = 0; r < rings.length; r++) {
        var pts = rings[r];
        if (!pts || pts.length < 3) continue;
        s += '<path d="' + pathOf(pts) + 'Z" fill="#FBF7EE" stroke="#E2D7C2" stroke-width=".7" opacity=".9"/>';
      }
    });
    /* 底图 */
    s += '<rect x="0" y="0" width="1200" height="720" fill="#FCFAF4"/>';
    (G.prov || []).forEach(function (p) {
      var rings = p[1];
      for (var r = 0; r < rings.length; r++) {
        var pts = rings[r];
        if (!pts || pts.length < 3) continue;
        s += '<path d="' + pathOf(pts) + 'Z" fill="#FBF7EE" stroke="#E4DAC6" stroke-width=".65"/>';
      }
    });
    /* 路线 */
    s += '<path d="' + pathOf(route) + '" fill="none" stroke="#DCCDB0" stroke-width="6.5" stroke-linecap="round" stroke-linejoin="round"/>';
    s += '<path d="' + pathOf(donePts) + '" fill="none" stroke="#C8102E" stroke-width="4.4" stroke-linecap="round" stroke-linejoin="round" opacity=".92"/>';
    s += '<path d="' + pathOf(donePts) + '" fill="none" stroke="#F0677A" stroke-width="1.2" opacity=".75"/>';

    /* 尾声（会宁方向） */
    if (tail && tail.length > 1) {
      s += '<path d="' + pathOf(tail) + '" fill="none" stroke="#DCCDB0" stroke-width="3" stroke-dasharray="5 6" opacity=".8"/>';
    }

    /* 下一站连线 */
    var cum2 = cumAll();
    var nIdx = Math.min(nextIdx, G.nodes.length - 1);
    var nd0 = G.nodes[nIdx];
    var ndKm = projKm(nd0, cum2);
    var toGoKm = Math.max(1, Math.round((ndKm - target) / Math.max(1e-6, full) * TOTAL));
    var nx = P.x(nd0.x), ny = P.y(nd0.y);
    var cxp = P.x(cur[0]), cyp = P.y(cur[1]);
    s += '<path d="M' + cxp + ' ' + cyp + 'L' + nx + ' ' + ny + '" stroke="#C6A15B" stroke-width="1.3" stroke-dasharray="4 5" opacity=".8"/>';
    s += '<text class="lb-cur" x="' + (cxp + 9) + '" y="' + (cyp - 9) + '">当前位置 · 还差 ' + fmt(toGoKm) + ' km</text>';

    /* 节点：先放主节点标签，再放次节点 */
    var infos = G.nodes.map(function (nd, idx) {
      var major = ["于都", "吴起镇", "遵义会议", "湘江战役", "飞夺泸定桥", "过草地", "巧渡金沙江",
        "四渡赤水", "翻越夹金山", "腊子口", "会宁会师", "哈达铺"].indexOf(nd.n) >= 0;
      var key = ["于都", "吴起镇", "会宁会师"].indexOf(nd.n) >= 0;
      return { nd: nd, idx: idx, x: P.x(nd.x), y: P.y(nd.y), major: major, key: key, done: idx < nextIdx };
    });
    var placed = [];
    var order = infos.slice().sort(function (a, b) { return (b.major ? 1 : 0) - (a.major ? 1 : 0); });
    order.forEach(function (it) {
      var show = MOBILE ? it.key : (it.major || it.nd.n !== "会宁会师");
      if (!show) return;
      var dir = pickDir(it.x, it.y, placed, it.nd.n.length, it.nd);
      if (!dir) return;
      it.dir = dir;
      var tx = it.x + dir[0], ty = it.y + dir[1];
      var anchor = dir[0] > 3 ? "start" : (dir[0] < -3 ? "end" : "middle");
      placed.push({ x: tx, y: ty, w: it.nd.n.length * (it.major ? 9.6 : 8.6) + 8, h: 13, anchor: anchor });
    });

    infos.forEach(function (it) {
      var r = it.major ? 5.2 : 3.2, x = it.x, y = it.y;
      s += '<g class="nd" data-i="' + it.idx + '"><title>' + it.nd.n + " · " + it.nd.d + "</title>";
      if (it.major) s += '<circle cx="' + x + '" cy="' + y + '" r="' + (r + 5.5) + '" fill="' + (it.done ? "#FBE4E2" : "#F8F3E7") + '" opacity=".95"/>';
      s += '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + (it.done ? "#C8102E" : "#FFFFFF") + '" stroke="' + (it.done ? "#8E0B20" : "#BFAF93") + '" stroke-width="1.6"/>';
      if (it.major) s += starFillJS(x, y, r * .92, it.done ? "#FFF" : "#BFAF93");
      s += '</g>';
    });

    /* 标签（压在最上层） */
    infos.forEach(function (it) {
      if (!it.dir) return;
      var tx = it.x + it.dir[0], ty = it.y + it.dir[1];
      var anchor = it.dir[0] > 3 ? "start" : (it.dir[0] < -3 ? "end" : "middle");
      s += '<text class="' + (it.major ? "lb-mj" : "lb") + '" x="' + tx.toFixed(1) + '" y="' + ty.toFixed(1) + '" text-anchor="' + anchor + '">' + it.nd.n + '</text>';
    });

    /* 当前位置 */
    if (!STATIC) {
      s += '<circle cx="' + P.x(cur[0]) + '" cy="' + P.y(cur[1]) + '" r="6" fill="none" stroke="#C8102E" stroke-width="2.4" opacity=".9">' +
        '<animate attributeName="r" values="6;18;6" dur="2.4s" repeatCount="indefinite"/>' +
        '<animate attributeName="opacity" values=".9;0;.9" dur="2.4s" repeatCount="indefinite"/></circle>';
    }
    s += '<circle cx="' + P.x(cur[0]) + '" cy="' + P.y(cur[1]) + '" r="4.4" fill="#C8102E" stroke="#fff" stroke-width="2"/>';

    svg.innerHTML = s;
  }

  function starFillJS(cx, cy, r, fill) {
    var p = "", i;
    for (i = 0; i < 10; i++) {
      var ang = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * .42 : r;
      p += (i ? "L" : "M") + (cx + Math.cos(ang) * rr).toFixed(2) + " " + (cy + Math.sin(ang) * rr).toFixed(2);
    }
    return '<path d="' + p + 'Z" fill="' + fill + '"/>';
  }

  function pickDir(x, y, placed, len, nd) {
    var cands = [[0, -12], [11, -8], [-11, -8], [12, 5], [-12, 5], [0, 16], [14, -15], [-14, -15],
      [18, 11], [-18, 11], [0, -24], [22, -3], [-22, -3]];
    for (var c = 0; c < cands.length; c++) {
      var d = cands[c];
      var tx = x + d[0], ty = y + d[1];
      var w = len * 9 + 8;
      var anchor = d[0] > 3 ? "start" : (d[0] < -3 ? "end" : "middle");
      var x0 = anchor === "start" ? tx : (anchor === "end" ? tx - w : tx - w / 2);
      var ok = true;
      for (var i = 0; i < placed.length; i++) {
        var q = placed[i];
        var q0 = q.anchor === "start" ? q.x : (q.anchor === "end" ? q.x - q.w : q.x - q.w / 2);
        if (x0 < q0 + q.w && x0 + w > q0 && ty - 11 < q.y + 4 && ty + 3 > q.y - 12) { ok = false; break; }
      }
      if (ok) return d;
    }
    return null;
  }

  /* ---------------- 渲染 ---------------- */
  function renderHero(total, reached, dormAvg) {
    $("#heroKm").textContent = fmt(total);
    $("#goalKm").textContent = fmt(TOTAL);
    $("#heroPct").textContent = (total / TOTAL * 100).toFixed(1) + "%";
    var ribbon = $("#ribbon");
    ribbon.innerHTML = '<i id="barFill"></i>';
    var fill = $("#barFill");
    if (STATIC) { fill.style.width = (total / TOTAL * 100) + "%"; }
    else setTimeout(function () { fill.style.transition = "width 1.1s cubic-bezier(.2,.7,.2,1)"; fill.style.width = (total / TOTAL * 100) + "%"; }, 120);

    var doneN = DATA.students.filter(function (s) { return s.month >= MONTH_GOAL; }).length;
    $("#s1").textContent = doneN + " / " + DATA.students.length;
    $("#s1n").textContent = "第一周期达标（≥" + MONTH_GOAL + " km）";
    $("#s2").textContent = Math.max(0, countReached(total)) + " / " + G.nodes.length;
    $("#s2n").textContent = "已抵达节点";
    $("#s3").textContent = dormAvg.toFixed(1) + " km";
    $("#s3n").textContent = "宿舍人均累计";
  }

  function countReached(total) {
    var cum = cumAll();
    var full = cum[cum.length - 1];
    var t = full * total / TOTAL;
    return G.nodes.map(function (nd) { return projKm(nd, cum); }).filter(function (k) { return k <= t + 1e-6; }).length;
  }

  function projKm(nd, cum) {
    var best = 0, bd = 1e9;
    for (var i = 0; i < G.route.length; i++) {
      var d = hv([nd.x, nd.y], G.route[i]);
      if (d < bd) { bd = d; best = i; }
    }
    return cum[best];
  }

  function renderToday() {
    var d = new Date();
    var md = pad(d.getMonth() + 1) + "-" + pad(d.getDate());
    var hits = (window.CAL || []).filter(function (c) { return c[0] === md; });
    if (!hits.length) {
      // 就近显示最近的前一条（按一年循环）
      var all = (window.CAL || []).slice().sort(function (a, b) { return a[0] < b[0] ? -1 : 1; });
      var back = all.filter(function (c) { return c[0] <= md; });
      hits = back.length ? [back[back.length - 1]] : [all[all.length - 1]];
      var delay = true;
    }
    var html = '<div class="tl">历史上的今天</div><div class="tc">';
    hits.slice(0, 2).forEach(function (c, i) {
      html += '<div><b>' + c[0].replace("-", " 月 ") + " 日 · " + c[1] + " 年</b>" + c[2] +
        (c[3] ? '<em>' + c[3] + '</em>' : "") + '</div>';
    });
    html += '</div>';
    $("#today").innerHTML = html;
  }

  function renderCards(total) {
    var box = $("#cards"), reachedN = countReached(total);
    LAST.reached = reachedN; LAST.total = total;
    $("#cardCnt").textContent = window.CARDS.length;
    box.innerHTML = "";
    window.CARDS.forEach(function (c, i) {
      var done = i < reachedN;
      var d = el("div", "tli" + (done ? "" : " locked"));
      d.innerHTML = '<span class="tnode"></span><span class="tidx">No.' + c.i + '</span>' +
        '<div class="tart">' + art(c.art, i) + (c.star ? '<span class="tstar">★</span>' : '') + '</div>' +
        '<div class="tbody">' +
        '<div class="tdate">' + c.d + '</div>' +
        '<h4>' + c.n + '</h4>' +
        '<div class="tmeta">' + c.p + (done ? ' · 已抵达' : ' · 未抵达') + '</div>' +
        '</div>' +
        '<span class="tmore">点开详情 ›</span>';
      d.onclick = function () { openNode(i); };
      box.appendChild(d);
    });
  }

  var LAST = { reached: 0, total: 0 };

  function openNode(i) {
    var c = window.CARDS[i], done = i < LAST.reached;
    var m = $("#modal"), body = $("#modalBody");
    var qs = encodeURIComponent(c.n + " 长征");
    body.innerHTML =
      '<div class="mhero">' + art(c.art, i) + '</div>' +
      '<div class="mbody">' +
      '<div class="mno">第 ' + c.i + ' 站' + (c.star ? '<i>★ 重大节点</i>' : '') +
      '<span class="mst">' + (done ? "已抵达" : "尚未抵达") + '</span></div>' +
      '<h3>' + c.n + '</h3>' +
      '<div class="mmeta">' + c.d + ' · ' + c.p + '</div>' +
      '<p class="mt">' + c.t + '</p>' +
      (c.q ? '<blockquote>' + c.q + '</blockquote>' : '') +
      '<div class="msrc">史料来源：' + c.src + '</div>' +
      '<div class="mact">' +
      (c.doc ? '<a href="' + c.doc + '" target="_blank" rel="noopener">读官方党史原文 ↗</a>' : '') +
      (c.vid ? '<a href="' + c.vid + '" target="_blank" rel="noopener">看央视纪录片片段 ↗</a>' : '') +
      '</div></div>';
    m.hidden = false;
    document.body.style.overflow = "hidden";
    var sh = m.querySelector(".sheet"); if (sh) sh.scrollTop = 0;
  }

  function closeNode() {
    $("#modal").hidden = true;
    document.body.style.overflow = "";
  }

  function bindTimeline() {
    var rail = $("#cards");
    var step = 250;
    var p = $("#tlPrev"), n = $("#tlNext");
    if (p) p.onclick = function () { rail.scrollBy({ left: -step * 2, behavior: "smooth" }); };
    if (n) n.onclick = function () { rail.scrollBy({ left: step * 2, behavior: "smooth" }); };
    var barsHandler = function (e) {
      var t = e.target;
      if (t && t.closest && t.closest("[data-close]")) { closeNode(); return; }
    };
    var m = $("#modal");
    if (m) m.addEventListener("click", barsHandler);
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") closeNode();
    });
  }

  /* 我的 */
  var ME = null;
  function renderMine(total) {
    var sel = $("#meSelect");
    sel.innerHTML = DATA.students.map(function (s, i) { return '<option value="' + i + '">' + (DEMO ? aliasOf(i) : s.name + "（" + s.dorm + "）") + '</option>'; }).join("");
    var KEY = DEMO ? "zt_me_demo" : "zt_me";
    var saved = 0;
    try { saved = +localStorage.getItem(KEY) || 0; } catch (e) { saved = 0; }
    if (saved >= DATA.students.length) saved = 0;
    sel.value = saved;
    ME = DATA.students[saved];
    sel.onchange = function () {
      try { localStorage.setItem(KEY, sel.value); } catch (e) { }
      ME = DATA.students[+sel.value];
      paintMine(total);
    };
    paintMine(total);
  }

  function paintMine(total) {
    var s = ME;
    var byKm = DATA.students.slice().sort(function (a, b) { return b.km - a.km; });
    var rank = byKm.findIndex(function (x) { return x.name === s.name; }) + 1;
    var room = DATA.students.filter(function (x) { return x.dorm === s.dorm; });
    var roomRank = room.slice().sort(function (a, b) { return b.km - a.km; }).findIndex(function (x) { return x.name === s.name; }) + 1;
    var roomSum = room.reduce(function (a, b) { return a + b.km; }, 0);
    var avgAll = total / DATA.students.length;
    $("#mine").innerHTML =
      '<div class="minehead"><b>' + disp(s) + '</b><span>' + (DEMO ? '匿名展示' : s.dorm + ' 舍 · ' + (s.sex || "") + '生宿舍' + (s.team ? ' · ' + s.team + '训练' : '')) + '</span>' +
      '<span class="rm">班级排名 ' + rank + ' / ' + DATA.students.length + '</span></div>' +
      
      '<div class="minegrid">' +
      '<div class="mb"><b>' + fmt(s.km) + '</b><span>累计里程 km</span><small>全班人均 ' + avgAll.toFixed(1) + ' km</small></div>' +
      (DEMO
        ? '<div class="mb"><b>' + Math.round(s.km / total * 100) + '%</b><span>占全班总里程</span><small>全班合计 ' + fmt(total) + ' km</small></div>'
        : '<div class="mb"><b>' + roomRank + ' / ' + room.length + '</b><span>宿舍内排名</span><small>' + s.dorm + ' 舍人均 ' + (roomSum / room.length).toFixed(1) + ' km</small></div>') +
      '<div class="mb"><b>' + (s.km / TOTAL * 100).toFixed(1) + '%</b><span>个人占全程</span><small>全程 ' + fmt(TOTAL) + ' km</small></div>' +
      '</div>' +
      '<div class="minenote">' + (s.month >= 15 ? '第一周期已达标' : '第一周期未达标') +
      (s.km > avgAll ? '，比全班人均多 ' + (s.km - avgAll).toFixed(1) + ' km' : '，还差 ' + (avgAll - s.km).toFixed(1) + ' km 达到人均') +
      '。数据每周由体育委员汇总，不额外布置任何跑步任务。</div>';

    /* 足迹条高亮 */
    document.querySelectorAll(".bars i").forEach(function (b) {
      if (b.dataset.n === s.name) b.classList.add("me");
    });
  }

  function renderBars(total) {
    var box = $("#bars");
    box.innerHTML = "";
    var arr = DATA.students.slice().sort(function (a, b) { return b.km - a.km; });
    var max = arr[0].km;
    arr.forEach(function (s) {
      var b = el("i");
      b.dataset.d = s.dorm; b.dataset.n = s.name;
      b.style.height = Math.max(6, s.km / max * 100) + "%";
      b.style.background = DEMO ? "#A6414E" : (DORM_C[s.dorm] || "#C9BBA3");
      b.title = disp(s) + " · " + (DEMO ? "" : s.dorm + " · ") + s.km + " km";
      box.appendChild(b);
    });
    $("#barCnt").textContent = arr.length;

    var chips = $("#chips");
    var dorms = Array.from(new Set(DATA.students.map(function (s) { return s.dorm; }))).sort();
    if (DEMO) { chips.innerHTML = ""; chips.style.display = "none"; return; }
    chips.innerHTML = '<button class="on" data-d="all">全部宿舍</button>' +
      dorms.map(function (d) { return '<button data-d="' + d + '">' + d + '</button>'; }).join("");
    chips.onclick = function (e) {
      var b = e.target.closest("button"); if (!b) return;
      chips.querySelectorAll("button").forEach(function (x) { x.classList.remove("on"); });
      b.classList.add("on");
      var d = b.dataset.d;
      box.querySelectorAll("i").forEach(function (x) {
        x.style.opacity = (d === "all" || x.dataset.d === d) ? "1" : ".22";
      });
    };
  }

  function renderBoards() {
    var rooms = {};
    DATA.students.forEach(function (s) {
      rooms[s.dorm] = rooms[s.dorm] || [];
      rooms[s.dorm].push(s);
    });
    var all = Object.keys(rooms).map(function (d) {
      var arr = rooms[d], sum = arr.reduce(function (a, b) { return a + b.km; }, 0);
      return { d: d, n: arr.length, avg: sum / arr.length };
    });
    /* 1—2 人的宿舍，人均就等于那一两个人的里程，和 3—4 人宿舍不可比，单独说明、不参与排名 */
    var small = all.filter(function (x) { return x.n < 3; });
    var list = all.filter(function (x) { return x.n >= 3; }).sort(function (a, b) { return b.avg - a.avg; });
    var max = list[0] ? list[0].avg : 1;
    $("#dormList").innerHTML = list.map(function (x, i) {
      return '<div class="row' + (i === 0 ? " top1" : "") + '"><span class="dot" style="background:' + (DORM_C[x.d] || "#C9BBA3") + '"></span>' +
        '<span class="nm">' + x.d + ' 舍</span><span class="bar"><i style="width:' + (x.avg / max * 100) + '%;background:' + (DORM_C[x.d] || "#C9BBA3") + '"></i></span>' +
        '<span class="vv">' + x.avg.toFixed(1) + '</span></div>';
    }).join("");
    var note = $("#dormNote");
    if (note) {
      note.textContent = small.length
        ? small.map(function (x) { return x.d + "（" + x.n + " 人）"; }).join("、") +
          (DEMO ? " 人数不足 3 人，人均波动大，不参与排名。" : " 人数不足 3 人，人均波动大，不参与排名；蓝色/红色柱子仍包含这些宿舍的同学。")
        : "";
    }

    var top = DATA.students.slice().sort(function (a, b) { return b.km - a.km; }).slice(0, 10);
    var tmax = top[0].km;
    $("#topList").innerHTML = top.map(function (s, i) {
      return '<div class="row' + (i === 0 ? " top1" : "") + '"><span class="dot" style="background:' + (DEMO ? "#A6414E" : (DORM_C[s.dorm] || "#C9BBA3")) + '"></span>' +
        '<span class="nm">' + disp(s) + (s.team ? '<em class="tm">校队</em>' : '') + '</span><span class="bar"><i style="width:' + (s.km / tmax * 100) + '%;background:' + (DEMO ? "#A6414E" : (DORM_C[s.dorm] || "#C9BBA3")) + '"></i></span>' +
        '<span class="vv">' + (Math.round(s.km * 10) / 10).toFixed(1) + ' km</span></div>';
    }).join("");
  }

  /* ---------------- 启动 ---------------- */
  function boot() {
    setupProj();
    loadData().then(function (d) {
      DATA = d;
      var total = DATA.students.reduce(function (a, b) { return a + b.km; }, 0);
      var reached = countReached(total);
      var roomAvg = {};
      DATA.students.forEach(function (s) { (roomAvg[s.dorm] = roomAvg[s.dorm] || []).push(s.km); });
      var avgs = Object.keys(roomAvg)
        .filter(function (k) { return roomAvg[k].length >= 3; })
        .map(function (k) { var a = roomAvg[k]; return a.reduce(function (x, y) { return x + y; }, 0) / a.length; });
      var topAvg = Math.max.apply(null, avgs);
      var nextIdx = reached;
      var next = G.nodes[Math.min(nextIdx, G.nodes.length - 1)];
      var prevKm = nextIdx > 0 ? projKm(G.nodes[nextIdx - 1], cumAll()) : 0;
      var nextKm = projKm(next, cumAll());
      var routeKm = cumAll()[cumAll().length - 1];
      var toGo = Math.max(0, Math.round((nextKm - routeKm * total / TOTAL) / Math.max(1e-6, routeKm) * 12500));
      $("#nextNode").innerHTML = "下一站 <b>" + next.n + "</b> · 还差 " + fmt(Math.max(1, toGo)) + " km";

      renderHero(total, reached, topAvg);
      renderToday();
      renderRoute(total, nextIdx);
      renderCards(total);
      bindTimeline();
      var dl = /[?&]node=(\d+)/.exec(location.search);
      if (dl) openNode(Math.max(0, Math.min(+dl[1] - 1, window.CARDS.length - 1)));
      renderMine(total);
      renderBars(total);
      renderBoards();
      if (DEMO) { var bd = document.querySelector(".badge"); if (bd) bd.textContent = "匿名展示 · 编号代替姓名"; }
      if (DEMO) { var bs = $("#barSub"); if (bs) bs.textContent = "每条长度 = 个人累计里程（已隐藏宿舍归属）"; }
      $("#updated").textContent = "最后更新 " + (DATA.updated || "—") + " · 台账由体育委员每周汇总，本页自动读取";

      /* 手机标签重绘 */
      window.addEventListener("resize", debounce(function () {
        MOBILE = window.innerWidth < 760;
        renderRoute(total, nextIdx);
      }, 200));
    });
  }

  var _cum = null;
  function cumAll() {
    if (_cum) return _cum;
    var c = [0];
    for (var i = 1; i < G.route.length; i++) c[i] = c[i - 1] + hv(G.route[i - 1], G.route[i]);
    _cum = c; return c;
  }
  function pad(n) { return (n < 10 ? "0" : "") + n; }
  function debounce(f, t) { var h; return function () { clearTimeout(h); h = setTimeout(f, t); }; }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
