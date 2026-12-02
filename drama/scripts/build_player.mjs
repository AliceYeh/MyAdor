import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const projectRoot = path.resolve(__dirname, '..');

const storyboardDir = path.join(projectRoot, 'ep01_storyboard');
const voDir = path.join(projectRoot, 'ep01_audio');

const shotFiles = [
  'ep01_shot01.jpg',
  'ep01_shot02.jpg',
  'ep01_shot03.jpg',
  'ep01_shot04.jpg',
  'ep01_shot05.jpg',
];

const voFiles = [
  { file: 'vo_01_narrator.wav', start: 0.30, end: 5.94, speaker: '',      text: '大雪之夜，她視若珍寶的古玉佩被狠狠摔進雪裡' },
  { file: 'vo_02_xiaolin.wav',  start: 6.60, end: 10.89, speaker: '蕭凜',  text: '「誰准你們，讓她跪在雪裡？」' },
  { file: 'vo_03_narrator.wav', start: 12.00, end: 16.13, speaker: '',      text: '那枚玉佩……他苦尋了整整五年' },
  { file: 'vo_04_zhixia.wav',   start: 18.20, end: 21.45, speaker: '林知夏', text: '「先生……我們認識嗎？」' },
  { file: 'vo_05_xiaolin.wav',  start: 23.20, end: 27.61, speaker: '蕭凜',  text: '「這一次，我不會再弄丟你了。」' },
];

const dataUris = shotFiles.map((f) => {
  const buf = fs.readFileSync(path.join(storyboardDir, f));
  return 'data:image/jpeg;base64,' + buf.toString('base64');
});

const voData = voFiles.map((v) => {
  const buf = fs.readFileSync(path.join(voDir, v.file));
  return { ...v, b64: buf.toString('base64') };
});

const html = `<!DOCTYPE html>
<html lang="zh-Hant">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<title>《雪夜重逢，冷血將軍只對她低頭》第 1 集 30 秒電影動態預覽（中文配音版）</title>
<style>
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body {
    background: radial-gradient(circle at top, #131c2e 0%, #070a12 70%);
    color: #f4f1ea;
    font-family: "Noto Sans TC", "Microsoft JhengHei", system-ui, sans-serif;
    min-height: 100vh;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    padding: 20px;
    gap: 16px;
  }
  .header { text-align: center; }
  .header h1 { font-size: 1.25rem; letter-spacing: 0.08em; color: #f6e7c8; font-weight: 600; }
  .header p { font-size: 0.85rem; color: #9aa8c2; margin-top: 4px; }
  .stage-wrap {
    position: relative;
    height: min(74vh, 740px);
    aspect-ratio: 9 / 16;
    border-radius: 18px;
    overflow: hidden;
    box-shadow: 0 24px 64px rgba(0, 0, 0, 0.72), 0 0 0 1px rgba(255, 232, 194, 0.14);
    background: #000;
  }
  canvas { width: 100%; height: 100%; display: block; }
  .controls {
    width: min(480px, 95vw);
    background: rgba(16, 22, 36, 0.85);
    border: 1px solid rgba(255, 232, 194, 0.14);
    border-radius: 14px;
    padding: 14px 16px;
    display: flex;
    flex-direction: column;
    gap: 10px;
    backdrop-filter: blur(10px);
  }
  .timeline-row {
    display: flex;
    align-items: center;
    gap: 10px;
    font-size: 0.82rem;
    color: #cbd5e6;
    font-variant-numeric: tabular-nums;
  }
  input[type="range"] { flex: 1; accent-color: #e6be7c; cursor: pointer; }
  .btn-row { display: flex; flex-wrap: wrap; gap: 8px; justify-content: center; }
  button {
    background: #1f2b42;
    color: #f5f2eb;
    border: 1px solid rgba(255, 232, 194, 0.18);
    border-radius: 9px;
    padding: 8px 13px;
    font-size: 0.86rem;
    cursor: pointer;
    transition: all 0.15s ease;
    font-family: inherit;
  }
  button:hover:not(:disabled) { background: #2b3b5a; border-color: rgba(230, 190, 124, 0.6); }
  button.primary { background: linear-gradient(135deg, #c9974c, #9c6a27); border-color: #e6be7c; color: #fff; font-weight: 600; }
  button.primary:hover:not(:disabled) { filter: brightness(1.08); }
  button:disabled { opacity: 0.55; cursor: not-allowed; }
  .status { text-align: center; font-size: 0.8rem; color: #e6be7c; min-height: 1.2em; }
</style>
</head>
<body>
  <div class="header">
    <h1>《雪夜重逢，冷血將軍只對她低頭》第 1 集先導片（中文配音版）</h1>
    <p>9:16 唯美電影感 · 內建男女主與旁白繁中配音＋自動配樂閃避混音＋一鍵匯出影片</p>
  </div>

  <div class="stage-wrap">
    <canvas id="stage" width="1080" height="1920"></canvas>
  </div>

  <div class="controls">
    <div class="timeline-row">
      <span id="curTime">00:00</span>
      <input id="scrubber" type="range" min="0" max="30" step="0.02" value="0" />
      <span>00:30</span>
    </div>
    <div class="btn-row">
      <button id="playBtn" class="primary">▶ 播放先導片</button>
      <button id="restartBtn">↺ 重播</button>
      <button id="voBtn">🎙️ 配音開</button>
      <button id="bgmBtn">🎵 配樂開</button>
      <button id="exportBtn">🎬 匯出含配音影片 (.webm)</button>
    </div>
    <div class="status" id="status">點擊「▶ 播放先導片」即可觀看（含繁體中文角色配音與電影配樂）</div>
  </div>

<script>
const TOTAL_DURATION = 30.0;
const SHOT_URLS = ${JSON.stringify(dataUris)};
const VO_TRACKS = ${JSON.stringify(voData)};

const SHOTS = [
  { idx: 0, start: 0.0,  end: 6.2,  s0: 1.02, s1: 1.13, x0: 0,    y0: 18,  x1: 0,    y1: -18 },
  { idx: 1, start: 6.2,  end: 11.4, s0: 1.12, s1: 1.03, x0: 0,    y0: 25,  x1: 0,    y1: -20 },
  { idx: 2, start: 11.4, end: 16.8, s0: 1.01, s1: 1.12, x0: -12,  y0: 10,  x1: 10,   y1: -16 },
  { idx: 3, start: 16.8, end: 22.8, s0: 1.03, s1: 1.11, x0: 18,   y0: 0,   x1: -18,  y1: -10 },
  { idx: 4, start: 22.8, end: 30.0, s0: 1.02, s1: 1.14, x0: 0,    y0: 12,  x1: 0,    y1: -16 },
];

const SUBTITLES = VO_TRACKS.map((v) => ({
  start: v.start,
  end: v.end + 0.15,
  speaker: v.speaker,
  text: v.text,
}));

const canvas = document.getElementById('stage');
const ctx = canvas.getContext('2d');
const playBtn = document.getElementById('playBtn');
const restartBtn = document.getElementById('restartBtn');
const voBtn = document.getElementById('voBtn');
const bgmBtn = document.getElementById('bgmBtn');
const exportBtn = document.getElementById('exportBtn');
const scrubber = document.getElementById('scrubber');
const curTimeEl = document.getElementById('curTime');
const statusEl = document.getElementById('status');

const images = [];
let loadedCount = 0;

const FLAKES = Array.from({ length: 130 }, (_, i) => {
  const seed = (i * 9301 + 49297) % 233280;
  const r1 = seed / 233280;
  const r2 = ((seed * 7 + 13) % 233280) / 233280;
  const r3 = ((seed * 13 + 37) % 233280) / 233280;
  const depth = i < 30 ? 1.8 : (i < 80 ? 1.0 : 0.55);
  return {
    x0: r1 * 1080,
    y0: r2 * 1920,
    vx: (-18 - r3 * 26) * depth,
    vy: (55 + r2 * 85) * depth,
    radius: (2.2 + r3 * 4.2) * depth,
    alpha: i < 30 ? 0.32 : 0.65,
    phase: r1 * Math.PI * 2,
    sway: (16 + r2 * 24) * depth,
  };
});

let audioCtx = null, masterGain = null, bgmBus = null, voBus = null, recordDest = null;
let voEnabled = true, bgmEnabled = true, audioScheduledNodes = [], decodedVoBuffers = null;

function base64ToArrayBuffer(b64) {
  const bin = atob(b64);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return bytes.buffer;
}

async function initAudio() {
  if (!audioCtx) {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    audioCtx = new AudioCtx();
    masterGain = audioCtx.createGain();
    masterGain.gain.value = 0.92;
    masterGain.connect(audioCtx.destination);
    recordDest = audioCtx.createMediaStreamDestination();
    masterGain.connect(recordDest);
    bgmBus = audioCtx.createGain();
    bgmBus.gain.value = bgmEnabled ? 0.62 : 0;
    bgmBus.connect(masterGain);
    voBus = audioCtx.createGain();
    voBus.gain.value = voEnabled ? 1.15 : 0;
    const hp = audioCtx.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.value = 95;
    const comp = audioCtx.createDynamicsCompressor();
    comp.threshold.value = -16;
    comp.ratio.value = 3;
    voBus.connect(hp).connect(comp).connect(masterGain);
  }
  if (audioCtx.state === 'suspended') await audioCtx.resume();
  if (!decodedVoBuffers) {
    decodedVoBuffers = await Promise.all(
      VO_TRACKS.map((v) => audioCtx.decodeAudioData(base64ToArrayBuffer(v.b64)))
    );
  }
}

function stopAudio() {
  for (const n of audioScheduledNodes) {
    try { n.stop(); } catch {}
    try { n.disconnect(); } catch {}
  }
  audioScheduledNodes = [];
}

async function scheduleAudio(offsetSec) {
  await initAudio();
  stopAudio();
  const now = audioCtx.currentTime;

  const duckGain = audioCtx.createGain();
  duckGain.gain.setValueAtTime(1.0, now);
  for (const v of VO_TRACKS) {
    if (v.end <= offsetSec) continue;
    const tIn = Math.max(0, v.start - 0.2 - offsetSec);
    const tOut = Math.max(tIn + 0.1, v.end + 0.15 - offsetSec);
    duckGain.gain.setTargetAtTime(0.48, now + tIn, 0.12);
    duckGain.gain.setTargetAtTime(1.0, now + tOut, 0.18);
  }
  duckGain.connect(bgmBus);

  decodedVoBuffers.forEach((buf, idx) => {
    const v = VO_TRACKS[idx];
    if (v.start + buf.duration <= offsetSec) return;
    const src = audioCtx.createBufferSource();
    src.buffer = buf;
    src.connect(voBus);
    if (offsetSec <= v.start) src.start(now + (v.start - offsetSec));
    else src.start(now, offsetSec - v.start);
    audioScheduledNodes.push(src);
  });

  const noiseLen = Math.ceil(audioCtx.sampleRate * 31);
  const noiseBuf = audioCtx.createBuffer(1, noiseLen, audioCtx.sampleRate);
  const data = noiseBuf.getChannelData(0);
  for (let i = 0; i < noiseLen; i++) data[i] = (Math.random() * 2 - 1) * 0.12;
  const noiseSrc = audioCtx.createBufferSource();
  noiseSrc.buffer = noiseBuf;
  const windFilter = audioCtx.createBiquadFilter();
  windFilter.type = 'bandpass';
  windFilter.frequency.value = 420;
  windFilter.Q.value = 1.6;
  const windGain = audioCtx.createGain();
  windGain.gain.setValueAtTime(0.05, now);
  noiseSrc.connect(windFilter).connect(windGain).connect(duckGain);
  if (offsetSec < TOTAL_DURATION) {
    noiseSrc.start(now, offsetSec, TOTAL_DURATION - offsetSec);
    audioScheduledNodes.push(noiseSrc);
  }

  const notes = [
    [0.0,  146.83, 6.2, 0.13, 'pad'], [6.2,  116.54, 5.2, 0.15, 'pad'],
    [11.4, 174.61, 5.4, 0.15, 'pad'], [16.8, 130.81, 6.0, 0.16, 'pad'],
    [22.8, 116.54, 3.8, 0.18, 'pad'], [26.5, 146.83, 4.0, 0.18, 'pad'],
    [0.5,  587.33, 2.4, 0.12, 'piano'], [2.2,  659.25, 2.0, 0.11, 'piano'],
    [3.8,  698.46, 2.6, 0.12, 'piano'], [6.4,  523.25, 2.4, 0.13, 'piano'],
    [8.4,  466.16, 2.8, 0.13, 'piano'], [11.5, 1174.66, 3.2, 0.12, 'chime'],
    [12.1, 880.00, 3.0, 0.13, 'piano'], [13.8, 698.46, 2.6, 0.12, 'piano'],
    [15.4, 659.25, 2.4, 0.12, 'piano'], [17.0, 587.33, 2.6, 0.14, 'piano'],
    [18.8, 698.46, 2.4, 0.14, 'piano'], [20.4, 880.00, 2.8, 0.15, 'piano'],
    [22.0, 783.99, 2.2, 0.14, 'piano'], [23.2, 932.33, 2.8, 0.16, 'piano'],
    [24.8, 880.00, 2.6, 0.16, 'piano'], [26.2, 698.46, 3.0, 0.16, 'piano'],
    [27.6, 587.33, 3.0, 0.16, 'piano'], [28.6, 1174.66, 2.2, 0.12, 'chime'],
  ];

  for (const [t, freq, dur, vol, kind] of notes) {
    if (t + dur <= offsetSec) continue;
    const startAt = Math.max(0, t - offsetSec);
    const osc = audioCtx.createOscillator();
    const g = audioCtx.createGain();
    const filter = audioCtx.createBiquadFilter();
    filter.type = 'lowpass';
    if (kind === 'pad') {
      osc.type = 'sawtooth'; filter.frequency.value = 500;
      g.gain.setValueAtTime(0.0001, now + startAt);
      g.gain.linearRampToValueAtTime(vol, now + startAt + 1.0);
      g.gain.setValueAtTime(vol, now + startAt + Math.max(1.1, dur - 1.1));
      g.gain.exponentialRampToValueAtTime(0.0001, now + startAt + dur);
    } else if (kind === 'chime') {
      osc.type = 'sine'; filter.frequency.value = 3200;
      g.gain.setValueAtTime(0.0001, now + startAt);
      g.gain.linearRampToValueAtTime(vol, now + startAt + 0.03);
      g.gain.exponentialRampToValueAtTime(0.0001, now + startAt + dur);
    } else {
      osc.type = 'triangle'; filter.frequency.value = 1750;
      g.gain.setValueAtTime(0.0001, now + startAt);
      g.gain.linearRampToValueAtTime(vol, now + startAt + 0.04);
      g.gain.exponentialRampToValueAtTime(0.0001, now + startAt + dur);
    }
    osc.frequency.value = freq;
    osc.connect(filter).connect(g).connect(duckGain);
    osc.start(now + startAt);
    osc.stop(now + startAt + dur + 0.05);
    audioScheduledNodes.push(osc);
  }
}

function easeInOutSine(t) { return -(Math.cos(Math.PI * t) - 1) / 2; }

function drawCoverImage(img, scale, dx, dy, alpha) {
  if (!img || !img.complete) return;
  ctx.save(); ctx.globalAlpha = alpha;
  const cw = canvas.width, ch = canvas.height;
  const ir = img.width / img.height, cr = cw / ch;
  let drawW, drawH;
  if (ir > cr) { drawH = ch * scale; drawW = drawH * ir; }
  else { drawW = cw * scale; drawH = drawW / ir; }
  ctx.drawImage(img, (cw - drawW) / 2 + dx, (ch - drawH) / 2 + dy, drawW, drawH);
  ctx.restore();
}

function drawSnow(t) {
  ctx.save();
  for (const f of FLAKES) {
    const x = ((f.x0 + f.vx * t + Math.sin(t * 1.1 + f.phase) * f.sway) % 1120 + 1120) % 1120 - 20;
    const y = ((f.y0 + f.vy * t) % 1960 + 1960) % 1960 - 20;
    const grad = ctx.createRadialGradient(x, y, 0, x, y, f.radius);
    grad.addColorStop(0, \`rgba(255, 250, 244, \${f.alpha})\`);
    grad.addColorStop(1, 'rgba(255, 250, 244, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath(); ctx.arc(x, y, f.radius, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}

function drawCinemaOverlay(t) {
  const v = ctx.createRadialGradient(540, 920, 400, 540, 960, 1250);
  v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(0.7, 'rgba(5,9,18,0.22)'); v.addColorStop(1, 'rgba(3,6,14,0.68)');
  ctx.fillStyle = v; ctx.fillRect(0, 0, 1080, 1920);
  if (t < 0.7) { ctx.fillStyle = \`rgba(0,0,0,\${1 - t / 0.7})\`; ctx.fillRect(0, 0, 1080, 1920); }
}

function drawSubtitles(t) {
  const active = SUBTITLES.find((s) => t >= s.start && t <= s.end);
  if (!active) return;
  const alpha = Math.max(0, Math.min(Math.min(1, (t - active.start) / 0.22), Math.min(1, (active.end - t) / 0.25)));
  ctx.save(); ctx.globalAlpha = alpha; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  const baseY = 1525;
  if (active.speaker) {
    ctx.font = '600 34px "Noto Sans TC", "Microsoft JhengHei", sans-serif';
    ctx.fillStyle = '#f0cc8b'; ctx.shadowColor = 'rgba(0,0,0,0.85)'; ctx.shadowBlur = 12;
    ctx.fillText(active.speaker, 540, baseY - 64);
  }
  ctx.font = '600 46px "Noto Sans TC", "Microsoft JhengHei", sans-serif';
  ctx.shadowColor = 'rgba(0,0,0,0.92)'; ctx.shadowBlur = 18; ctx.shadowOffsetY = 3;
  ctx.lineWidth = 6; ctx.strokeStyle = 'rgba(8, 12, 22, 0.78)'; ctx.fillStyle = '#ffffff';
  const txt = active.text;
  const lines = txt.length > 15 ? [txt.slice(0, Math.ceil(txt.length / 2)), txt.slice(Math.ceil(txt.length / 2))] : [txt];
  lines.forEach((line, i) => { const y = baseY + i * 62; ctx.strokeText(line, 540, y); ctx.fillText(line, 540, y); });
  ctx.restore();
}

function drawTitleCard(t) {
  if (t < 27.6) return;
  const p = Math.min(1, (t - 27.6) / 1.0);
  const fadeOut = t > 29.4 ? Math.max(0, (30.0 - t) / 0.6) : 1;
  ctx.save();
  ctx.fillStyle = \`rgba(5, 8, 16, \${0.58 * p})\`; ctx.fillRect(0, 0, 1080, 1920);
  ctx.globalAlpha = p * fadeOut; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.shadowColor = 'rgba(0,0,0,0.85)'; ctx.shadowBlur = 24;
  ctx.font = '700 64px "Noto Serif TC", "PMingLiU", "Microsoft JhengHei", serif';
  ctx.fillStyle = '#f6dfb0'; ctx.fillText('雪夜重逢', 540, 860);
  ctx.font = '600 54px "Noto Serif TC", "PMingLiU", "Microsoft JhengHei", serif';
  ctx.fillStyle = '#ffffff'; ctx.fillText('冷血將軍只對她低頭', 540, 955);
  ctx.strokeStyle = 'rgba(246, 223, 176, 0.65)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(390, 1025); ctx.lineTo(690, 1025); ctx.stroke();
  ctx.font = '500 34px "Noto Sans TC", "Microsoft JhengHei", sans-serif';
  ctx.fillStyle = '#d9c5a0'; ctx.fillText('第 1 集 · 待 續', 540, 1085);
  ctx.restore();
}

function renderFrame(t) {
  ctx.fillStyle = '#050810'; ctx.fillRect(0, 0, 1080, 1920);
  const XFADE = 0.72;
  for (let i = 0; i < SHOTS.length; i++) {
    const s = SHOTS[i];
    if (t >= s.start - XFADE && t <= s.end + XFADE) {
      const e = easeInOutSine(Math.max(0, Math.min(1, (t - s.start) / (s.end - s.start))));
      const alpha = (i > 0 && t < s.start + XFADE) ? Math.max(0, Math.min(1, (t - (s.start - XFADE * 0.2)) / (XFADE * 1.2))) : 1;
      if (t >= s.start - 0.15 && t <= s.end + XFADE) {
        drawCoverImage(images[s.idx], s.s0 + (s.s1 - s.s0) * e, s.x0 + (s.x1 - s.x0) * e, s.y0 + (s.y1 - s.y0) * e, alpha);
      }
    }
  }
  drawSnow(t); drawCinemaOverlay(t); drawSubtitles(t); drawTitleCard(t);
}

let isPlaying = false, currentTime = 0, lastTs = null, isExporting = false;
function formatTime(sec) {
  const s = Math.max(0, Math.min(TOTAL_DURATION, sec));
  return \`\${String(Math.floor(s / 60)).padStart(2, '0')}:\${String(Math.floor(s % 60)).padStart(2, '0')}\`;
}

function tick(ts) {
  if (!isPlaying) return;
  if (lastTs === null) lastTs = ts;
  currentTime += Math.min(0.1, (ts - lastTs) / 1000);
  lastTs = ts;
  if (currentTime >= TOTAL_DURATION) {
    currentTime = TOTAL_DURATION; renderFrame(currentTime);
    scrubber.value = currentTime; curTimeEl.textContent = formatTime(currentTime);
    isPlaying = false; stopAudio(); playBtn.textContent = '▶ 播放先導片';
    if (!isExporting) statusEl.textContent = '播放完畢！點「🎬 匯出含配音影片」可下載成片。';
    return;
  }
  renderFrame(currentTime); scrubber.value = currentTime; curTimeEl.textContent = formatTime(currentTime);
  requestAnimationFrame(tick);
}

async function startPlayback(fromSec = currentTime) {
  if (fromSec >= TOTAL_DURATION - 0.05) fromSec = 0;
  currentTime = fromSec; await scheduleAudio(currentTime);
  isPlaying = true; lastTs = null; playBtn.textContent = '⏸ 暫停';
  requestAnimationFrame(tick);
}

function pausePlayback() { isPlaying = false; stopAudio(); playBtn.textContent = '▶ 繼續播放'; }

playBtn.addEventListener('click', () => {
  if (isExporting) return;
  if (isPlaying) pausePlayback();
  else { statusEl.textContent = '正在播放第 1 集（中文配音＋配樂＋字幕）…'; startPlayback(currentTime); }
});
restartBtn.addEventListener('click', () => { if (!isExporting) { statusEl.textContent = '重新播放第 1 集先導片…'; startPlayback(0); } });
voBtn.addEventListener('click', () => { voEnabled = !voEnabled; if (voBus) voBus.gain.value = voEnabled ? 1.15 : 0; voBtn.textContent = voEnabled ? '🎙️ 配音開' : '🎙️ 配音關'; });
bgmBtn.addEventListener('click', () => { bgmEnabled = !bgmEnabled; if (bgmBus) bgmBus.gain.value = bgmEnabled ? 0.62 : 0; bgmBtn.textContent = bgmEnabled ? '🎵 配樂開' : '🎵 配樂關'; });
scrubber.addEventListener('input', () => {
  if (isExporting) return;
  currentTime = parseFloat(scrubber.value); curTimeEl.textContent = formatTime(currentTime);
  renderFrame(currentTime); if (isPlaying) scheduleAudio(currentTime);
});

exportBtn.addEventListener('click', async () => {
  if (isExporting) return;
  if (!window.MediaRecorder) { statusEl.textContent = '此瀏覽器不支援直接錄製匯出，請使用最新版 Chrome 或 Edge 開啟。'; return; }
  isExporting = true; exportBtn.disabled = true; playBtn.disabled = true; restartBtn.disabled = true;
  statusEl.textContent = '正在即時錄製 30 秒 9:16 含中文配音影片（請勿切換分頁）…';
  await initAudio();
  const combined = new MediaStream([...canvas.captureStream(30).getVideoTracks(), ...recordDest.stream.getAudioTracks()]);
  const mimeType = ['video/webm;codecs=vp9,opus', 'video/webm;codecs=vp8,opus', 'video/webm'].find((m) => MediaRecorder.isTypeSupported(m)) || '';
  const recorder = new MediaRecorder(combined, mimeType ? { mimeType, videoBitsPerSecond: 6000000 } : undefined);
  const chunks = [];
  recorder.ondataavailable = (e) => { if (e.data && e.data.size > 0) chunks.push(e.data); };
  recorder.onstop = () => {
    const url = URL.createObjectURL(new Blob(chunks, { type: mimeType || 'video/webm' }));
    const a = document.createElement('a'); a.href = url; a.download = 'ep01_pilot_9x16_zh_vo.webm'; a.click();
    setTimeout(() => URL.revokeObjectURL(url), 5000);
    isExporting = false; exportBtn.disabled = false; playBtn.disabled = false; restartBtn.disabled = false;
    statusEl.textContent = '✅ 已匯出下載 ep01_pilot_9x16_zh_vo.webm（含完整中文配音＋配樂＋字幕！）';
  };
  recorder.start(250);
  await startPlayback(0);
  const checkDone = setInterval(() => {
    if (!isPlaying) { clearInterval(checkDone); setTimeout(() => { if (recorder.state !== 'inactive') recorder.stop(); }, 250); }
  }, 150);
});

SHOT_URLS.forEach((url, idx) => {
  const img = new Image();
  img.onload = () => { loadedCount++; if (loadedCount === SHOT_URLS.length) renderFrame(0); };
  img.src = url;
  images[idx] = img;
});
</script>
</body>
</html>
`;

const outPath = path.join(projectRoot, 'ep01_pilot_player.html');
fs.writeFileSync(outPath, html, 'utf8');
console.log('Built player:', outPath, 'bytes:', Buffer.byteLength(html));
