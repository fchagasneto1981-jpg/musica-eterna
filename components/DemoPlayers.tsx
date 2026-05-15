"use client";

import { MouseEvent, useEffect, useRef, useState } from "react";

type DemoTrack = {
  id: string;
  title: string;
  style: string;
  audioSrc: string;
  duration: number;
};

const demos: DemoTrack[] = [
  {
    id: "ana",
    title: "Ana, Desde Que Você Chegou",
    style: "Sertanejo romântico",
    audioSrc: "/audios/ana-desde-que-voce-chegou.mp3",
    duration: 42
  },
  {
    id: "dona-maria",
    title: "Dona Maria, Minha Gratidão",
    style: "Piano emocional",
    audioSrc: "/audios/dona-maria-minha-gratidao.mp3",
    duration: 38
  },
  {
    id: "juliana",
    title: "Juliana, Me Perdoa",
    style: "Voz e violão",
    audioSrc: "/audios/juliana-me-perdoa.mp3",
    duration: 45
  },
  {
    id: "lucas-mariana",
    title: "Lucas e Mariana",
    style: "Pop romântico",
    audioSrc: "/audios/lucas-e-mariana.mp3",
    duration: 40
  },
  {
    id: "jose",
    title: "José, Deus Não Te Esqueceu",
    style: "Gospel / inspiracional",
    audioSrc: "/audios/jose-deus-nao-te-esqueceu.mp3",
    duration: 44
  },
  {
    id: "rafaela",
    title: "Rafaela, Você É Luz",
    style: "EDM emocional",
    audioSrc: "/audios/rafaela-voce-e-luz.mp3",
    duration: 39
  },
  {
    id: "camila",
    title: "Camila, Meu Lugar é Você",
    style: "Pagode romântico",
    audioSrc: "/audios/camila-meu-lugar-e-voce.mp3",
    duration: 41
  },
  {
    id: "larissa",
    title: "Larissa, Teu Jeito Me Encontrou",
    style: "Trap romântico / R&B",
    audioSrc: "/audios/larissa-teu-jeito-me-encontrou.mp3",
    duration: 42
  }
];

const bars = [32, 54, 42, 72, 48, 86, 58, 76, 44, 66, 52, 82, 38, 70, 56, 78, 46, 64, 50, 88];

function formatTime(seconds: number) {
  if (!Number.isFinite(seconds) || seconds <= 0) return "0:00";

  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = Math.floor(seconds % 60)
    .toString()
    .padStart(2, "0");

  return `${minutes}:${remainingSeconds}`;
}

export function DemoPlayers() {
  const [playingId, setPlayingId] = useState<string | null>(null);
  const [currentTimeById, setCurrentTimeById] = useState<Record<string, number>>({});
  const [durationById, setDurationById] = useState<Record<string, number>>({});
  const audioRef = useRef<{ id: string; element: HTMLAudioElement } | null>(null);

  function stopAudio(resetActive = true, resetProgress = false) {
    const currentAudio = audioRef.current;

    if (currentAudio) {
      currentAudio.element.pause();

      if (resetProgress) {
        currentAudio.element.currentTime = 0;
        setCurrentTimeById((current) => ({ ...current, [currentAudio.id]: 0 }));
      }

      audioRef.current = null;
    }

    if (resetActive) {
      setPlayingId(null);
    }
  }

  function play(track: DemoTrack) {
    if (playingId === track.id) {
      stopAudio(true, false);
      return;
    }

    stopAudio(true, false);
    setPlayingId(track.id);

    const audio = new Audio(track.audioSrc);
    audio.preload = "metadata";
    audioRef.current = { id: track.id, element: audio };

    const savedTime = currentTimeById[track.id] ?? 0;

    audio.addEventListener("loadedmetadata", () => {
      if (audioRef.current?.element !== audio) return;

      const duration = Number.isFinite(audio.duration) ? audio.duration : track.duration;
      setDurationById((current) => ({ ...current, [track.id]: duration }));

      if (savedTime > 0 && savedTime < duration) {
        audio.currentTime = savedTime;
      }
    });

    audio.addEventListener("timeupdate", () => {
      if (audioRef.current?.element !== audio) return;
      setCurrentTimeById((current) => ({ ...current, [track.id]: audio.currentTime }));
    });

    audio.addEventListener(
      "ended",
      () => {
        if (audioRef.current?.element !== audio) return;

        setCurrentTimeById((current) => ({ ...current, [track.id]: 0 }));
        stopAudio(true, false);
      },
      { once: true }
    );

    audio.addEventListener(
      "error",
      () => {
        if (audioRef.current?.element !== audio) return;

        setDurationById((current) => ({ ...current, [track.id]: track.duration }));
        stopAudio(true, false);
      },
      { once: true }
    );

    audio.play().catch(() => {
      if (audioRef.current?.element !== audio) return;
      stopAudio(true, false);
    });
  }

  function handleSeek(event: MouseEvent<HTMLButtonElement>, track: DemoTrack) {
    const duration = durationById[track.id] || track.duration;
    if (!duration) return;

    const rect = event.currentTarget.getBoundingClientRect();
    const percent = Math.min(1, Math.max(0, (event.clientX - rect.left) / rect.width));
    const nextTime = percent * duration;

    setCurrentTimeById((current) => ({ ...current, [track.id]: nextTime }));

    if (audioRef.current?.id === track.id) {
      audioRef.current.element.currentTime = nextTime;
    }
  }

  useEffect(() => () => stopAudio(true, false), []);

  return (
    <section className="mx-auto w-full max-w-6xl px-5 py-12 sm:px-8 lg:px-10">
      <div className="mx-auto max-w-3xl text-center">
        <p className="eyebrow">Faixas demonstrativas</p>
        <h2 className="section-title">Ouça exemplos de histórias que viraram música</h2>
        <p className="mt-4 text-base leading-8 text-muted">
          Cada exemplo mostra como nomes, sentimentos e momentos especiais podem se transformar em uma canção
          personalizada.
        </p>
        <p className="mt-2 text-sm leading-7 text-champagne">
          Os nomes são fictícios, mas a emoção é exatamente o que criamos para histórias reais.
        </p>
      </div>
      <div className="mt-9 grid gap-5">
        {demos.map((demo) => {
          const isPlaying = playingId === demo.id;
          const duration = durationById[demo.id] || demo.duration;
          const currentTime = currentTimeById[demo.id] || 0;
          const progress = duration > 0 ? Math.min(100, (currentTime / duration) * 100) : 0;

          return (
            <article
              key={demo.id}
              className={`glass-card rounded-[2rem] p-5 transition sm:p-6 ${
                isPlaying ? "border-champagne/55 shadow-glow" : "hover:border-champagne/35"
              }`}
            >
              <div className="grid gap-5 lg:grid-cols-[auto_1fr_240px] lg:items-center">
                <div className="flex items-center gap-4">
                  <button
                    type="button"
                    onClick={() => play(demo)}
                    className="grid h-16 w-16 shrink-0 place-items-center rounded-full bg-gradient-to-br from-[#F2DDA0] to-[#B9883E] text-lg font-black text-night shadow-glow transition hover:-translate-y-0.5"
                    aria-label={isPlaying ? `Pausar faixa ${demo.title}` : `Tocar faixa ${demo.title}`}
                  >
                    {isPlaying ? "II" : "▶"}
                  </button>
                  <div className="min-w-0">
                    <span className="mb-2 inline-flex rounded-full border border-champagne/25 bg-champagne/10 px-3 py-1 text-[0.68rem] font-bold uppercase tracking-[0.14em] text-[#F2DDA0]">
                      Exemplo demonstrativo
                    </span>
                    <h3 className="font-display text-2xl leading-tight text-cream">{demo.title}</h3>
                    <p className="mt-1 text-sm text-muted">{demo.style}</p>
                  </div>
                </div>

                <div className="min-w-0">
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={(event) => handleSeek(event, demo)}
                      className="group flex h-8 flex-1 items-center rounded-full text-left"
                      aria-label={`Ir para posição da faixa ${demo.title}`}
                    >
                      <span className="block h-2 w-full overflow-hidden rounded-full bg-white/10">
                        <span
                          className="block h-full rounded-full bg-gradient-to-r from-champagne to-[#F2DDA0] transition-[width] duration-150 group-hover:brightness-110"
                          style={{ width: `${progress}%` }}
                        />
                      </span>
                    </button>
                    <span className="w-10 text-right text-xs text-muted">{formatTime(duration)}</span>
                  </div>
                </div>

                <div className="flex h-20 items-end justify-between gap-1 rounded-3xl border border-champagne/15 bg-black/20 px-4 py-3">
                  {bars.map((height, barIndex) => (
                    <span
                      key={barIndex}
                      className={`w-2 rounded-full bg-gradient-to-t from-champagne/30 to-[#F2DDA0] ${
                        isPlaying ? "animate-wave" : ""
                      }`}
                      style={{
                        height: `${isPlaying ? height : 30 + (barIndex % 4) * 5}%`,
                        animationDelay: `${barIndex * 0.045}s`
                      }}
                    />
                  ))}
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
