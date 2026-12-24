/*
#---------
# TRACKS
#---------
*/
const TRACKS = {
  game: {
    tempo: 150, rush: 184, wave: "square", volume: 0.16, drums: true,
    lead: [
      69, 0, 72, 76, 74, 72, 69, 0, 67, 0, 71, 74, 72, 71, 67, 0,
      65, 0, 69, 72, 76, 74, 72, 69, 68, 71, 76, 71, 80, 0, 76, 0,
      81, 79, 76, 72, 76, 0, 76, 74, 79, 77, 74, 71, 74, 0, 74, 72,
      77, 76, 72, 69, 72, 74, 76, 77, 76, 0, 68, 71, 76, 80, 83, 0
    ],
    bass: [45, 43, 41, 40, 45, 43, 41, 40]
  },
  menu: {
    tempo: 104, rush: 104, wave: "triangle", volume: 0.3, drums: false,
    lead: [
      72, 0, 76, 0, 79, 0, 76, 0, 69, 0, 72, 0, 76, 0, 72, 0,
      65, 0, 69, 0, 72, 74, 72, 0, 67, 0, 71, 0, 74, 0, 71, 0
    ],
    bass: [48, 45, 41, 43]
  }
};
/*
#---------
# ENGINE
#---------
*/
const Sound = (() => {
  let audio = null, music = null, effects = null, noise = null;
  let track = null, step = 0, next = 0, rush = false;
  const volume = { music: 0.5, sfx: 0.7 };
  const hz = note => 440 * Math.pow(2, (note - 69) / 12);

  function unlock() {
    const Context = window.AudioContext || window.webkitAudioContext;
    if (!Context) return;
    if (!audio) {
      audio = new Context();
      music = audio.createGain();
      effects = audio.createGain();
      music.connect(audio.destination);
      effects.connect(audio.destination);
      noise = audio.createBuffer(1, audio.sampleRate * 0.5, audio.sampleRate);
      const data = noise.getChannelData(0);
      for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
      apply();
      setInterval(schedule, 30);
    }
    if (audio.state !== "running" && !document.hidden) audio.resume();
  }

  function apply() {
    if (!audio) return;
    music.gain.value = volume.music;
    effects.gain.value = volume.sfx;
  }

  function envelope(out, when, length, level) {
    const gain = audio.createGain();
    gain.gain.setValueAtTime(level, when);
    gain.gain.exponentialRampToValueAtTime(0.001, when + length);
    gain.connect(out);
    return gain;
  }

  function tone(out, wave, from, to, when, length, level) {
    const osc = audio.createOscillator();
    osc.type = wave;
    osc.frequency.setValueAtTime(from, when);
    osc.frequency.exponentialRampToValueAtTime(to, when + length);
    osc.connect(envelope(out, when, length, level));
    osc.start(when);
    osc.stop(when + length);
  }

  function hiss(out, when, length, level, cutoff) {
    const source = audio.createBufferSource(), filter = audio.createBiquadFilter();
    source.buffer = noise;
    filter.type = "highpass";
    filter.frequency.value = cutoff;
    source.connect(filter);
    filter.connect(envelope(out, when, length, level));
    source.start(when);
    source.stop(when + length);
  }

  function playStep(t, when, length) {
    const i = step % t.lead.length, beat = i % 8;
    const note = t.lead[i], root = t.bass[Math.floor(i / 8)];
    if (note) tone(music, t.wave, hz(note), hz(note), when, length * 0.95, t.volume);
    if (t.drums) {
      const low = hz(root + (beat % 2 ? 12 : 0));
      tone(music, "triangle", low, low, when, length * 0.9, 0.34);
      if (beat % 4 === 0) tone(music, "sine", 150, 45, when, 0.14, 0.55);
      if (beat % 4 === 2) hiss(music, when, 0.12, 0.2, 1500);
      hiss(music, when, 0.03, 0.07, 7000);
    } else if (beat % 4 === 0) {
      tone(music, "sine", hz(root), hz(root), when, length * 3.5, 0.3);
    }
  }

  function schedule() {
    if (!track || audio.state !== "running") return;
    const t = TRACKS[track], length = 30 / (rush ? t.rush : t.tempo);
    if (next < audio.currentTime) next = audio.currentTime + 0.05;
    while (next < audio.currentTime + 0.15) {
      if (volume.music > 0) playStep(t, next, length);
      step++;
      next += length;
    }
  }

  function notes(list, wave, gap, length, level) {
    list.forEach((n, i) => tone(effects, wave, hz(n), hz(n), audio.currentTime + i * gap, length, level));
  }

  const SFX = {
    pickup: () => notes([76, 83, 88], "square", 0.06, 0.1, 0.2),
    boost: () => notes([60, 67, 72, 79], "square", 0.05, 0.12, 0.2),
    hole: now => hiss(effects, now, 0.18, 0.4, 500),
    trap: now => tone(effects, "square", 500, 70, now, 0.4, 0.25),
    throw: now => tone(effects, "sine", 350, 900, now, 0.16, 0.4),
    hit: now => {
      hiss(effects, now, 0.1, 0.4, 900);
      tone(effects, "square", 220, 80, now, 0.18, 0.3);
    },
    rak: () => notes([55, 59, 62, 67], "sawtooth", 0.08, 0.12, 0.18),
    warn: () => notes([86, 86], "square", 0.14, 0.09, 0.18),
    rooster: now => {
      [[500, 700, 0, 0.12], [650, 850, 0.14, 0.12], [900, 450, 0.28, 0.4]]
        .forEach(([a, b, at, length]) => tone(effects, "sawtooth", a, b, now + at, length, 0.22));
      hiss(effects, now, 0.2, 0.3, 300);
    },
    win: () => notes([72, 76, 79, 84, 79, 84, 88], "square", 0.12, 0.22, 0.22),
    lose: () => notes([64, 63, 62, 49], "sawtooth", 0.2, 0.3, 0.22),
    click: () => notes([79], "square", 0, 0.05, 0.12)
  };

  return {
    unlock,
    play(name) {
      if (audio && audio.state === "running" && volume.sfx > 0) SFX[name](audio.currentTime);
    },
    music(name, fast) {
      rush = fast;
      if (name === track) return;
      track = name;
      step = 0;
      next = 0;
    },
    volume(kind, value) {
      volume[kind] = value;
      apply();
    },
    sleep() {
      if (audio) audio.suspend();
    },
    get context() {
      return audio;
    },
    get output() {
      return music;
    }
  };
})();
