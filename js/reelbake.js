/* 싸바 숏츠 '굽기' — 화면 녹화(MediaRecorder) 대신 한 장씩 그려서 mp4로 굽기
   - 장면을 1/30초씩 그려 VideoEncoder(H.264)로, 음악·목소리는 OfflineAudioContext로 미리 만들어 AudioEncoder(AAC)로
   - 그 둘을 mp4-muxer(MIT)로 묶어 mp4 파일 하나로 → 버벅임·끊김·소리 어긋남이 없고, 화면을 꺼도 멈추지 않음
   - 폰이 못 하면(can() = false, 또는 도중 실패) 예전 화면 녹화 방식으로 돌아감 (부르는 쪽에서) */
(function () {
  var W = window;
  var VCODECS = ['avc1.640028', 'avc1.4d0028', 'avc1.42E032', 'avc1.42E028'];
  function has() { return !!(W.VideoEncoder && W.VideoFrame && W.Mp4Muxer && (W.OfflineAudioContext || W.webkitOfflineAudioContext)); }
  var picked = null; // { v: 코덱, a: true/false(AAC 됨) }
  function probe(w, h, fps) {
    if (picked) return Promise.resolve(picked);
    if (!has()) return Promise.resolve(null);
    var i = 0;
    function nextV() {
      if (i >= VCODECS.length) return Promise.resolve(null);
      var c = VCODECS[i++];
      return VideoEncoder.isConfigSupported({ codec: c, width: w, height: h, bitrate: 8e6, framerate: fps }).then(function (r) { return r && r.supported ? c : nextV(); }, nextV);
    }
    return nextV().then(function (v) {
      if (!v) return null;
      if (!W.AudioEncoder || !W.AudioData) return (picked = { v: v, a: false });
      return AudioEncoder.isConfigSupported({ codec: 'mp4a.40.2', sampleRate: 48000, numberOfChannels: 2, bitrate: 128000 })
        .then(function (r) { return (picked = { v: v, a: !!(r && r.supported) }); }, function () { return (picked = { v: v, a: false }); });
    });
  }
  function tick() { return new Promise(function (r) { setTimeout(r, 0); }); }

  // o: { canvas, fps, total(초), draw(t) → (Promise 가능), audio: AudioBuffer|null, needAudio: bool, onProgress(0~1) }
  function bake(o) {
    var cv = o.canvas, w = cv.width, h = cv.height, fps = o.fps || 30;
    return probe(w, h, fps).then(function (cap) {
      if (!cap) throw new Error('nocodec');
      if (o.needAudio && !cap.a) throw new Error('noaac'); // 소리가 있어야 하는데 AAC를 못 만들면 → 녹화 방식으로
      var withA = !!(o.audio && cap.a);
      var M = W.Mp4Muxer, target = new M.ArrayBufferTarget();
      var mux = new M.Muxer({
        target: target, fastStart: 'in-memory', firstTimestampBehavior: 'offset',
        video: { codec: 'avc', width: w, height: h, frameRate: fps },
        audio: withA ? { codec: 'aac', numberOfChannels: 2, sampleRate: o.audio.sampleRate } : undefined
      });
      var err = null;
      var ve = new VideoEncoder({ output: function (c, m) { mux.addVideoChunk(c, m); }, error: function (e) { err = e; } });
      ve.configure({ codec: cap.v, width: w, height: h, bitrate: 8e6, framerate: fps, latencyMode: 'quality' });
      var N = Math.max(1, Math.round(o.total * fps)), i = 0, us = 1e6 / fps;
      function audioPart() {
        if (!withA) return Promise.resolve();
        var ae = new AudioEncoder({ output: function (c, m) { mux.addAudioChunk(c, m); }, error: function (e) { err = e; } });
        ae.configure({ codec: 'mp4a.40.2', sampleRate: o.audio.sampleRate, numberOfChannels: 2, bitrate: 128000 });
        var b = o.audio, sr = b.sampleRate, L = b.getChannelData(0), R = b.numberOfChannels > 1 ? b.getChannelData(1) : L;
        var n = Math.min(b.length, Math.ceil(o.total * sr)), step = 4096;
        for (var p = 0; p < n; p += step) {
          var k = Math.min(step, n - p), d = new Float32Array(k * 2);
          d.set(L.subarray(p, p + k), 0); d.set(R.subarray(p, p + k), k);
          var ad = new AudioData({ format: 'f32-planar', sampleRate: sr, numberOfFrames: k, numberOfChannels: 2, timestamp: Math.round(p / sr * 1e6), data: d });
          ae.encode(ad); ad.close();
        }
        return ae.flush().then(function () { ae.close(); });
      }
      function step() {
        if (err) return Promise.reject(err);
        if (i >= N) return Promise.resolve();
        var t = Math.min(i / fps, o.total - 0.001);
        return Promise.resolve(o.draw(t)).then(function () {
          var f = new VideoFrame(cv, { timestamp: Math.round(i * us), duration: Math.round(us) });
          ve.encode(f, { keyFrame: i % (fps * 2) === 0 }); f.close(); i++;
          if (o.onProgress && i % 6 === 0) o.onProgress(i / N);
          // 인코더가 밀리면 잠깐 기다림 (폰 메모리 보호), 아니어도 가끔 숨 돌려 화면이 안 굳게
          if (ve.encodeQueueSize > 6 || i % 10 === 0) return tick().then(function wait() { return ve.encodeQueueSize > 6 ? tick().then(wait) : null; }).then(step);
          return step();
        });
      }
      return step().then(function () { return ve.flush(); }).then(function () { ve.close(); return audioPart(); }).then(function () {
        if (err) throw err;
        mux.finalize();
        if (o.onProgress) o.onProgress(1);
        return new Blob([target.buffer], { type: 'video/mp4' });
      }, function (e) { try { ve.close(); } catch (x) {} throw e; });
    });
  }
  // 음악·목소리 미리 만들기: fill(oc) 안에서 oc.destination에 연결
  function renderAudio(total, fill) {
    var OC = W.OfflineAudioContext || W.webkitOfflineAudioContext;
    var oc = new OC(2, Math.ceil(48000 * (total + 0.3)), 48000); // 영상 소리 표준 48kHz
    fill(oc);
    return oc.startRendering();
  }
  W.SavaBake = { has: has, probe: probe, bake: bake, renderAudio: renderAudio };
})();
