/*
#---------
# TRACKS
#---------
*/
const MAP_MUSIC = { beach: "run", jungle: "run", snow: "arcade", volcano: "fight" };
const MUSIC_LEVEL = 0.6;

/*
#---------
# ENGINE
#---------
*/
const Sound = (() => {
  let audio = null, music = null, effects = null, noise = null;
  let track = null;
  const volume = { music: 0.5, sfx: 0.7 };
  const hz = note => 440 * Math.pow(2, (note - 69) / 12);
  const player = new Audio();
  player.loop = true;
  const voice = new Audio("assets/bomzh.mp3");
  voice.loop = true;
  voice.preload = "auto";
  let speech = null, spoken = 0, primed = false;

  function prime() {
    if (primed || spoken) return;
    voice.muted = true;
    voice.play().then(() => {
      primed = true;
      if (!spoken) voice.pause();
      voice.muted = false;
    }).catch(() => {
      voice.muted = false;
    });
  }

  function resume() {
    if (track && volume.music > 0 && !document.hidden) player.play().catch(() => {});
  }

  function unlock() {
    const Context = window.AudioContext || window.webkitAudioContext;
    if (Context && !audio) {
      audio = new Context();
      effects = audio.createGain();
      effects.connect(audio.destination);
      if (location.protocol.startsWith("http")) {
        music = audio.createGain();
        audio.createMediaElementSource(player).connect(music);
        music.connect(audio.destination);
        speech = audio.createGain();
        audio.createMediaElementSource(voice).connect(speech);
        speech.connect(audio.destination);
      }
      noise = audio.createBuffer(1, audio.sampleRate * 0.5, audio.sampleRate);
      const data = noise.getChannelData(0);
      for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
      apply();
    }
    if (audio && audio.state !== "running" && !document.hidden) audio.resume();
    if (player.paused) resume();
    prime();
  }

  function apply() {
    const level = volume.music * MUSIC_LEVEL * (spoken ? 0.4 : 1);
    if (music) music.gain.value = level;
    player.volume = music ? 1 : level;
    if (effects) effects.gain.value = volume.sfx * 0.65;
    if (volume.music <= 0) player.pause();
    else if (player.paused) resume();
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
    coin: () => notes([88, 95], "square", 0.05, 0.1, 0.16),
    award: () => notes([79, 83, 86, 91], "square", 0.08, 0.16, 0.2),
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
      player.playbackRate = fast ? 1.12 : 1;
      if (name === track) return;
      const resumed = name && player.dataset.track === name;
      track = name;
      if (!name) return player.pause();
      if (!resumed) {
        player.dataset.track = name;
        player.src = "assets/music/" + name + ".mp3";
      }
      resume();
    },
    rewind() {
      player.currentTime = 0;
    },
    speak(level) {
      const next = volume.sfx > 0 && !document.hidden ? level * Math.min(1, volume.sfx * 1.3) : 0;
      const changed = !next !== !spoken;
      spoken = next;
      if (speech) speech.gain.value = next;
      voice.volume = speech ? 1 : next;
      if (changed) {
        apply();
        if (next) voice.currentTime = 0;
        else voice.pause();
      }
      if (next && voice.paused) voice.play().catch(() => {});
    },
    volume(kind, value) {
      volume[kind] = value;
      apply();
    },
    sleep() {
      player.pause();
      voice.pause();
      if (audio) audio.suspend();
    },
    get player() {
      return player;
    }
  };
})();
