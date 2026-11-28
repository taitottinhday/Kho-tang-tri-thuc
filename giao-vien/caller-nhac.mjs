// Nhạc nền thật cho ba trò gọi tên, khớp nhịp với diễn biến.
// Cách khớp: trò chơi báo trước "còn lead giây nữa tới khoảnh khắc chính", bộ phát tính ngược
// để cú nhấn trong bài (accent) rơi đúng lúc đó, ở mọi nhịp chơi Nhanh / Vừa / Chậm.
const file = name => new URL('../assets/nhac/' + name, import.meta.url).href;

export const TRACKS = {
  /* 0–3,55 giây dồn căng rồi nổ nhịp; đoạn 4,08–9,36 là ba ô nhịp tròn nên nối vòng không nghe ra chỗ ghép */
  penalty: {
    url: file('sut-phat-den.mp3'),
    bed: { from: 4.08, gain: .42 },
    loop: [4.08, 9.3586],
    accents: { goal: { at: [3.55], gain: .9 } }
  },
  /* accent là đầu một câu nhạc: rơi đúng lúc luồng sáng nhấc bạn được chọn lên */
  ufo: {
    url: file('ufo.mp3'),
    bed: { from: 0, gain: .31 },
    loop: [3.98, 73.88],
    accents: { abduct: { at: [18.96, 36.98, 11.36], gain: .88 } }
  },
  /* bài lặp lại đúng mỗi 75 giây; accent là nốt ngân to: rơi đúng lúc trao giấy triệu tập */
  postal: {
    url: file('vit.mp3'),
    bed: { from: .48, gain: .30 },
    loop: [.48, 75.48],
    accents: { paper: { at: [61.18, 72.44], gain: .76 } }
  }
};

const FADE = .22;

/* Chỗ nối vòng: 10 mili giây cuối vòng chuyển dần sang đúng đoạn ngay trước điểm quay lại, nên không nghe tiếng “tách”. */
export function smoothSeam(buffer, [loopStart, loopEnd], seconds = .01) {
  const rate = buffer.sampleRate;
  const a = Math.round(loopStart * rate), z = Math.min(Math.round(loopEnd * rate), buffer.length);
  const n = Math.min(Math.round(seconds * rate), a, z - a);
  for (let channel = 0; channel < buffer.numberOfChannels; channel++) {
    const data = buffer.getChannelData(channel);
    for (let i = 0; i < n; i++) {
      const k = (i + 1) / n;
      data[z - n + i] = data[z - n + i] * (1 - k) + data[a - n + i] * k;
    }
  }
  return buffer;
}

/* Chỉ để kiểm thử: ghi lại các lần đổi đoạn. */
const log = entry => globalThis.__nhacLog?.push(entry);

export function createMusic(getContext, { onFail = () => {} } = {}) {
  const buffers = new Map();
  let voices = [];          // các đoạn đang phát hoặc đã hẹn giờ
  let game = '';
  let token = 0;            // đổi mỗi lần start/stop để việc tải chậm không bật nhạc trở lại

  function load(key) {
    const ctx = getContext();
    if (!ctx || !TRACKS[key]) return Promise.resolve(null);
    if (!buffers.has(key)) {
      buffers.set(key, fetch(TRACKS[key].url)
        .then(response => { if (!response.ok) throw new Error('HTTP ' + response.status); return response.arrayBuffer(); })
        .then(data => ctx.decodeAudioData(data))
        .then(buffer => smoothSeam(buffer, TRACKS[key].loop))
        .catch(error => { console.warn('Không tải được nhạc nền', key, error); buffers.delete(key); return null; }));
    }
    return buffers.get(key);
  }

  function fadeOut(voice, at, seconds) {
    const ctx = getContext();
    const from = Math.max(at, ctx.currentTime);
    const level = voice.gain.gain;
    if (level.cancelAndHoldAtTime) level.cancelAndHoldAtTime(from);
    else { level.cancelScheduledValues(from); level.setValueAtTime(voice.volume, from); }
    level.linearRampToValueAtTime(0, from + seconds);
    try { voice.source.stop(from + seconds + .05); } catch { /* đã hẹn dừng */ }
  }

  /* Phát bài từ vị trí offset, bắt đầu ở thời điểm `when` của đồng hồ âm thanh. */
  async function schedule(key, offset, when, volume, kind) {
    const mine = token;
    const buffer = await load(key);
    const ctx = getContext();
    if (mine !== token) return;
    if (!buffer) { onFail(key); return; }
    const [loopStart, loopEnd] = TRACKS[key].loop;
    const start = Math.max(when, ctx.currentTime);
    let position = offset + (start - when);          // tải chậm thì nhảy tới đúng chỗ đáng lẽ đang phát
    if (position >= loopEnd) position = loopStart + (position - loopStart) % (loopEnd - loopStart);
    const source = ctx.createBufferSource();
    const gain = ctx.createGain();
    source.buffer = buffer;
    source.loop = true;
    source.loopStart = loopStart;
    source.loopEnd = Math.min(loopEnd, buffer.duration);
    gain.gain.setValueAtTime(0, ctx.currentTime);
    gain.gain.setValueAtTime(0, start);
    gain.gain.linearRampToValueAtTime(volume, start + FADE);
    source.connect(gain).connect(ctx.destination);
    voices.forEach(old => fadeOut(old, start, FADE));
    const voice = { source, gain, volume };
    voices.push(voice);
    source.onended = () => { voices = voices.filter(item => item !== voice); gain.disconnect(); };
    source.start(start, position);
    log({ game: key, kind, offset: position, at: start, now: ctx.currentTime, volume });
  }

  function stop(seconds = .35) {
    token++;
    const ctx = voices.length ? getContext() : null;
    if (ctx) voices.forEach(voice => fadeOut(voice, ctx.currentTime, seconds)); // đoạn đang lắng vẫn được giữ để lần dừng sau cắt được ngay
    if (game) log({ game, kind: 'stop', seconds });
    game = '';
  }

  return {
    has: key => Boolean(TRACKS[key]),
    load,
    get playing() { return game; },
    start(key) {
      if (game === key) return;
      stop(.2);
      const ctx = getContext(); if (!ctx || !TRACKS[key]) return;
      game = key;
      const { from, gain } = TRACKS[key].bed;
      schedule(key, from, ctx.currentTime, gain, 'bed');
    },
    /* lead: số giây (thật) còn lại tới khoảnh khắc chính; ordinal: bạn thứ mấy trong lượt gọi */
    accent(name, lead, ordinal = 0) {
      const cue = TRACKS[game]?.accents[name];
      const ctx = cue && getContext();
      if (!ctx) return;
      const at = cue.at[ordinal % cue.at.length];
      const offset = Math.max(0, at - lead);
      const delay = Math.max(0, lead - at);          // đoạn dẫn ngắn hơn thời gian chờ: hẹn giờ vào sau
      schedule(game, offset, ctx.currentTime + delay, cue.gain, name);
    },
    /* nín lại trước cú quyết định: nhạc nhỏ dần để đoạn dồn căng nổi lên */
    hush(level = .14, seconds = .8) {
      const ctx = voices.length ? getContext() : null; if (!ctx) return;
      voices.forEach(voice => {
        voice.gain.gain.cancelScheduledValues(ctx.currentTime);
        voice.gain.gain.setValueAtTime(voice.volume, ctx.currentTime);
        voice.volume *= level;
        voice.gain.gain.linearRampToValueAtTime(voice.volume, ctx.currentTime + seconds);
      });
    },
    stop
  };
}
