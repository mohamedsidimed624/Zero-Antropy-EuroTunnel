import { useEffect, useRef } from "react";

export function useAudio(enabled: boolean) {
  const context = useRef<AudioContext>(null);

  useEffect(() => () => { void context.current?.close().catch(() => {}); }, []);

  return (type: "good" | "bad" | "spin") => {
    if (!enabled || typeof AudioContext === "undefined") return;
    try {
      const audio = context.current ??= new AudioContext();
      void audio.resume().catch(() => {});
      const now = audio.currentTime;
      const notes = type === "good" ? [450, 600, 800] : type === "bad" ? [215, 150] : [420];
      notes.forEach((frequency, index) => {
        const time = now + index * .09;
        const tone = audio.createOscillator();
        const gain = audio.createGain();
        tone.frequency.value = frequency;
        tone.type = "sine";
        gain.gain.setValueAtTime(.0001, time);
        gain.gain.exponentialRampToValueAtTime(.06, time + .02);
        gain.gain.exponentialRampToValueAtTime(.0001, time + .17);
        tone.connect(gain).connect(audio.destination);
        tone.start(time);
        tone.stop(time + .18);
      });
    } catch {
      // The game can run on browsers without available audio output.
    }
  };
}
