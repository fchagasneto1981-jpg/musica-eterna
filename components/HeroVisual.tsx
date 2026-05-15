const heroBars = [42, 68, 36, 84, 58, 92, 46, 76, 52, 88, 40, 70, 60, 80, 48, 66];

export function HeroVisual() {
  return (
    <div className="relative mx-auto hidden w-full max-w-md lg:block">
      <div className="absolute -inset-10 rounded-full bg-champagne/10 blur-3xl" />
      <div className="glass-card relative overflow-hidden rounded-[2rem] p-8">
        <div className="absolute -right-16 -top-16 h-44 w-44 rounded-full border border-champagne/20 bg-champagne/10 blur-sm" />
        <div className="absolute -bottom-20 -left-16 h-56 w-56 rounded-full border border-[#70499e]/25 bg-[#70499e]/10 blur-sm" />
        <p className="eyebrow">Histórias em som</p>
        <div className="mt-8 flex h-56 items-center justify-center gap-2 rounded-[1.75rem] border border-champagne/15 bg-black/20 px-6">
          {heroBars.map((height, index) => (
            <span
              key={index}
              className="w-3 rounded-full bg-gradient-to-t from-champagne/20 via-champagne/60 to-[#F2DDA0]"
              style={{ height: `${height}%`, opacity: 0.42 + (index % 5) * 0.1 }}
            />
          ))}
        </div>
        <div className="mt-7 grid grid-cols-3 gap-3">
          {["Letra", "Melodia", "Voz"].map((item) => (
            <div key={item} className="rounded-2xl border border-champagne/15 bg-white/[0.04] p-3 text-center text-sm font-semibold text-cream">
              {item}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
