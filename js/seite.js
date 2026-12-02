(function () {
  'use strict';
  var html = document.documentElement;
  var bewegt = html.classList.contains('bewegt');
  var fein = matchMedia('(hover: hover) and (pointer: fine)').matches;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var klemme = function (v, a, b) { return v < a ? a : v > b ? b : v; };
  var TEL = '+41767395618', MAIL = 'info@webfassade.ch';

  /* ---------- Zeit und Status: gleiche Logik wie in den Entwürfen, Zeitzone Zürich ---------- */
  // ponytail: Feiertage und Ferien fehlen; bei Bedarf eine Liste mit Daten ergänzen.
  var TAGE = ['so', 'mo', 'di', 'mi', 'do', 'fr', 'sa'];
  var TAG_LANG = { mo: 'Montag', di: 'Dienstag', mi: 'Mittwoch', do: 'Donnerstag', fr: 'Freitag', sa: 'Samstag', so: 'Sonntag' };
  var TAG_9_18 = [['09:00', '18:00']], MITTAG_ABEND = [['11:00', '14:00'], ['17:00', '22:00']];
  var BUERO = { mo: TAG_9_18, di: TAG_9_18, mi: TAG_9_18, do: TAG_9_18, fr: TAG_9_18 };
  var BEISPIEL = { di: MITTAG_ABEND, mi: MITTAG_ABEND, do: MITTAG_ABEND, fr: [['11:00', '14:00'], ['17:00', '23:00']], sa: [['11:00', '23:00']], so: [['17:00', '21:30']] };
  var toMin = function (t) { var p = t.split(':'); return Number(p[0]) * 60 + Number(p[1]); };
  var fmt = function (t) { return t.replace(':', '.'); };
  var zwei = function (n) { return (n < 10 ? '0' : '') + n; };

  function jetzt() {
    try {
      var teile = new Intl.DateTimeFormat('en-US', { timeZone: 'Europe/Zurich', weekday: 'short', hour: 'numeric', minute: 'numeric', hourCycle: 'h23' }).formatToParts(new Date());
      var p = {}; teile.forEach(function (x) { p[x.type] = x.value; });
      var dow = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(p.weekday);
      if (dow < 0) throw new Error('Wochentag');
      var h = Number(p.hour) % 24, m = Number(p.minute);
      return { dow: dow, min: h * 60 + m, zeit: zwei(h) + '.' + zwei(m) };
    } catch (e) { var d = new Date(); return { dow: d.getDay(), min: d.getHours() * 60 + d.getMinutes(), zeit: zwei(d.getHours()) + '.' + zwei(d.getMinutes()) }; }
  }
  function lage(n, zeiten) {
    var heute = zeiten[TAGE[n.dow]] || [], i, k, z;
    for (i = 0; i < heute.length; i++) if (n.min >= toMin(heute[i][0]) && n.min < toMin(heute[i][1])) return { offen: true, bis: heute[i][1] };
    for (i = 0; i < heute.length; i++) if (toMin(heute[i][0]) > n.min) return { offen: false, ab: heute[i][0], wann: 'heute' };
    for (i = 1; i <= 7; i++) {
      k = TAGE[(n.dow + i) % 7]; z = zeiten[k];
      if (z && z.length) return { offen: false, ab: z[0][0], wann: i === 1 ? 'morgen' : 'am ' + TAG_LANG[k] };
    }
  }
  var textBuero = function (l) { return l.offen ? 'Jetzt erreichbar bis ' + fmt(l.bis) : 'Wieder erreichbar ' + l.wann + ' ab ' + fmt(l.ab); };
  var textLaden = function (l) { return l.offen ? 'Geöffnet, schliesst um ' + fmt(l.bis) : 'Geschlossen, öffnet ' + l.wann + ' ' + fmt(l.ab); };
  function zeigeZeit() {
    var n = jetzt(), b = lage(n, BUERO), d = lage(n, BEISPIEL), laden = $('[data-laden]');
    $$('[data-status]').forEach(function (el) { el.classList.toggle('offen', b.offen); el.firstElementChild.textContent = textBuero(b); });
    laden.classList.toggle('offen', d.offen);
    laden.firstElementChild.textContent = textLaden(d);
    $('[data-uhr]').textContent = n.zeit;
  }
  zeigeZeit();
  setInterval(zeigeZeit, 20000);

  /* ---------- Anfrage-Knopf wie in den Entwürfen: fertige Nachricht per E-Mail oder SMS ---------- */
  var betrieb = $('#a-betrieb'), ort = $('#a-ort');
  function nachricht() {
    var b = betrieb.value.trim(), o = ort.value.trim();
    return 'Guten Tag Jeton Bardhaj\n\nIch hätte gerne einen kostenlosen Website-Entwurf für ' + (b || 'meinen Betrieb') + (o ? ' in ' + o : '') + '.\n\nFreundliche Grüsse';
  }
  function aktualisiere() {
    var text = nachricht(), b = betrieb.value.trim();
    $('#a-vorschau').textContent = text;
    $('[data-weg="mail"]').href = 'mailto:' + MAIL + '?subject=' + encodeURIComponent('Entwurf für ' + (b || 'meine Website')) + '&body=' + encodeURIComponent(text);
    $('[data-weg="sms"]').href = 'sms:' + TEL + '?&body=' + encodeURIComponent(text);
    $('[data-weg="wa"]').href = 'https://wa.me/' + TEL.replace('+', '') + '?text=' + encodeURIComponent(text);
  }
  betrieb.addEventListener('input', aktualisiere);
  ort.addEventListener('input', aktualisiere);
  aktualisiere();

  /* ---------- Text in Buchstaben und Wörter teilen ---------- */
  var zaehler = 0;
  function teileBuchstaben(el) {
    var woerter = el.textContent.split(' '), liste = [];
    el.textContent = '';
    woerter.forEach(function (wort, w) {
      var ws = document.createElement('span');
      ws.className = 'w';
      Array.prototype.forEach.call(wort, function (zeichen) {
        var b = document.createElement('span');
        b.className = 'b';
        b.style.setProperty('--i', zaehler++);
        b.textContent = zeichen;
        ws.appendChild(b);
        liste.push(b);
      });
      el.appendChild(ws);
      if (w < woerter.length - 1) el.appendChild(document.createTextNode(' '));
    });
    return liste;
  }
  $$('[data-teilen]').forEach(teileBuchstaben);
  var markeBuchstaben = teileBuchstaben($('[data-marke]'));

  var mText = $('[data-woerter]'), woerter = [];
  Array.prototype.slice.call(mText.childNodes).forEach(function (knoten) {
    var frag = document.createDocumentFragment(), hervor = knoten.nodeType === 1;
    knoten.textContent.split(/(\s+)/).forEach(function (teil) {
      if (!teil) return;
      if (/^\s+$/.test(teil)) { frag.appendChild(document.createTextNode(teil)); return; }
      var s = document.createElement(hervor ? 'em' : 'span');
      s.className = 'wort';
      s.textContent = teil;
      frag.appendChild(s);
      woerter.push(s);
    });
    mText.replaceChild(frag, knoten);
  });
  // 0.94: damit auch das letzte Wort bei --p = 1 ganz sichtbar ist
  woerter.forEach(function (w, i) { w.style.setProperty('--k', (i / woerter.length * 0.94).toFixed(4)); });

  /* ---------- Menü auf dem Handy ---------- */
  var lenis = null;
  var menueKnopf = $('.menue-knopf'), menue = $('#menue');
  function setzeMenue(auf) {
    menueKnopf.setAttribute('aria-expanded', String(auf));
    menueKnopf.setAttribute('aria-label', auf ? 'Menü schliessen' : 'Menü öffnen');
    html.classList.toggle('menue-offen', auf);
    if (auf) {
      menue.hidden = false;
      requestAnimationFrame(function () { menue.classList.add('offen'); });
      if (lenis) lenis.stop();
      $('a', menue).focus();
    } else {
      menue.classList.remove('offen');
      if (lenis) lenis.start();
      setTimeout(function () { if (!menue.classList.contains('offen')) menue.hidden = true; }, 450);
    }
  }
  menueKnopf.addEventListener('click', function () { setzeMenue(menueKnopf.getAttribute('aria-expanded') !== 'true'); });
  menue.addEventListener('click', function (e) { if (e.target.closest('a')) setzeMenue(false); });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && menueKnopf.getAttribute('aria-expanded') === 'true') { setzeMenue(false); menueKnopf.focus(); }
  });

  /* ---------- Licht: eigener WebGL-Shader, monochrom mit einem Hauch Eisblau ---------- */
  var FS = [
    '#ifdef GL_FRAGMENT_PRECISION_HIGH',
    'precision highp float;',
    '#else',
    'precision mediump float;',
    '#endif',
    'uniform vec2 uRes; uniform float uZeit; uniform vec2 uMaus; uniform float uHell;',
    'float hash(vec2 p){ p = fract(p * vec2(234.34, 435.345)); p += dot(p, p + 34.23); return fract(p.x * p.y); }',
    'float rauschen(vec2 p){ vec2 i = floor(p), f = fract(p); vec2 u = f * f * (3.0 - 2.0 * f);',
    '  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x), u.y); }',
    'float fbm(vec2 p){ float v = 0.0, a = 0.5; mat2 m = mat2(1.6, 1.2, -1.2, 1.6);',
    '  for (int i = 0; i < OKTAVEN; i++) { v += a * rauschen(p); p = m * p; a *= 0.5; } return v; }',
    'void main(){',
    '  float s = min(uRes.x, uRes.y);',
    '  vec2 p = (gl_FragCoord.xy - 0.5 * uRes) / s;',
    '  vec2 m = (uMaus - 0.5) * uRes / s;',
    '  float t = uZeit * 0.04;',
    '  vec2 zu = m - p;',
    '  vec2 q = vec2(fbm(p * 1.2 + vec2(0.0, t)), fbm(p * 1.2 + vec2(5.2, 1.3 - t)));',
    '  float f = fbm(p * 1.1 + 2.4 * q + vec2(1.7 + t, 9.2));',
    // Grundschwarz bleibt immer #0A0A0B, gedimmt wird nur das Licht darüber
    '  vec3 basis = vec3(0.039, 0.039, 0.043), c = basis;',
    '  c = mix(c, vec3(0.13, 0.135, 0.15), smoothstep(0.3, 0.85, f));',
    '  c = mix(c, vec3(0.50, 0.60, 0.72), pow(smoothstep(0.55, 1.0, f), 3.0) * 0.55);',
    '  c += vec3(0.76, 0.85, 0.95) * 0.07 * exp(-dot(zu, zu) * 5.0);',
    '  float rippe = 0.5 + 0.5 * sin((p.x + 0.03 * sin(p.y * 3.0 + t * 8.0)) * 90.0);',
    '  float ecke = mix(0.35, 1.0, smoothstep(-0.9, 0.9, p.x * 0.6 + p.y * 0.8));',
    '  c = basis + (c - basis) * (0.93 + 0.07 * rippe) * ecke * uHell;',
    '  c += (hash(gl_FragCoord.xy + fract(uZeit)) - 0.5) * 0.015;',
    '  gl_FragColor = vec4(c, 1.0);',
    '}'
  ].join('\n');

  function starteLicht(leinwand, sparsam) {
    var gl = leinwand.getContext('webgl', { antialias: false, alpha: false, depth: false, stencil: false, powerPreference: 'high-performance' });
    if (!gl) return null;
    function shader(typ, quelle) {
      var s = gl.createShader(typ);
      gl.shaderSource(s, quelle);
      gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
      return s;
    }
    var prog = gl.createProgram();
    gl.attachShader(prog, shader(gl.VERTEX_SHADER, 'attribute vec2 a; void main(){ gl_Position = vec4(a, 0.0, 1.0); }'));
    gl.attachShader(prog, shader(gl.FRAGMENT_SHADER, FS.replace('OKTAVEN', sparsam ? '4' : '5')));
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog));
    gl.useProgram(prog);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    var ort = gl.getAttribLocation(prog, 'a');
    gl.enableVertexAttribArray(ort);
    gl.vertexAttribPointer(ort, 2, gl.FLOAT, false, 0, 0);
    var u = {};
    ['uRes', 'uZeit', 'uMaus', 'uHell'].forEach(function (n) { u[n] = gl.getUniformLocation(prog, n); });
    // Weiche Verläufe brauchen keine volle Auflösung: halbe Grösse, der Browser skaliert weich hoch.
    var skala = sparsam ? 0.45 : 0.5;
    return {
      leer: false, // true nach einer Grössenänderung: der Browser hat die Leinwand gelöscht
      groesse: function () {
        var w = Math.max(1, Math.round(innerWidth * skala)), h = Math.max(1, Math.round(innerHeight * skala));
        if (leinwand.width !== w || leinwand.height !== h) { leinwand.width = w; leinwand.height = h; this.leer = true; }
        gl.viewport(0, 0, w, h);
      },
      zeichne: function (zeit, mx, my, hell) {
        this.leer = false;
        gl.uniform2f(u.uRes, leinwand.width, leinwand.height);
        gl.uniform1f(u.uZeit, zeit);
        gl.uniform2f(u.uMaus, mx, my);
        gl.uniform1f(u.uHell, hell);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
      }
    };
  }
  var leinwand = $('#licht'), sparsam = innerWidth < 760, licht = null;
  try { licht = starteLicht(leinwand, sparsam); } catch (e) { licht = null; }
  if (licht) {
    html.classList.add('webgl');
    leinwand.addEventListener('webglcontextlost', function (e) { e.preventDefault(); licht = null; html.classList.remove('webgl'); });
  }

  /* ---------- Masse, die sich nur bei Grössenänderung ändern ---------- */
  var ablauf = $('.ablauf'), spur = $('.ablauf .spur'), balken = $('.fortschritt span');
  var manifest = $('.manifest'), stapelKarten = $$('.blatt'), handys = $('.handys'), bildband = $('.bildband img');
  var zonen = $$('[data-hell]').map(function (el) { return { el: el, hell: +el.getAttribute('data-hell'), oben: 0, unten: 0 }; });
  var band = $('[data-band]'), bandTeil = band.firstElementChild, bandBreite = 1, bandX = 0;
  band.appendChild(bandTeil.cloneNode(true));
  band.appendChild(bandTeil.cloneNode(true));
  var quer = false, klebt = false, ablaufOben = 0, ablaufWeg = 1, manifestOben = 0, manifestWeg = 1, textOben = 0, markeMitten = [];
  var oben = function (el) { return el.getBoundingClientRect().top + window.scrollY; };
  function messe() {
    quer = bewegt && innerWidth >= 900;
    html.classList.toggle('quer', quer);
    if (quer) {
      ablaufWeg = Math.max(1, spur.scrollWidth - innerWidth);
      ablauf.style.height = (ablaufWeg + innerHeight) + 'px';
    } else {
      ablauf.style.height = '';
      spur.style.transform = '';
    }
    ablaufOben = oben(ablauf);
    klebt = bewegt && innerWidth >= 760;
    manifestOben = oben(manifest);
    manifestWeg = Math.max(1, manifest.offsetHeight - innerHeight);
    textOben = oben(mText);
    zonen.forEach(function (z) { z.oben = oben(z.el); z.unten = z.oben + z.el.offsetHeight; });
    bandBreite = bandTeil.offsetWidth || 1;
    if (fein && bewegt) {
      markeBuchstaben.forEach(function (b) { b.style.width = ''; b.style.fontWeight = ''; });
      markeBuchstaben.forEach(function (b) { b.style.width = b.getBoundingClientRect().width + 'px'; });
      markeMitten = markeBuchstaben.map(function (b) { var r = b.getBoundingClientRect(); return r.left + r.width / 2; });
    }
    if (licht) licht.groesse();
  }

  /* ---------- Einblenden, Lichtkegel, Magnet, Neigen, Schriftzug im Fuss ---------- */
  var sichtbar = {};
  if ('IntersectionObserver' in window) {
    var einblender = new IntersectionObserver(function (eintraege) {
      eintraege.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('sichtbar'); einblender.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -8% 0px' });
    $$('.zeigen').forEach(function (el) { einblender.observe(el); });
    var wache = new IntersectionObserver(function (eintraege) {
      eintraege.forEach(function (e) { sichtbar[e.target.getAttribute('data-wache')] = e.isIntersecting; });
    }, { rootMargin: '10% 0px' });
    [['.band', 'band'], ['.stapel', 'stapel'], ['.bildband', 'bild'], ['.hero', 'hero']].forEach(function (w) {
      var el = $(w[0]); el.setAttribute('data-wache', w[1]); wache.observe(el);
    });
  } else {
    sichtbar.band = sichtbar.stapel = sichtbar.bild = sichtbar.hero = true;
  }

  if (fein) {
    $$('.zelle').forEach(function (k) {
      k.addEventListener('pointermove', function (e) {
        var r = k.getBoundingClientRect();
        k.style.setProperty('--mx', (e.clientX - r.left) + 'px');
        k.style.setProperty('--my', (e.clientY - r.top) + 'px');
      });
    });
  }
  if (fein && bewegt) {
    $$('.magnet').forEach(function (m) {
      m.addEventListener('pointermove', function (e) {
        var r = m.getBoundingClientRect();
        m.style.transform = 'translate(' + ((e.clientX - r.left - r.width / 2) * 0.14) + 'px,' + ((e.clientY - r.top - r.height / 2) * 0.28) + 'px)';
      });
      m.addEventListener('pointerleave', function () { m.style.transform = ''; });
    });
    $('.hero').addEventListener('pointermove', function (e) {
      handys.style.setProperty('--ky', ((e.clientX / innerWidth - 0.5) * 10).toFixed(2) + 'deg');
      handys.style.setProperty('--kx', ((0.5 - e.clientY / innerHeight) * 8).toFixed(2) + 'deg');
    });
    var fuss = $('.fuss');
    fuss.addEventListener('pointermove', function (e) {
      markeBuchstaben.forEach(function (b, i) {
        var k = klemme(1 - Math.abs(e.clientX - markeMitten[i]) / 240, 0, 1);
        b.style.fontWeight = Math.round(400 + 400 * k * k);
      });
    });
    fuss.addEventListener('pointerleave', function () { markeBuchstaben.forEach(function (b) { b.style.fontWeight = ''; }); });
  }

  /* ---------- Tipp-Vorführungen, laufen nur, wenn sie zu sehen sind ---------- */
  $$('[data-demo]').forEach(function (demo) {
    var ziel = $('[data-tippen]', demo), text = ziel.getAttribute('data-tippen'), uhr = 0, laeuft = false;
    if (!bewegt || !('IntersectionObserver' in window)) { demo.classList.add('fertig'); return; }
    function schritt(i) {
      if (!laeuft) return;
      if (i === 0) demo.classList.remove('fertig');
      ziel.textContent = text.slice(0, i);
      if (i < text.length) { uhr = setTimeout(function () { schritt(i + 1); }, 40 + Math.random() * 70); return; }
      demo.classList.add('fertig');
      uhr = setTimeout(function () { schritt(0); }, 3400);
    }
    new IntersectionObserver(function (e) {
      if (e[0].isIntersecting && !laeuft) { laeuft = true; schritt(0); }
      else if (!e[0].isIntersecting) { laeuft = false; clearTimeout(uhr); }
    }).observe(demo);
  });

  /* ---------- Ein gemeinsamer Takt für Scrollen, Effekte und Licht ---------- */
  var maus = { x: 0.72, y: 0.62, zx: 0.72, zy: 0.62 }, hell = 0.85;
  if (fein) addEventListener('pointermove', function (e) { maus.zx = e.clientX / innerWidth; maus.zy = 1 - e.clientY / innerHeight; }, { passive: true });
  var messPlan = 0;
  function spaeterMessen() { cancelAnimationFrame(messPlan); messPlan = requestAnimationFrame(messe); }
  addEventListener('resize', spaeterMessen);
  // Aufgeklappte Fragen verschieben alles darunter: Positionen neu messen
  document.addEventListener('toggle', spaeterMessen, true);
  addEventListener('load', spaeterMessen);
  if (document.fonts) document.fonts.ready.then(spaeterMessen);
  messe();

  if (!bewegt) {
    // Bewegung reduzieren: das Licht einmal stehend zeichnen, sonst bewegt sich nichts.
    var stehend = function () { if (licht) { licht.groesse(); licht.zeichne(12, 0.72, 0.62, 0.7); } };
    stehend();
    addEventListener('resize', stehend);
  } else {
    lenis = window.Lenis ? new Lenis({ anchors: true, lerp: 0.09 }) : null;
    var letzte = 0, bild = 0, richtung = 1, letztesY = -1;
    var takt = function (t) {
      var dt = Math.min(t - letzte, 50); letzte = t; bild++;
      if (lenis) lenis.raf(t);
      var y = window.scrollY, i;

      if (sichtbar.hero) handys.style.setProperty('--s', klemme(y / innerHeight, 0, 1).toFixed(3));
      if (quer) {
        var pa = klemme((y - ablaufOben) / ablaufWeg, 0, 1);
        spur.style.transform = 'translate3d(' + (-pa * ablaufWeg).toFixed(1) + 'px,0,0)';
        balken.style.transform = 'scaleX(' + pa.toFixed(4) + ')';
      }
      // Gross: der Abschnitt steht, die Wörter leuchten nacheinander auf.
      // Handy: der Text scrollt normal und leuchtet auf, während er vom unteren ins obere Drittel wandert.
      var pm = klebt ? (y - manifestOben) / (manifestWeg * 0.85) : (y + innerHeight * 0.85 - textOben) / (innerHeight * 0.6);
      mText.style.setProperty('--p', klemme(pm, 0, 1).toFixed(4));
      if (sichtbar.band) {
        var v = lenis ? lenis.velocity : 0;
        if (v > 0.5) richtung = 1; else if (v < -0.5) richtung = -1;
        bandX = (bandX + dt * 0.045 * (1 + Math.min(Math.abs(v) * 0.35, 9)) * richtung) % bandBreite;
        if (bandX < 0) bandX += bandBreite;
        band.style.transform = 'translate3d(' + (-bandX).toFixed(1) + 'px,0,0)';
      }
      if (sichtbar.stapel) {
        for (i = 0; i < stapelKarten.length - 1; i++) {
          var karte = stapelKarten[i], naechste = stapelKarten[i + 1];
          var abstand = naechste.getBoundingClientRect().top - karte.getBoundingClientRect().top;
          var ps = klemme(1 - (abstand - 16) / karte.offsetHeight, 0, 1);
          karte.style.transform = 'scale(' + (1 - ps * 0.05).toFixed(4) + ')';
          karte.style.setProperty('--dunkel', (ps * 0.6).toFixed(3));
        }
      }
      if (sichtbar.bild) {
        var rb = bildband.parentNode.parentNode.getBoundingClientRect();
        bildband.style.setProperty('--py', ((rb.top + rb.height / 2 - innerHeight / 2) * -0.12).toFixed(1) + 'px');
      }
      if (licht) {
        var mitte = y + innerHeight * 0.5, ziel = zonen[0].hell;
        for (i = 0; i < zonen.length; i++) if (mitte >= zonen[i].oben && mitte < zonen[i].unten) ziel = zonen[i].hell;
        hell += (ziel - hell) * 0.04;
        if (!fein) { maus.zx = 0.55 + 0.3 * Math.cos(t * 0.00021); maus.zy = 0.6 + 0.22 * Math.sin(t * 0.00017); }
        maus.x += (maus.zx - maus.x) * 0.05;
        maus.y += (maus.zy - maus.y) * 0.05;
        // Das Licht bewegt sich langsam: jedes zweite Bild genügt. Auf Touch-Geräten jedes dritte,
        // und während des Wischens gar nicht, damit das Scrollen die volle Rechenleistung bekommt.
        // Ausnahme: Blendet das Handy die Adressleiste aus, ist die Leinwand leer und wird sofort neu gezeichnet.
        var wischt = y !== letztesY; letztesY = y;
        if (licht.leer || (fein ? bild % 2 === 0 : (!wischt && bild % 3 === 0))) licht.zeichne(t / 1000, maus.x, maus.y, hell);
      }
      requestAnimationFrame(takt);
    };
    requestAnimationFrame(takt);
  }

  /* ---------- Selbstprüfung der Zeitlogik, nur mit #pruefen in der Adresse ---------- */
  if (location.hash === '#pruefen') {
    var faelle = [
      [BUERO, { dow: 1, min: 540 }, 'Jetzt erreichbar bis 18.00'],
      [BUERO, { dow: 1, min: 539 }, 'Wieder erreichbar heute ab 09.00'],
      [BUERO, { dow: 5, min: 1080 }, 'Wieder erreichbar am Montag ab 09.00'],
      [BUERO, { dow: 6, min: 720 }, 'Wieder erreichbar am Montag ab 09.00'],
      [BUERO, { dow: 0, min: 720 }, 'Wieder erreichbar morgen ab 09.00'],
      [BUERO, { dow: 3, min: 1200 }, 'Wieder erreichbar morgen ab 09.00'],
      [BEISPIEL, { dow: 2, min: 900 }, 'Geschlossen, öffnet heute 17.00'],
      [BEISPIEL, { dow: 2, min: 1260 }, 'Geöffnet, schliesst um 22.00'],
      [BEISPIEL, { dow: 0, min: 1320 }, 'Geschlossen, öffnet am Dienstag 11.00']
    ];
    faelle.forEach(function (f) {
      var l = lage(f[1], f[0]), text = f[0] === BUERO ? textBuero(l) : textLaden(l);
      console.assert(text === f[2], 'Zeitlogik falsch', f[2], text);
    });
    console.log('Selbstprüfung Zeitlogik: ' + faelle.length + ' Fälle geprüft');
  }
})();
