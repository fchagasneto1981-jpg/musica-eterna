const waveBars = [34, 58, 42, 78, 52, 88, 45, 68, 36, 72, 48, 82, 40, 62, 50, 76];

export function MusicPlayerMockup() {
  return (
    <div className="relative mx-auto w-full max-w-md animate-float">
      <div className="absolute -inset-5 rounded-[2rem] bg-champagne/10 blur-3xl" />
      <div className="glass-card relative overflow-hidden rounded-[2rem] p-5 sm:p-6">
        <div className="absolute right-0 top-0 h-40 w-40 rounded-full bg-champagne/10 blur-3xl" />
        <div className="grid grid-cols-[88px_1fr] gap-4">
          <div className="relative aspect-square overflow-hidden rounded-3xl border border-champagne/30 bg-gradient-to-br from-[#301331] via-[#151021] to-[#D8B46A] p-3 shadow-glow">
            <div className="h-full rounded-2xl border border-white/15 bg-black/20">
              <div className="mx-auto mt-5 h-10 w-10 rounded-full border border-champagne/40 bg-champagne/15" />
              <div className="mx-auto mt-3 h-2 w-11 rounded-full bg-champagne/60" />
              <div className="mx-auto mt-2 h-2 w-7 rounded-full bg-cream/35" />
            </div>
          </div>
          <div className="min-w-0 self-center">
            <p className="eyebrow tracking-[0.2em]">Faixa demonstrativa</p>
            <h3 className="mt-2 truncate font-display text-2xl text-cream">Nossa História</h3>
            <p className="text-sm text-muted">Música personalizada</p>
          </div>
        </div>

        <div className="mt-7 flex items-center gap-4">
          <div className="grid h-14 w-14 shrink-0 place-items-center rounded-full bg-gradient-to-br from-[#F2DDA0] to-[#B9883E] text-[#150d18] shadow-glow">
            <span className="ml-1 text-xl">▶</span>
          </div>
          <div className="h-2 flex-1 overflow-hidden rounded-full bg-white/10">
            <div className="h-full w-7/12 rounded-full bg-gradient-to-r from-champagne to-[#F2DDA0]" />
          </div>
          <span className="text-xs text-muted">2:41</span>
        </div>

        <div className="sound-wave mt-7 flex h-20 items-end justify-between gap-1 rounded-3xl border border-champagne/15 bg-black/20 px-4 py-4">
          {waveBars.map((height, index) => (
            <span
              key={index}
              className="w-2 rounded-full bg-gradient-to-t from-champagne/35 to-[#F2DDA0] animate-wave"
              style={{ height: `${height}%`, animationDelay: `${index * 0.07}s` }}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
