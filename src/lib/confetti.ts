type ConfettiFn = (options?: Record<string, unknown>) => Promise<undefined> | null;
let confettiLoader: Promise<ConfettiFn> | null = null;

async function loadConfetti() {
  confettiLoader ??= import('canvas-confetti').then((module) => module.default as unknown as ConfettiFn);
  return confettiLoader;
}

export function fireConfetti() {
  const colors = ['#32FF7E', '#3B82F6', '#A855F7', '#EC4899', '#FFD700'];
  void loadConfetti().then((confetti) => {
    confetti({
      particleCount: 80,
      spread: 70,
      origin: { y: 0.6 },
      colors,
    });
    setTimeout(() => {
      confetti({
        particleCount: 50,
        angle: 60,
        spread: 55,
        origin: { x: 0 },
        colors,
      });
    }, 200);
    setTimeout(() => {
      confetti({
        particleCount: 50,
        angle: 120,
        spread: 55,
        origin: { x: 1 },
        colors,
      });
    }, 400);
  });
}

export function fireSmallConfetti() {
  void loadConfetti().then((confetti) => {
    confetti({
      particleCount: 40,
      spread: 45,
      origin: { y: 0.7 },
      colors: ['#32FF7E', '#3B82F6', '#A855F7'],
    });
  });
}
