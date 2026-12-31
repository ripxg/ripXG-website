/**
 * The hero picture: which judges finish before a reply is sent?
 * Verdict times are the ones quoted in the December 2026 article. The one-second
 * deadline is an example and is labelled as one.
 */
const SCALE = 5; // seconds across the chart
const pct = (seconds: number) => `${(seconds / SCALE) * 100}%`;

const judges = [
  { name: 'Small tuned model', time: 'about 0.3 s', from: 0, to: 0.33, verdict: 'Can block it', ok: true },
  { name: 'Frontier LLM as judge', time: '2 to 5 s', from: 2, to: 5, verdict: 'Can only report it', ok: false },
];

export default function GuardrailTiming() {
  return (
    <figure className="rounded-lg bg-purple-900 p-5 sm:p-7">
      <figcaption className="text-lg font-semibold leading-snug text-white">
        Your agent’s reply goes out in one second. Which check can still stop it?
      </figcaption>
      <div className="mt-6 space-y-7">
        {judges.map((j) => (
          <div key={j.name}>
            <div className="flex flex-wrap justify-between gap-x-4 text-white">
              <span>{j.name}</span>
              <span className="text-purple-200">{j.time}</span>
            </div>
            <div className="relative mt-3 h-10 bg-purple-950">
              <div
                className={`absolute inset-y-0 left-0 ${j.ok ? 'bg-gold-400' : 'bg-purple-600'}`}
                style={{ width: pct(j.ok ? j.to : j.from) }}
              />
              {!j.ok && (
                <div className="absolute inset-y-0 bg-purple-700" style={{ left: pct(j.from), width: pct(j.to - j.from) }} />
              )}
              <div aria-hidden="true" className="absolute -inset-y-1 border-l-2 border-white" style={{ left: pct(1) }}>
                <span className="flex h-full items-center whitespace-nowrap pl-2 text-sm text-white">Reply sent</span>
              </div>
            </div>
            <p className={`mt-3 text-lg font-semibold ${j.ok ? 'text-gold-400' : 'text-white'}`}>{j.verdict}</p>
          </div>
        ))}
      </div>
      <p className="mt-6 text-sm text-purple-200">
        One second is an example. Verdict times are from my December 2026 article.
      </p>
    </figure>
  );
}
