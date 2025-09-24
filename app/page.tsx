"use client";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import rubric from "../data/rubric.json";
import { evaluateScore, passThreshold, Rubric } from "../lib/rubric";

export default function Page() {
  const [inputs, setInputs] = useState<Record<string, number>>({});
  const [orgName, setOrgName] = useState("Arts Intersection Milwaukee");
  const rub = rubric as Rubric;

  useEffect(() => {
    const saved = localStorage.getItem("aim-eval");
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        setInputs(parsed.inputs || {});
        setOrgName(parsed.orgName || "Arts Intersection Milwaukee");
      } catch {}
    }
  }, []);

  const criteriaList = rub.criteria;
  const total = useMemo(() => evaluateScore(rub, inputs), [rub, inputs]);
  const pass = passThreshold(rub, total, inputs);

  function setValue(key: string, value: number) {
    setInputs(prev => {
      const next = { ...prev, [key]: value };
      localStorage.setItem("aim-eval", JSON.stringify({ orgName, inputs: next }));
      return next;
    });
  }

  function exportJson() {
    const blob = new Blob([JSON.stringify({ orgName, inputs, total, pass, rubric: rub }, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${orgName.replace(/\s+/g, '_')}_evaluation.json`;
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <main>
      <h1 style={{ fontSize: 32, marginBottom: 8 }}>Corporate Criteria Evaluator</h1>
      <p style={{ marginTop: 0 }}>Open access tool. No login needed. Your work saves in your browser.</p>

      <label style={{ display: "block", margin: "16px 0 8px" }}>
        Organization name
      </label>
      <input
        value={orgName}
        onChange={(e) => {
          setOrgName(e.target.value);
          const saved = localStorage.getItem("aim-eval");
          const prev = saved ? JSON.parse(saved) : {};
          localStorage.setItem("aim-eval", JSON.stringify({ ...prev, orgName: e.target.value }));
        }}
        style={{ width: "100%", padding: 10, fontSize: 16 }}
        placeholder="Organization name"
        aria-label="Organization name"
      />

      <section style={{ marginTop: 24 }}>
        {criteriaList.map((c) => {
          const val = inputs[c.key] ?? 0;
          return (
            <div key={c.key} style={{ padding: 16, border: "1px solid #e5e7eb", borderRadius: 12, marginBottom: 12 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
                <h2 style={{ margin: 0, fontSize: 18 }}>{c.label}</h2>
                <div aria-live="polite" style={{ fontVariantNumeric: "tabular-nums" }}>{val} / {c.weight}</div>
              </div>
              <p style={{ marginTop: 8 }}>{c.description}</p>
              <input
                type="range"
                min={0}
                max={c.weight}
                step={1}
                value={val}
                onChange={(e) => setValue(c.key, parseInt(e.target.value, 10))}
                aria-label={`Score for ${c.label}`}
                style={{ width: "100%" }}
              />
            </div>
          );
        })}
      </section>

      <section style={{ marginTop: 16, paddingTop: 12, borderTop: "1px solid #e5e7eb" }}>
        <h2 style={{ margin: 0 }}>Total: {total} / {rub.totalPoints}</h2>
        <p style={{ color: pass.passed ? "#065f46" : "#991b1b" }}>{pass.message}</p>
        <button onClick={exportJson} style={{ padding: "10px 16px", fontSize: 16, cursor: "pointer", marginRight: 8 }}>
          Download evaluation JSON
        </button>
        <Link href="/report" style={{ padding: "10px 16px", border: "1px solid #111", borderRadius: 8, textDecoration: "none" }}>
          Go to PDF report
        </Link>
      </section>
    </main>
  );
}
