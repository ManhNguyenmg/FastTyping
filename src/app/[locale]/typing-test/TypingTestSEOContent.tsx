/**
 * SEO Content Block for the Typing Test page.
 *
 * PURPOSE:
 * - Provides the H1 keyword signal Google needs to rank this page
 * - Mirrors FAQ schema data as visible HTML (prevents schema drift penalty)
 * - Written in BLUF format (Bottom Line Up Front) for AI extraction (GEO)
 * - Placed BELOW the interactive tool — does NOT disrupt UX
 * - <= 300 words total
 */
export function TypingTestSEOContent() {
  return (
    <section
      aria-label="About the typing speed test"
      className="max-w-5xl mx-auto mt-8 ocean-card p-8 space-y-6"
    >
      {/* H1 — primary keyword signal */}
      <h1 className="text-2xl font-black tracking-tight text-ocean-text">
        Free Typing Speed Test — Check Your WPM Online
      </h1>

      {/* BLUF paragraph — AI extracts this as the "quick answer" */}
      <p className="text-ocean-muted leading-relaxed">
        FastTyping is a free online typing speed test. Type the words shown on screen as fast and
        accurately as you can. Your score is measured in{" "}
        <strong>WPM (Words Per Minute)</strong> — the number of correctly typed word-groups per
        minute. The average typist scores <strong>40 WPM</strong>. Professionals reach{" "}
        <strong>75–100 WPM</strong>. This test takes 60 seconds and works on any device.
      </p>

      {/* FAQ block — mirrors JSON-LD schema, prevents schema drift */}
      <div className="space-y-5 pt-2 border-t border-black/5">
        <div>
          <h2 className="font-bold text-ocean-text mb-1">What is a good typing speed?</h2>
          <p className="text-sm text-ocean-muted leading-relaxed">
            The average typing speed is <strong>40 WPM</strong>. Speeds of 65–75 WPM are above
            average. Professional typists typically exceed <strong>100 WPM</strong>. Top competitive
            typists reach 150+ WPM.
          </p>
        </div>

        <div>
          <h2 className="font-bold text-ocean-text mb-1">How is WPM calculated?</h2>
          <p className="text-sm text-ocean-muted leading-relaxed">
            WPM = (correct keystrokes ÷ 5) ÷ elapsed minutes. Each group of 5 characters counts as
            one "word." Accuracy is measured as correct words ÷ total words typed × 100%.
          </p>
        </div>

        <div>
          <h2 className="font-bold text-ocean-text mb-1">How can I improve my typing speed?</h2>
          <p className="text-sm text-ocean-muted leading-relaxed">
            Practice daily for 10–15 minutes. Focus on{" "}
            <strong>accuracy before speed</strong> — errors slow you down more than slow fingers.
            Use all 10 fingers with proper touch-typing technique. Set a WPM target and increase it
            gradually.
          </p>
        </div>

        <div>
          <h2 className="font-bold text-ocean-text mb-1">Is FastTyping free?</h2>
          <p className="text-sm text-ocean-muted leading-relaxed">
            Yes. FastTyping is completely free with no hidden paywalls. Take unlimited typing tests,
            track your progress over time, and compete on the global leaderboard — all at no cost.
          </p>
        </div>
      </div>
    </section>
  );
}
