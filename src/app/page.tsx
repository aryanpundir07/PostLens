import { Check, LockKeyhole, ShieldCheck, Sparkles } from "lucide-react";

import { PostLensWorkspace } from "@/components/PostLensWorkspace";

const workflowSteps = [
  { detail: "Choose one file", label: "Upload" },
  { detail: "Read it locally", label: "Extract" },
  { detail: "Edit the result", label: "Review" },
  { detail: "Get clear suggestions", label: "Analyse" },
];

const highlights = [
  "PDF and image support",
  "Editable extracted text",
  "Transparent engagement tips",
];

export default function Home() {
  return (
    <div
      className="relative min-h-screen overflow-hidden bg-slate-950 text-slate-100"
      id="top"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-[34rem] bg-[radial-gradient(circle_at_20%_10%,rgba(34,211,238,0.14),transparent_38%),radial-gradient(circle_at_80%_0%,rgba(129,140,248,0.12),transparent_34%)]"
      />

      <a
        className="sr-only z-50 rounded-lg bg-cyan-200 px-4 py-2 text-sm font-semibold text-slate-950 focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:ring-2 focus:ring-white"
        href="#main-content"
      >
        Skip to main content
      </a>

      <div className="relative mx-auto max-w-7xl px-5 py-6 sm:px-8 lg:px-12">
        <header className="flex items-center justify-between border-b border-white/10 pb-6">
          <a
            className="rounded-sm text-xl font-semibold tracking-tight outline-none focus-visible:ring-2 focus-visible:ring-cyan-300 focus-visible:ring-offset-4 focus-visible:ring-offset-slate-950"
            href="#top"
          >
            Post<span className="text-cyan-300">Lens</span>
          </a>
          <div className="flex items-center gap-2 text-sm text-slate-400">
            <LockKeyhole
              aria-hidden="true"
              className="size-4 text-emerald-300"
            />
            <span className="hidden sm:inline">Private browser processing</span>
            <span className="sm:hidden">Private</span>
          </div>
        </header>

        <main id="main-content" tabIndex={-1}>
          <section className="grid items-center gap-10 py-14 lg:grid-cols-[0.86fr_1.14fr] lg:gap-16 lg:py-20">
            <div>
              <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-cyan-300/20 bg-cyan-300/10 px-3 py-1.5 text-xs font-semibold tracking-wide text-cyan-200 uppercase">
                <Sparkles aria-hidden="true" className="size-3.5" />
                Social content, brought into focus
              </div>
              <h1 className="max-w-2xl text-4xl leading-[1.08] font-semibold tracking-[-0.035em] text-balance sm:text-5xl xl:text-6xl">
                Extract the message. Sharpen the impact.
              </h1>
              <p className="mt-6 max-w-xl text-base leading-7 text-slate-300 sm:text-lg sm:leading-8">
                Turn PDFs and images into editable text, then get a practical,
                rule-based review for stronger social media posts.
              </p>

              <ul className="mt-7 space-y-3 text-sm text-slate-300">
                {highlights.map((highlight) => (
                  <li className="flex items-center gap-3" key={highlight}>
                    <span className="flex size-5 items-center justify-center rounded-full bg-emerald-300/15 text-emerald-300">
                      <Check aria-hidden="true" className="size-3.5" />
                    </span>
                    {highlight}
                  </li>
                ))}
              </ul>
            </div>

            <PostLensWorkspace />
          </section>

          <section aria-labelledby="workflow-title" className="pb-14 lg:pb-20">
            <div className="mb-5 flex items-end justify-between gap-6">
              <div>
                <p className="text-xs font-semibold tracking-[0.18em] text-cyan-300 uppercase">
                  Simple by design
                </p>
                <h2 className="mt-2 text-xl font-semibold" id="workflow-title">
                  One clear path from file to feedback
                </h2>
              </div>
              <p className="hidden max-w-sm text-right text-sm leading-6 text-slate-400 md:block">
                Each stage stays visible, so you always know what happens next.
              </p>
            </div>

            <ol
              aria-label="PostLens workflow"
              className="grid grid-cols-2 overflow-hidden rounded-2xl border border-white/10 bg-white/[0.035] md:grid-cols-4"
            >
              {workflowSteps.map((step, index) => (
                <li
                  className="relative border-white/10 p-4 not-last:border-r max-md:even:border-r-0 max-md:nth-[n+3]:border-t sm:p-5"
                  key={step.label}
                >
                  <span className="mb-3 flex size-7 items-center justify-center rounded-full border border-slate-700 bg-slate-900 text-xs font-bold text-slate-300">
                    {index + 1}
                  </span>
                  <span className="text-sm font-semibold text-slate-200">
                    {step.label}
                  </span>
                  <span className="mt-1 block text-xs text-slate-400">
                    {step.detail}
                  </span>
                </li>
              ))}
            </ol>
          </section>
        </main>

        <footer className="flex flex-col gap-3 border-t border-white/10 py-6 text-xs leading-5 text-slate-400 sm:flex-row sm:items-center sm:justify-between">
          <span>PostLens · Built for focused content review</span>
          <span className="flex items-center gap-2">
            <ShieldCheck aria-hidden="true" className="size-4" />
            Files stay in your browser and are never uploaded or stored by
            PostLens
          </span>
        </footer>
      </div>
    </div>
  );
}
