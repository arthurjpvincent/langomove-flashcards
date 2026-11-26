/* Voice check du manuel : enregistrement du micro et appel du service de langomove.fr.
 *
 * Ce fichier ne juge rien. Il reprend le client du site langomove.fr (static/js/pronunciation_studio.js, version de
 * novembre 2026) : capture brute du micro, coupe des silences, passage à 16 kHz, WAV 16 bits ; et il suit sa politique
 * d'enregistrement (recording_policy.js, copié tel quel : durée selon la phrase, arrêt 1,2 s après la fin de la parole).
 * Le jugement (phonèmes, accent, lettres françaises, conseil) est celui du serveur :
 *   POST https://langomove.fr/api/public/voice-check/score/   (docs/public_voice_check_api.md du dépôt langomove-prod)
 * Rien n'est gardé ici : le son part, la réponse revient. Le serveur analyse l'enregistrement puis le supprime.
 */
(function () {
  'use strict';
  var URL_SCORE = 'https://langomove.fr/api/public/voice-check/score/';
  var CAP = 10;                       /* secondes : le service en accepte un peu plus (essai du 26/11/2026 : 10,6 s acceptées) */
  var P = window.RecordingPolicy;
  var AC = window.AudioContext || window.webkitAudioContext;
  var cur = null;                     /* l'enregistrement en cours */

  function supported() {
    return !!(P && AC && navigator.mediaDevices && navigator.mediaDevices.getUserMedia && window.isSecureContext !== false && window.FormData && window.fetch);
  }

  /* Pourquoi le micro ne peut pas servir, dans des termes sur lesquels un enseignant peut agir (les cas du site). */
  function micProblem(error) {
    var name = (error && error.name) || '';
    if (window.isSecureContext === false) return 'insecure';
    if (name === 'NotFoundError' || name === 'OverconstrainedError') return 'nodevice';
    if (name === 'NotReadableError' || name === 'AbortError') return 'busy';
    return 'denied';
  }

  /* Coupe le silence du début et de la fin avant l'envoi : 300 ms gardées avant le premier son, 160 ms après le dernier. */
  function trimSilence(samples, rate) {
    var hop = Math.max(1, Math.round(rate * 0.02)), levels = [], i, j, sum;
    for (i = 0; i + hop <= samples.length; i += hop) {
      sum = 0;
      for (j = i; j < i + hop; j += 1) sum += samples[j] * samples[j];
      levels.push(Math.sqrt(sum / hop));
    }
    if (!levels.length) return samples;
    var loudest = 0;
    for (i = 0; i < levels.length; i += 1) if (levels[i] > loudest) loudest = levels[i];
    if (loudest < 0.003) return samples;
    var limit = Math.max(0.003, loudest * 0.12), first = 0;
    while (first < levels.length && levels[first] < limit) first += 1;
    var last = levels.length - 1;
    while (last > first && levels[last] < limit) last -= 1;
    var from = Math.max(0, (first - 15) * hop), to = Math.min(samples.length, (last + 1 + 8) * hop);
    return to - from >= rate * 0.3 ? samples.subarray(from, to) : samples;
  }

  function merge(chunks, total) {
    var out = new Float32Array(total), off = 0;
    chunks.forEach(function (c) { out.set(c, off); off += c.length; });
    return out;
  }

  function encodeWav(samples, sampleRate) {
    var buffer = new ArrayBuffer(44 + samples.length * 2), view = new DataView(buffer), i, off = 44, s;
    function str(o, t) { for (var k = 0; k < t.length; k += 1) view.setUint8(o + k, t.charCodeAt(k)); }
    str(0, 'RIFF'); view.setUint32(4, 36 + samples.length * 2, true); str(8, 'WAVE'); str(12, 'fmt ');
    view.setUint32(16, 16, true); view.setUint16(20, 1, true); view.setUint16(22, 1, true);
    view.setUint32(24, sampleRate, true); view.setUint32(28, sampleRate * 2, true);
    view.setUint16(32, 2, true); view.setUint16(34, 16, true); str(36, 'data'); view.setUint32(40, samples.length * 2, true);
    for (i = 0; i < samples.length; i += 1, off += 2) {
      s = Math.max(-1, Math.min(1, samples[i]));
      view.setInt16(off, s < 0 ? s * 0x8000 : s * 0x7fff, true);
    }
    return new Blob([view], { type: 'audio/wav' });
  }

  function stop() { if (cur) cur.finish(false); }
  function abort() { if (cur) cur.finish(true); }

  /* Enregistre la phrase. opts.onLevel(niveau 0..1, avancement 0..1, a parlé) est appelé vingt fois par seconde.
     Promesse : { blob, seconds } ; rejet : { code } avec code = api | insecure | nodevice | busy | denied | aborted | noaudio | silent. */
  function record(text, opts) {
    opts = opts || {};
    return new Promise(function (resolve, reject) {
      if (!supported()) { reject({ code: window.isSecureContext === false ? 'insecure' : 'api' }); return; }
      abort();
      navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } }).then(function (stream) {
        var ctx;
        try { ctx = new AC(); } catch (e) { stream.getTracks().forEach(function (t) { t.stop(); }); reject({ code: 'api' }); return; }
        var source = ctx.createMediaStreamSource(stream), chunks = [], total = 0, finished = false, watcher = null, timer = null;
        var sink = ctx.createGain(); sink.gain.value = 0; sink.connect(ctx.destination);     /* le graphe tourne, sans renvoyer le micro dans le haut-parleur */
        var proc = ctx.createScriptProcessor(4096, 1, 1);
        proc.onaudioprocess = function (ev) { var d = ev.inputBuffer.getChannelData(0), c = new Float32Array(d.length); c.set(d); chunks.push(c); total += c.length; };
        source.connect(proc); proc.connect(sink);
        var analyser = ctx.createAnalyser(); analyser.fftSize = 1024; source.connect(analyser);
        var capMs = CAP * 1000, speechMaxMs = P.maxSeconds(text, CAP) * 1000;
        var stopper = P.createStopper({ maxAfterSpeechMs: speechMaxMs, silenceMs: P.silenceMs(text) });
        var floats = analyser.getFloatTimeDomainData ? new Float32Array(analyser.fftSize) : null, bytes = floats ? null : new Uint8Array(analyser.fftSize);
        var t0 = (window.performance || Date).now();
        function level() {
          var sum = 0, i, v;
          if (floats) { analyser.getFloatTimeDomainData(floats); for (i = 0; i < floats.length; i += 1) sum += floats[i] * floats[i]; return Math.sqrt(sum / floats.length); }
          analyser.getByteTimeDomainData(bytes); for (i = 0; i < bytes.length; i += 1) { v = (bytes[i] - 128) / 128; sum += v * v; } return Math.sqrt(sum / bytes.length);
        }
        function finish(aborted) {
          if (finished) return;
          finished = true; cur = null;
          if (watcher) clearInterval(watcher);
          if (timer) clearTimeout(timer);
          var rate = ctx.sampleRate;
          try { proc.onaudioprocess = null; proc.disconnect(); source.disconnect(); sink.disconnect(); } catch (e) {}
          try { ctx.close(); } catch (e) {}
          stream.getTracks().forEach(function (t) { t.stop(); });
          if (aborted) { reject({ code: 'aborted' }); return; }
          if (!total) { reject({ code: 'noaudio' }); return; }
          var merged = merge(chunks, total), peak = 0, i, a;
          for (i = 0; i < merged.length; i += 1) { a = merged[i] < 0 ? -merged[i] : merged[i]; if (a > peak) peak = a; }
          if (peak < 0.005) { reject({ code: 'silent' }); return; }       /* silence numérique : presque toujours un mauvais micro, pas une voix trop faible */
          var trimmed = trimSilence(merged, rate);
          resolve({ blob: encodeWav(P.downsample(trimmed, rate, 16000), Math.min(rate, 16000)), seconds: trimmed.length / rate });
        }
        cur = { finish: finish };
        timer = setTimeout(function () { finish(false); }, capMs);
        watcher = setInterval(function () {
          var now = (window.performance || Date).now(), rms = level(), verdict = stopper.feed(rms, now);
          if (opts.onLevel) { try { opts.onLevel(rms, Math.min(1, Math.max((now - t0) / capMs, stopper.progress(now))), stopper.hasSpoken()); } catch (e) {} }
          if (verdict === 'stop') finish(false);
        }, 50);
        if (ctx.state === 'suspended' && ctx.resume) { try { ctx.resume(); } catch (e) {} }
        if (opts.onStart) { try { opts.onStart(); } catch (e) {} }
      }, function (err) { reject({ code: micProblem(err) }); });
    });
  }

  /* Envoie l'enregistrement. accent : rp | general_american | indian ; lang : langue des conseils et des lettres (fr, en).
     Promesse : la réponse du serveur ; rejet : { code: 'http', status, message } ou { code: 'network' }.
     Une adresse que le serveur ne connaît pas (403 sans en-tête CORS) arrive ici comme une erreur de réseau. */
  function score(blob, text, accent, lang) {
    var fd = new FormData();
    fd.append('audio', blob, 'practice.wav');
    fd.append('target_text', text);
    fd.append('language_code', 'en');
    fd.append('accent', accent || 'rp');
    fd.append('ui_language', lang || 'fr');
    var ctl = window.AbortController ? new AbortController() : null;
    var to = setTimeout(function () { if (ctl) ctl.abort(); }, 30000);
    return fetch(URL_SCORE, { method: 'POST', body: fd, mode: 'cors', credentials: 'omit', cache: 'no-store', signal: ctl ? ctl.signal : undefined }).then(function (r) {
      clearTimeout(to);
      return r.json().then(function (p) { return p; }, function () { return {}; }).then(function (p) {
        if (!r.ok || !p.ok) throw { code: 'http', status: r.status, message: p.details || p.message || '' };
        return p;
      });
    }, function () { clearTimeout(to); throw { code: 'network' }; });
  }

  /* La page a-t-elle le droit d'appeler le service ? Une requête OPTIONS, sans contenu : le serveur répond 204 avec l'en-tête CORS
     si l'adresse de la page est sur sa liste, 403 sinon (le navigateur refuse alors la réponse). Aucun son n'est envoyé, rien n'est compté. */
  function probe() {
    if (!supported()) return Promise.resolve(false);
    return fetch(URL_SCORE, { method: 'OPTIONS', mode: 'cors', credentials: 'omit', cache: 'no-store' }).then(function (r) { return r.status < 500; }, function () { return false; });
  }

  window.VCS = { URL: URL_SCORE, CAP: CAP, supported: supported, probe: probe, record: record, stop: stop, abort: abort, score: score, _trim: trimSilence, _wav: encodeWav };
})();
