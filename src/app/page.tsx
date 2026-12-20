import Link from "next/link";

import WorkloadForm from "./WorkloadForm";

export default function Home() {
  return (
    <main className="min-h-screen bg-[#080d19] text-white">

      {/* Navigation */}
      <nav className="flex items-center justify-between border-b border-white/10 px-6 py-5 md:px-16">
        <Link href="/" className="text-2xl font-bold tracking-tight">
  <span className="text-teal-400">Spend</span>Lens
</Link>

        <div className="hidden gap-8 text-sm text-gray-400 md:flex">
          <a href="#features" className="hover:text-white">Features</a>
          <a href="#optimizer" className="hover:text-white">Optimizer</a>
          <a href="#about" className="hover:text-white">About</a>
        </div>

        <a
          href="#optimizer"
          className="rounded-lg bg-teal-400 px-5 py-2.5 text-sm font-semibold text-slate-950 hover:bg-teal-300"
        >
          Get started →
        </a>
      </nav>

      {/* Hero Section */}
      <section className="mx-auto max-w-6xl px-6 py-24 text-center">
        <div className="mx-auto mb-6 inline-block rounded-full border border-teal-400/30 bg-teal-400/10 px-4 py-2 text-sm text-teal-300">
          ✦ Smarter AI spending starts here
        </div>

        <h1 className="text-4xl font-bold leading-tight tracking-tight md:text-6xl">
          Stop overpaying for
          <span className="block text-teal-400">
            Artificial Intelligence.
          </span>
        </h1>

        <p className="mx-auto mt-6 max-w-2xl text-lg leading-8 text-gray-400">
          Analyze your LLM usage, discover cheaper AI models,
          and find opportunities to reduce your API costs.
        </p>

        <div className="mt-9 flex flex-wrap justify-center gap-4">
          <a
            href="#optimizer"
            className="rounded-xl bg-teal-400 px-7 py-3.5 font-semibold text-slate-950 hover:bg-teal-300"
          >
            Optimize my costs →
          </a>

          <a
            href="#features"
            className="rounded-xl border border-white/20 px-7 py-3.5 font-semibold hover:bg-white/5"
          >
            Explore features
          </a>
        </div>

        {/* Statistics */}
        <div className="mx-auto mt-16 grid max-w-3xl grid-cols-3 gap-4">
          {[
            ["6+", "AI providers"],
            ["100%", "Free analysis"],
            ["24/7", "Cost insights"],
          ].map(([number, label]) => (
            <div
              key={label}
              className="rounded-xl border border-white/10 bg-white/[0.03] p-5"
            >
              <div className="text-2xl font-bold text-teal-400">
                {number}
              </div>
              <div className="mt-2 text-xs text-gray-400 md:text-sm">
                {label}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Workload Optimizer */}
      <section id="optimizer" className="bg-[#0d1525] px-6 py-20">
        <div className="mx-auto max-w-3xl">

          <div className="mb-10 text-center">
            <p className="text-sm font-semibold uppercase tracking-widest text-teal-400">
              Cost optimizer
            </p>

            <h2 className="mt-3 text-3xl font-bold">
              Analyze your AI workload
            </h2>

            <p className="mt-3 text-gray-400">
              Add one or more workloads and discover opportunities
              to optimize your AI spending.
            </p>
          </div>

          {/* New Multiple Workload Form */}
          <WorkloadForm />

        </div>
      </section>

      {/* Features */}
      <section id="features" className="mx-auto max-w-6xl px-6 py-20">

        <div className="text-center">
          <p className="text-sm font-semibold uppercase tracking-widest text-teal-400">
            Features
          </p>

          <h2 className="mt-3 text-3xl font-bold">
            Everything you need to save
          </h2>
        </div>

        <div className="mt-12 grid gap-6 md:grid-cols-3">

          {[
            [
              "⚡",
              "Smart Model Routing",
              "Find affordable AI models for different workloads.",
            ],
            [
              "📊",
              "Cost Analytics",
              "Understand your monthly AI API spending.",
            ],
            [
              "🤖",
              "AI Workload Analysis",
              "Describe your workload in plain English.",
            ],
            [
              "💰",
              "Savings Calculator",
              "Explore opportunities to reduce API expenses.",
            ],
            [
              "🔍",
              "Model Comparison",
              "Compare model prices and quality trade-offs.",
            ],
            [
              "🔗",
              "Shareable Reports",
              "Save and share your optimization results.",
            ],
          ].map(([icon, title, description]) => (
            <div
              key={title}
              className="rounded-xl border border-white/10 bg-white/[0.03] p-6 transition hover:border-teal-400/40"
            >
              <div className="text-3xl">{icon}</div>

              <h3 className="mt-5 text-lg font-bold">
                {title}
              </h3>

              <p className="mt-3 text-sm leading-6 text-gray-400">
                {description}
              </p>
            </div>
          ))}

        </div>
      </section>

      {/* Footer */}
      <footer
        id="about"
        className="border-t border-white/10 px-6 py-8 text-center text-sm text-gray-500"
      >
        <span className="font-bold text-white">
          <span className="text-teal-400">Spend</span>Lens
        </span>

        <p className="mt-2">
          Make every AI token count.
        </p>

        <p className="mt-4">
          © 2026 SpendLens. Built for smarter AI spending.
        </p>
      </footer>

    </main>
  );
}
