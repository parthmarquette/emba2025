"use client";
import { useEffect, useState } from "react";
import rubric from "../../data/rubric.json";
import { evaluateScore, passThreshold, Rubric } from "../../lib/rubric";
import { Document, Page, Text, View, StyleSheet, PDFDownloadLink } from "@react-pdf/renderer";

const styles = StyleSheet.create({
  page: { padding: 24, fontSize: 12 },
  h1: { fontSize: 18, marginBottom: 8 },
  h2: { fontSize: 14, marginTop: 12, marginBottom: 6 },
  row: { flexDirection: "row", justifyContent: "space-between" },
  box: { borderBottom: 1, borderColor: "#e5e7eb", paddingVertical: 6 }
});

function ReportDoc({ orgName, inputs, rub }: { orgName: string, inputs: Record<string, number>, rub: Rubric }) {
  const total = evaluateScore(rub, inputs);
  const pass = passThreshold(rub, total, inputs);

  return (
    <Document>
      <Page size="A4" style={styles.page}>
        <Text style={styles.h1}>Corporate Criteria Evaluation — Report</Text>
        <Text>Organization: {orgName}</Text>
        <Text>Date: {new Date().toLocaleDateString()}</Text>
        <Text style={styles.h2}>Summary</Text>
        <Text>Total Score: {total} / {rub.totalPoints}</Text>
        <Text>Status: {pass.passed ? "Meets threshold" : pass.message}</Text>

        <Text style={styles.h2}>Criteria Details</Text>
        {rub.criteria.map(c => {
          const val = inputs[c.key] ?? 0;
          return (
            <View key={c.key} style={styles.box}>
              <View style={styles.row}>
                <Text>{c.label}</Text>
                <Text>{val} / {c.weight}</Text>
              </View>
              <Text>{c.description}</Text>
            </View>
          );
        })}

        <Text style={styles.h2}>Notes</Text>
        <Text>Use this report with your Evidence Package and KPI Dictionary. Map results to ISO 26000 and GRI as needed.</Text>
      </Page>
    </Document>
  );
}

export default function ReportPage() {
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

  const doc = <ReportDoc orgName={orgName} inputs={inputs} rub={rub} />;

  return (
    <main>
      <h1 style={{ fontSize: 28, marginBottom: 8 }}>PDF Report</h1>
      <p>This uses your saved evaluation from the home page.</p>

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

      <div style={{ marginTop: 16 }}>
        <PDFDownloadLink
          document={doc}
          fileName={`${orgName.replace(/\s+/g, '_')}_evaluation.pdf`}
        >
          {({ loading }) => (
            <button
              style={{ padding: "10px 16px", fontSize: 16, cursor: "pointer" }}
              disabled={loading}
            >
              {loading ? "Preparing PDF..." : "Download PDF"}
            </button>
          )}
        </PDFDownloadLink>
      </div>
    </main>
  );
}
