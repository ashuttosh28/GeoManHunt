const catLaugh = new Audio("/sounds/cat-laugh-meme-1.mp3");

catLaugh.preload = "auto";
catLaugh.volume = 0.8;

function playCatLaugh() {
  catLaugh.currentTime = 0;
  catLaugh.play().catch(() => {});
}

let audioContext;

function playTone(frequency, duration, delay = 0, type = "square") {
  try {
    audioContext ||= new (
      window.AudioContext || window.webkitAudioContext
    )();

    if (audioContext.state === "suspended") {
      audioContext.resume();
    }

    const oscillator = audioContext.createOscillator();
    const gain = audioContext.createGain();

    const start = audioContext.currentTime + delay;

    oscillator.type = type;
    oscillator.frequency.value = frequency;

    gain.gain.setValueAtTime(0.06, start);
    gain.gain.exponentialRampToValueAtTime(
      0.001,
      start + duration
    );

    oscillator.connect(gain);
    gain.connect(audioContext.destination);

    oscillator.start(start);
    oscillator.stop(start + duration);
  } catch {
    // Keep gameplay working if audio is unavailable.
  }
}

export const sounds = {
  correct() {
    playTone(523, 0.12);
    playTone(659, 0.12, 0.12);
    playTone(784, 0.25, 0.24);
  },

  wrong() {
    playTone(220, 0.15, 0, "sawtooth");
    playTone(130, 0.25, 0.15, "sawtooth");
  },

  clue() {
    playTone(880, 0.08);
    playTone(1100, 0.12, 0.08);
  },

  start() {
    playTone(392, 0.1);
    playTone(523, 0.1, 0.1);
    playTone(659, 0.2, 0.2);
  },

  victory() {
    [523, 659, 784, 1047].forEach((note, i) => {
      playTone(note, 0.25, i * 0.15);
    });
  },

  defeat: () => {
  playCatLaugh();
},
};