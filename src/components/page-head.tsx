export function PageHead({ title, sub, actions }: { title: string; sub?: string; actions?: React.ReactNode }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-3 mb-5 fade-up">
      <div className="min-w-0">
        <h1 className="display text-[24px] sm:text-[27px] font-extrabold tracking-tight break-words">{title}</h1>
        {sub ? <p className="text-[13.5px] muted mt-1 max-w-[64ch]">{sub}</p> : null}
        <span className="hero-line block mt-2.5 w-20" />
      </div>
      {actions ? <div className="flex flex-wrap items-center gap-2">{actions}</div> : null}
    </div>
  );
}
