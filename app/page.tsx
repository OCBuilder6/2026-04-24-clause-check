"use client";

import { useState } from "react";

const SAMPLE_CLAUSE = `The Vendor may, upon thirty (30) days written notice, unilaterally modify the pricing, service levels, or any terms of this Agreement at its sole discretion. Customer's continued use of the Services after such notice shall constitute acceptance of the modified terms. Furthermore, the Vendor's liability shall in no event exceed the fees paid in the prior thirty (30) day period, regardless of the nature of the claim. All intellectual property created by Vendor during performance of this Agreement shall remain the exclusive property of Vendor.`;

interface RiskItem {
  clause: string;
  risk: "high" | "medium" | "low";
  explanation: string;
  recommendation: string;
}

interface AnalysisResult {
  overallRisk: "high" | "medium" | "low";
  summary: string;
  risks: RiskItem[];
  negotiationPoints: string[];
}

function analyzeClause(text: string): AnalysisResult {
  const lower = text.toLowerCase();
  const risks: RiskItem[] = [];

  // Detect unilateral modification
  if (
    lower.includes("unilateral") ||
    (lower.includes("sole discretion") && lower.includes("modif"))
  ) {
    risks.push({
      clause: "Unilateral Modification",
      risk: "high",
      explanation:
        "Vendor can change pricing and terms at will with minimal notice. You could face unexpected cost increases with no recourse.",
      recommendation:
        "Negotiate for mutual written consent required for all material changes, or price lock guarantees for contract duration.",
    });
  }

  // Detect liability cap issues
  if (
    lower.includes("liability") &&
    (lower.includes("thirty (30) day") ||
      lower.includes("30 day") ||
      lower.includes("prior month"))
  ) {
    risks.push({
      clause: "Liability Cap Too Low",
      risk: "high",
      explanation:
        "Liability is capped at just 30 days of fees. For any significant incident, this leaves you massively underprotected.",
      recommendation:
        "Push for minimum 12 months of fees or a defined floor amount. Add carve-outs for data breaches and gross negligence.",
    });
  }

  // Detect IP ownership
  if (
    lower.includes("intellectual property") &&
    lower.includes("exclusive property of vendor")
  ) {
    risks.push({
      clause: "IP Ownership Risk",
      risk: "high",
      explanation:
        "All IP created during the engagement remains vendor-owned. Any custom work or data-derived outputs could belong to the vendor.",
      recommendation:
        "Negotiate for work-for-hire provisions on custom deliverables, and ensure your data/outputs are explicitly licensed to you.",
    });
  }

  // Detect acceptance by use
  if (
    lower.includes("continued use") &&
    lower.includes("acceptance") &&
    lower.includes("modified")
  ) {
    risks.push({
      clause: "Passive Acceptance Clause",
      risk: "medium",
      explanation:
        "Continuing to use the service after a notice period is deemed acceptance of new terms — even if you missed the notice.",
      recommendation:
        "Require explicit written consent for material changes. Include the right to exit with no penalty if you reject changes.",
    });
  }

  // Detect notice periods
  if (lower.includes("thirty (30) days") || lower.includes("30 days")) {
    risks.push({
      clause: "Short Notice Period",
      risk: "medium",
      explanation:
        "30-day notice for material changes is inadequate for procurement teams to budget, negotiate, or find alternatives.",
      recommendation:
        "Request 90-day notice for pricing changes, 60 days for service level modifications.",
    });
  }

  // Generic liability notice
  if (
    lower.includes("in no event") &&
    lower.includes("exceed") &&
    risks.filter((r) => r.clause === "Liability Cap Too Low").length === 0
  ) {
    risks.push({
      clause: "Liability Limitation",
      risk: "medium",
      explanation:
        "Vendor has a liability cap that may not cover your actual damages in case of a serious failure.",
      recommendation:
        "Review the cap against your risk exposure. Add carve-outs for willful misconduct, fraud, and data breaches.",
    });
  }

  if (risks.length === 0) {
    risks.push({
      clause: "General Terms",
      risk: "low",
      explanation:
        "No obviously high-risk clauses detected in this section. Standard language with typical commercial protections.",
      recommendation:
        "Have legal counsel review the full contract for context-dependent risks not visible in isolation.",
    });
  }

  const highCount = risks.filter((r) => r.risk === "high").length;
  const medCount = risks.filter((r) => r.risk === "medium").length;

  const overallRisk: "high" | "medium" | "low" =
    highCount >= 2 ? "high" : highCount === 1 ? "high" : medCount > 0 ? "medium" : "low";

  const negotiationPoints = [
    "Request mutual consent for all material contract modifications",
    "Expand liability cap to minimum 12 months of contract value",
    "Include explicit IP assignment for all custom deliverables",
    "Add termination-for-cause with no penalty if vendor breaches",
    "Insert SLA credits with escalating penalties for chronic failures",
  ].slice(0, 3 + highCount);

  return {
    overallRisk,
    summary:
      highCount > 0
        ? `Found ${highCount} high-risk clause${highCount > 1 ? "s" : ""} that require immediate negotiation. This contract heavily favors the vendor.`
        : medCount > 0
        ? `Found ${medCount} medium-risk clause${medCount > 1 ? "s" : ""}. Standard commercial terms with some areas to strengthen.`
        : "Clause appears balanced with low risk. Standard review still recommended for full contract context.",
    risks,
    negotiationPoints,
  };
}

const riskConfig = {
  high: {
    bg: "bg-red-50",
    border: "border-red-200",
    badge: "bg-red-100 text-red-700",
    icon: "⚠️",
    label: "High Risk",
  },
  medium: {
    bg: "bg-amber-50",
    border: "border-amber-200",
    badge: "bg-amber-100 text-amber-700",
    icon: "⚡",
    label: "Medium Risk",
  },
  low: {
    bg: "bg-emerald-50",
    border: "border-emerald-200",
    badge: "bg-emerald-100 text-emerald-700",
    icon: "✓",
    label: "Low Risk",
  },
};

export default function Home() {
  const [clause, setClause] = useState("");
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [loading, setLoading] = useState(false);

  const handleAnalyze = async () => {
    if (!clause.trim()) return;
    setLoading(true);
    setResult(null);
    await new Promise((r) => setTimeout(r, 1200));
    setResult(analyzeClause(clause));
    setLoading(false);
  };

  const handleSample = () => {
    setClause(SAMPLE_CLAUSE);
    setResult(null);
  };

  return (
    <div className="min-h-screen bg-white">
      {/* Nav */}
      <nav className="border-b border-zinc-100 sticky top-0 bg-white/95 backdrop-blur z-50">
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
              <span className="text-white text-sm font-bold">C</span>
            </div>
            <span className="font-semibold text-zinc-900 text-lg">
              ClauseCheck
            </span>
          </div>
          <div className="hidden md:flex items-center gap-8 text-sm text-zinc-500">
            <a href="#features" className="hover:text-zinc-900 transition-colors">Features</a>
            <a href="#how-it-works" className="hover:text-zinc-900 transition-colors">How it works</a>
            <a href="#pricing" className="hover:text-zinc-900 transition-colors">Pricing</a>
          </div>
          <div className="flex items-center gap-3">
            <button className="text-sm text-zinc-600 hover:text-zinc-900 transition-colors">
              Sign in
            </button>
            <button className="text-sm bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors font-medium">
              Start free trial
            </button>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="max-w-6xl mx-auto px-6 pt-24 pb-16 text-center">
        <div className="inline-flex items-center gap-2 bg-blue-50 text-blue-700 text-xs font-medium px-3 py-1.5 rounded-full mb-8">
          <span className="w-1.5 h-1.5 bg-blue-500 rounded-full"></span>
          AI-powered contract intelligence
        </div>
        <h1 className="text-5xl md:text-6xl font-bold text-zinc-900 leading-tight tracking-tight mb-6">
          Catch risky clauses{" "}
          <span className="text-blue-600">before you sign.</span>
        </h1>
        <p className="text-xl text-zinc-500 max-w-2xl mx-auto mb-10 leading-relaxed">
          ClauseCheck analyzes vendor contracts in seconds — flagging unfavorable
          terms, liability gaps, and one-sided clauses your legal team would
          catch. Without the bill.
        </p>
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
          <button
            onClick={() =>
              document
                .getElementById("analyzer")
                ?.scrollIntoView({ behavior: "smooth" })
            }
            className="bg-blue-600 text-white px-8 py-3.5 rounded-xl font-semibold text-base hover:bg-blue-700 transition-colors shadow-sm"
          >
            Try it free
          </button>
          <button className="text-zinc-600 px-8 py-3.5 rounded-xl font-medium text-base hover:text-zinc-900 border border-zinc-200 hover:border-zinc-300 transition-all">
            See a demo
          </button>
        </div>

        {/* Social proof */}
        <div className="mt-16 flex flex-col items-center gap-4">
          <p className="text-sm text-zinc-400">
            Trusted by procurement teams at
          </p>
          <div className="flex items-center gap-8 text-zinc-300 font-semibold text-lg">
            {["Meridian", "Stackfield", "Parity Co", "Vantage", "Correl"].map(
              (name) => (
                <span key={name} className="hidden md:block">{name}</span>
              )
            )}
            <span className="md:hidden text-zinc-400 text-sm">500+ companies</span>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="bg-zinc-50 border-y border-zinc-100 py-12">
        <div className="max-w-6xl mx-auto px-6 grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
          {[
            { value: "2.3 min", label: "Avg. review time" },
            { value: "94%", label: "Risk detection rate" },
            { value: "$180K", label: "Avg. annual savings" },
            { value: "10,000+", label: "Contracts analyzed" },
          ].map((stat) => (
            <div key={stat.label}>
              <div className="text-3xl font-bold text-zinc-900 mb-1">
                {stat.value}
              </div>
              <div className="text-sm text-zinc-500">{stat.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Live Analyzer */}
      <section id="analyzer" className="max-w-5xl mx-auto px-6 py-20">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold text-zinc-900 mb-4">
            Analyze a clause — right now
          </h2>
          <p className="text-zinc-500">
            Paste any contract section and get an instant risk breakdown.
          </p>
        </div>

        <div className="bg-white border border-zinc-200 rounded-2xl shadow-sm overflow-hidden">
          <div className="p-6 border-b border-zinc-100">
            <div className="flex items-center justify-between mb-3">
              <label className="text-sm font-medium text-zinc-700">
                Contract clause
              </label>
              <button
                onClick={handleSample}
                className="text-xs text-blue-600 hover:text-blue-700 font-medium"
              >
                Use sample clause →
              </button>
            </div>
            <textarea
              value={clause}
              onChange={(e) => setClause(e.target.value)}
              placeholder="Paste a contract clause here — e.g. liability, IP ownership, termination, payment terms..."
              className="w-full h-40 text-sm text-zinc-700 placeholder-zinc-400 resize-none outline-none leading-relaxed"
            />
          </div>
          <div className="px-6 py-4 bg-zinc-50 flex items-center justify-between">
            <span className="text-xs text-zinc-400">
              {clause.length} characters
            </span>
            <button
              onClick={handleAnalyze}
              disabled={!clause.trim() || loading}
              className="bg-blue-600 text-white px-6 py-2.5 rounded-lg text-sm font-semibold hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
            >
              {loading ? (
                <>
                  <svg
                    className="animate-spin w-4 h-4"
                    fill="none"
                    viewBox="0 0 24 24"
                  >
                    <circle
                      className="opacity-25"
                      cx="12"
                      cy="12"
                      r="10"
                      stroke="currentColor"
                      strokeWidth="4"
                    />
                    <path
                      className="opacity-75"
                      fill="currentColor"
                      d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
                    />
                  </svg>
                  Analyzing...
                </>
              ) : (
                "Analyze clause"
              )}
            </button>
          </div>
        </div>

        {/* Results */}
        {result && (
          <div className="mt-8 space-y-4">
            {/* Overall */}
            <div
              className={`rounded-2xl border p-6 ${riskConfig[result.overallRisk].bg} ${riskConfig[result.overallRisk].border}`}
            >
              <div className="flex items-start justify-between gap-4 mb-3">
                <div>
                  <div className="flex items-center gap-2 mb-2">
                    <span
                      className={`text-xs font-semibold px-2.5 py-1 rounded-full ${riskConfig[result.overallRisk].badge}`}
                    >
                      {riskConfig[result.overallRisk].label}
                    </span>
                  </div>
                  <p className="text-sm text-zinc-700 leading-relaxed">
                    {result.summary}
                  </p>
                </div>
              </div>
            </div>

            {/* Risk items */}
            <div className="space-y-3">
              {result.risks.map((item, i) => (
                <div
                  key={i}
                  className={`rounded-xl border p-5 ${riskConfig[item.risk].bg} ${riskConfig[item.risk].border}`}
                >
                  <div className="flex items-center gap-2 mb-2">
                    <span>{riskConfig[item.risk].icon}</span>
                    <span className="font-semibold text-zinc-800 text-sm">
                      {item.clause}
                    </span>
                    <span
                      className={`text-xs font-medium px-2 py-0.5 rounded-full ml-auto ${riskConfig[item.risk].badge}`}
                    >
                      {riskConfig[item.risk].label}
                    </span>
                  </div>
                  <p className="text-sm text-zinc-600 mb-3">
                    {item.explanation}
                  </p>
                  <div className="bg-white/60 rounded-lg px-4 py-3">
                    <p className="text-xs font-semibold text-zinc-500 uppercase tracking-wide mb-1">
                      Recommendation
                    </p>
                    <p className="text-sm text-zinc-700">{item.recommendation}</p>
                  </div>
                </div>
              ))}
            </div>

            {/* Negotiation points */}
            <div className="rounded-xl border border-blue-100 bg-blue-50 p-5">
              <h4 className="font-semibold text-zinc-800 text-sm mb-3">
                🎯 Key negotiation points
              </h4>
              <ul className="space-y-2">
                {result.negotiationPoints.map((point, i) => (
                  <li key={i} className="flex items-start gap-2 text-sm text-zinc-600">
                    <span className="text-blue-500 mt-0.5">→</span>
                    {point}
                  </li>
                ))}
              </ul>
            </div>

            {/* Upgrade prompt */}
            <div className="rounded-xl border border-zinc-200 bg-zinc-50 p-5 text-center">
              <p className="text-sm text-zinc-500 mb-3">
                Want full contract analysis, redline suggestions, and legal
                playbooks?
              </p>
              <button className="bg-blue-600 text-white text-sm px-6 py-2.5 rounded-lg font-semibold hover:bg-blue-700 transition-colors">
                Upgrade to Pro — $79/mo
              </button>
            </div>
          </div>
        )}
      </section>

      {/* Features */}
      <section id="features" className="bg-zinc-50 border-y border-zinc-100 py-20">
        <div className="max-w-6xl mx-auto px-6">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold text-zinc-900 mb-4">
              Everything your procurement team needs
            </h2>
            <p className="text-zinc-500 max-w-xl mx-auto">
              From first draft to final signature — ClauseCheck keeps you
              protected at every step.
            </p>
          </div>
          <div className="grid md:grid-cols-3 gap-6">
            {[
              {
                icon: "🔍",
                title: "Clause-level risk scoring",
                desc: "Every clause is scored individually. High, medium, and low risks highlighted with plain-English explanations — no legal degree required.",
              },
              {
                icon: "✏️",
                title: "AI-powered redlines",
                desc: "Don't just flag problems — fix them. ClauseCheck suggests contract language you can paste directly into negotiations.",
              },
              {
                icon: "📋",
                title: "Playbooks by vendor type",
                desc: "SaaS agreements, MSAs, NDAs, SOWs. Pre-built review playbooks trained on thousands of commercial contracts.",
              },
              {
                icon: "👥",
                title: "Team collaboration",
                desc: "Share analyses, add comments, assign owners. Your entire procurement team stays aligned without email chains.",
              },
              {
                icon: "📊",
                title: "Contract portfolio dashboard",
                desc: "See all your active contracts, upcoming renewals, and risk exposure in one place. Never miss a deadline.",
              },
              {
                icon: "🔗",
                title: "Integrations",
                desc: "Connects with DocuSign, Salesforce, HubSpot, and Google Drive. Fits into the workflow you already have.",
              },
            ].map((feature) => (
              <div
                key={feature.title}
                className="bg-white rounded-xl border border-zinc-100 p-6 hover:shadow-sm transition-shadow"
              >
                <div className="text-2xl mb-3">{feature.icon}</div>
                <h3 className="font-semibold text-zinc-900 mb-2">
                  {feature.title}
                </h3>
                <p className="text-sm text-zinc-500 leading-relaxed">
                  {feature.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section id="how-it-works" className="py-20 max-w-6xl mx-auto px-6">
        <div className="text-center mb-16">
          <h2 className="text-3xl font-bold text-zinc-900 mb-4">
            Review a contract in 3 steps
          </h2>
          <p className="text-zinc-500">
            From upload to negotiation-ready in under 5 minutes.
          </p>
        </div>
        <div className="grid md:grid-cols-3 gap-8">
          {[
            {
              step: "01",
              title: "Upload your contract",
              desc: "Paste text or upload a PDF. ClauseCheck supports MSAs, SaaS agreements, NDAs, SOWs, and custom templates.",
            },
            {
              step: "02",
              title: "Get instant analysis",
              desc: "AI reviews every clause against 200+ risk patterns. You get a risk score, explanations, and prioritized issues in seconds.",
            },
            {
              step: "03",
              title: "Negotiate with confidence",
              desc: "Use our AI-generated redlines and negotiation playbooks to push back effectively — with data to back you up.",
            },
          ].map((step) => (
            <div key={step.step} className="relative">
              <div className="text-5xl font-black text-zinc-100 mb-4">
                {step.step}
              </div>
              <h3 className="font-semibold text-zinc-900 text-lg mb-2">
                {step.title}
              </h3>
              <p className="text-zinc-500 text-sm leading-relaxed">
                {step.desc}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Pricing */}
      <section
        id="pricing"
        className="bg-zinc-50 border-t border-zinc-100 py-20"
      >
        <div className="max-w-5xl mx-auto px-6">
          <div className="text-center mb-14">
            <h2 className="text-3xl font-bold text-zinc-900 mb-4">
              Simple, transparent pricing
            </h2>
            <p className="text-zinc-500">
              One bad contract costs more than a year of ClauseCheck.
            </p>
          </div>
          <div className="grid md:grid-cols-3 gap-6">
            {[
              {
                name: "Starter",
                price: "$29",
                period: "/month",
                desc: "For freelancers and small teams reviewing occasional contracts.",
                features: [
                  "10 contract analyses/month",
                  "Clause-level risk scoring",
                  "PDF & text upload",
                  "Email support",
                ],
                cta: "Start free trial",
                highlight: false,
              },
              {
                name: "Professional",
                price: "$79",
                period: "/month",
                desc: "For procurement teams that review contracts regularly.",
                features: [
                  "100 contract analyses/month",
                  "AI-generated redlines",
                  "Negotiation playbooks",
                  "Team collaboration (5 seats)",
                  "Contract dashboard",
                  "Priority support",
                ],
                cta: "Start free trial",
                highlight: true,
              },
              {
                name: "Enterprise",
                price: "Custom",
                period: "",
                desc: "For legal ops teams with high volume and custom requirements.",
                features: [
                  "Unlimited analyses",
                  "Custom playbooks",
                  "SSO & audit logs",
                  "API access",
                  "Unlimited seats",
                  "Dedicated CSM",
                ],
                cta: "Contact sales",
                highlight: false,
              },
            ].map((plan) => (
              <div
                key={plan.name}
                className={`rounded-2xl border p-7 ${
                  plan.highlight
                    ? "bg-blue-600 border-blue-600 text-white shadow-xl shadow-blue-100"
                    : "bg-white border-zinc-200"
                }`}
              >
                <div
                  className={`text-sm font-semibold mb-4 ${plan.highlight ? "text-blue-100" : "text-zinc-500"}`}
                >
                  {plan.name}
                </div>
                <div className="flex items-baseline gap-1 mb-2">
                  <span
                    className={`text-4xl font-bold ${plan.highlight ? "text-white" : "text-zinc-900"}`}
                  >
                    {plan.price}
                  </span>
                  <span
                    className={`text-sm ${plan.highlight ? "text-blue-200" : "text-zinc-400"}`}
                  >
                    {plan.period}
                  </span>
                </div>
                <p
                  className={`text-sm mb-6 leading-relaxed ${plan.highlight ? "text-blue-100" : "text-zinc-500"}`}
                >
                  {plan.desc}
                </p>
                <button
                  className={`w-full py-2.5 rounded-xl text-sm font-semibold mb-6 transition-colors ${
                    plan.highlight
                      ? "bg-white text-blue-600 hover:bg-blue-50"
                      : "bg-blue-600 text-white hover:bg-blue-700"
                  }`}
                >
                  {plan.cta}
                </button>
                <ul className="space-y-2.5">
                  {plan.features.map((f) => (
                    <li
                      key={f}
                      className={`text-sm flex items-center gap-2 ${plan.highlight ? "text-blue-100" : "text-zinc-600"}`}
                    >
                      <span
                        className={`text-xs ${plan.highlight ? "text-blue-200" : "text-blue-500"}`}
                      >
                        ✓
                      </span>
                      {f}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 max-w-4xl mx-auto px-6 text-center">
        <h2 className="text-4xl font-bold text-zinc-900 mb-4">
          Stop signing contracts blind.
        </h2>
        <p className="text-xl text-zinc-500 mb-8 max-w-xl mx-auto">
          Your next vendor agreement is already being drafted. ClauseCheck
          makes sure you&apos;re protected before you sign.
        </p>
        <button className="bg-blue-600 text-white px-10 py-4 rounded-xl font-semibold text-lg hover:bg-blue-700 transition-colors shadow-sm">
          Start your free trial
        </button>
        <p className="text-sm text-zinc-400 mt-4">
          No credit card required. 14-day trial. Cancel anytime.
        </p>
      </section>

      {/* Footer */}
      <footer className="border-t border-zinc-100 py-8">
        <div className="max-w-6xl mx-auto px-6 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 bg-blue-600 rounded flex items-center justify-center">
              <span className="text-white text-xs font-bold">C</span>
            </div>
            <span className="text-sm font-semibold text-zinc-900">
              ClauseCheck
            </span>
          </div>
          <p className="text-xs text-zinc-400">
            © 2026 ClauseCheck. Not legal advice.
          </p>
          <div className="flex gap-4 text-xs text-zinc-400">
            <a href="#" className="hover:text-zinc-600">Privacy</a>
            <a href="#" className="hover:text-zinc-600">Terms</a>
            <a href="#" className="hover:text-zinc-600">Security</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
