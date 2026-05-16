import { useMemo } from 'react';
import type { ResponseRow, Slide } from '@/lib/types';

interface Props {
  slide: Slide;
  responses: ResponseRow[];
}

function Bar({ label, value, total }: { label: string; value: number; total: number }) {
  const pct = total > 0 ? Math.round((value / total) * 100) : 0;
  return (
    <div className="space-y-1">
      <div className="flex justify-between text-sm">
        <span className="font-medium">{label}</span>
        <span className="text-muted-foreground">
          {value} ({pct}%)
        </span>
      </div>
      <div className="h-6 w-full overflow-hidden rounded-md bg-muted">
        <div
          className="h-full rounded-md bg-primary transition-all duration-500"
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}

export default function LiveResults({ slide, responses }: Props) {
  const empty = responses.length === 0;

  const pollTally = useMemo(() => {
    const tally = new Map<string, number>();
    for (const o of slide.config?.options ?? []) tally.set(o, 0);
    for (const r of responses) {
      if (r.payload.type === 'poll') {
        for (const c of r.payload.choice) tally.set(c, (tally.get(c) ?? 0) + 1);
      }
    }
    return [...tally.entries()];
  }, [responses, slide.config]);

  const wordTally = useMemo(() => {
    const tally = new Map<string, number>();
    for (const r of responses) {
      if (r.payload.type === 'wordcloud') {
        const w = r.payload.text.trim().toLowerCase();
        if (w) tally.set(w, (tally.get(w) ?? 0) + 1);
      }
    }
    return [...tally.entries()].sort((a, b) => b[1] - a[1]);
  }, [responses]);

  const rankingAvg = useMemo(() => {
    const sum = new Map<string, number>();
    const count = new Map<string, number>();
    for (const r of responses) {
      if (r.payload.type === 'ranking') {
        r.payload.order.forEach((opt, idx) => {
          sum.set(opt, (sum.get(opt) ?? 0) + idx + 1);
          count.set(opt, (count.get(opt) ?? 0) + 1);
        });
      }
    }
    return (slide.config?.options ?? [])
      .map((opt) => ({
        opt,
        avg: count.get(opt) ? (sum.get(opt) ?? 0) / (count.get(opt) ?? 1) : 0,
      }))
      .sort((a, b) => a.avg - b.avg);
  }, [responses, slide.config]);

  if (slide.kind === 'content') {
    return null;
  }

  if (empty) {
    return (
      <p className="text-center text-sm text-muted-foreground">
        Inga svar ännu — väntar på deltagarna.
      </p>
    );
  }

  if (slide.kind === 'poll') {
    const total = responses.length;
    return (
      <div className="space-y-4">
        {pollTally.map(([label, value]) => (
          <Bar key={label} label={label} value={value} total={total} />
        ))}
      </div>
    );
  }

  if (slide.kind === 'wordcloud') {
    const max = Math.max(...wordTally.map(([, c]) => c), 1);
    return (
      <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-2">
        {wordTally.map(([word, count]) => (
          <span
            key={word}
            className="font-semibold leading-tight text-primary"
            style={{ fontSize: `${1 + (count / max) * 2.5}rem` }}
          >
            {word}
          </span>
        ))}
      </div>
    );
  }

  if (slide.kind === 'opentext') {
    return (
      <div className="grid gap-2 sm:grid-cols-2">
        {responses
          .filter((r) => r.payload.type === 'opentext')
          .map((r) => (
            <div key={r.id} className="rounded-md border bg-muted/40 p-3 text-sm">
              {r.payload.type === 'opentext' ? r.payload.text : ''}
            </div>
          ))}
      </div>
    );
  }

  // ranking
  return (
    <div className="space-y-2">
      {rankingAvg.map(({ opt, avg }, idx) => (
        <div
          key={opt}
          className="flex items-center justify-between rounded-md border p-3 text-sm"
        >
          <span>
            <span className="mr-2 font-semibold text-muted-foreground">#{idx + 1}</span>
            {opt}
          </span>
          <span className="text-muted-foreground">snitt {avg.toFixed(2)}</span>
        </div>
      ))}
    </div>
  );
}
