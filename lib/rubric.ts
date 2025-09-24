export type Criteria = {
  key: string;
  label: string;
  description: string;
  weight: number;
  minRequired?: number;
};

export type Rubric = {
  version: string;
  totalPoints: number;
  criteria: Criteria[];
  overallPass: number;
  minGateKeys?: string[];
};

export type CriteriaInput = Record<string, number>;

export function evaluateScore(rubric: Rubric, inputs: CriteriaInput): number {
  return rubric.criteria.reduce((sum, c) => sum + Math.min(c.weight, Math.max(0, inputs[c.key] ?? 0)), 0);
}

export function passThreshold(rubric: Rubric, total: number, inputs: CriteriaInput) {
  if (total < rubric.overallPass) {
    return { passed: false, message: `Below overall threshold of ${rubric.overallPass}` };
  }
  const gates = rubric.minGateKeys || [];
  for (const key of gates) {
    const crit = rubric.criteria.find(c => c.key === key);
    if (!crit) continue;
    const val = inputs[key] ?? 0;
    if (crit.minRequired !== undefined && val < crit.minRequired) {
      return { passed: false, message: `Minimum not met for ${crit.label} (${val}/${crit.minRequired})` };
    }
  }
  return { passed: true, message: "Meets threshold" };
}
