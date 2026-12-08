export interface ContractClause {
  id: string;
  type: "deliverable" | "exclusion" | "policy";
  text: string;
}

export interface RetrievedClause extends ContractClause {
  score: number;
}

const STOP_WORDS = new Set([
  "a",
  "an",
  "and",
  "are",
  "as",
  "at",
  "be",
  "by",
  "can",
  "for",
  "from",
  "has",
  "have",
  "in",
  "is",
  "it",
  "of",
  "on",
  "or",
  "our",
  "per",
  "that",
  "the",
  "this",
  "to",
  "up",
  "we",
  "with",
]);

function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/)
    .filter((token) => token.length > 1 && !STOP_WORDS.has(token));
}

/**
 * Splits project SOW deliverables, exclusions, and commercial terms into
 * discrete contract clauses for retrieval.
 */
export function chunkProjectSOW(params: {
  baselineDeliverables: string[];
  hourlyRate: number;
  includedRevisions: number;
}): ContractClause[] {
  const clauses: ContractClause[] = [];

  params.baselineDeliverables.forEach((raw, idx) => {
    const trimmed = raw.trim();
    if (!trimmed) return;

    const isExclusion = /^excludes?:/i.test(trimmed);
    if (isExclusion) {
      // Split comma-separated exclusions into granular clauses for sharper retrieval
      const body = trimmed.replace(/^excludes?:\s*/i, "");
      const parts = body
        .split(/,|;|\band\b/i)
        .map((p) => p.trim())
        .filter(Boolean);
      if (parts.length > 1) {
        parts.forEach((part, subIdx) => {
          clauses.push({
            id: `excl-${idx}-${subIdx}`,
            type: "exclusion",
            text: `Explicit Exclusion: ${part}`,
          });
        });
        return;
      }
      clauses.push({
        id: `excl-${idx}`,
        type: "exclusion",
        text: `Explicit Exclusion: ${body}`,
      });
      return;
    }

    clauses.push({
      id: `deliv-${idx}`,
      type: "deliverable",
      text: trimmed,
    });
  });

  clauses.push({
    id: "policy-revisions",
    type: "policy",
    text: `Revision Policy: Up to ${params.includedRevisions} revision rounds are included in the baseline scope. Additional revisions or net-new features require a billable change order.`,
  });

  clauses.push({
    id: "policy-rate",
    type: "policy",
    text: `Commercial Rate: Out-of-scope or additional work is billed at $${params.hourlyRate}/hr.`,
  });

  return clauses;
}

/**
 * Computes TF-IDF cosine similarity between the incoming client request
 * and the chunked SOW clauses, returning the top-K most relevant clauses.
 */
export function retrieveRelevantClauses(
  query: string,
  clauses: ContractClause[],
  topK = 5
): RetrievedClause[] {
  if (clauses.length === 0) return [];

  const queryTokens = tokenize(query);
  const clauseTokens = clauses.map((c) => tokenize(c.text));
  const totalDocs = clauses.length + 1;

  // Document frequency across all clauses + query
  const df = new Map<string, number>();
  for (const tokens of [...clauseTokens, queryTokens]) {
    for (const unique of new Set(tokens)) {
      df.set(unique, (df.get(unique) ?? 0) + 1);
    }
  }

  const toTfIdfVector = (tokens: string[]): Map<string, number> => {
    const tf = new Map<string, number>();
    for (const t of tokens) {
      tf.set(t, (tf.get(t) ?? 0) + 1);
    }
    const vec = new Map<string, number>();
    for (const [term, count] of tf.entries()) {
      const idf = Math.log((totalDocs + 1) / ((df.get(term) ?? 0) + 1)) + 1;
      vec.set(term, (count / Math.max(1, tokens.length)) * idf);
    }
    return vec;
  };

  const cosineSimilarity = (
    a: Map<string, number>,
    b: Map<string, number>
  ): number => {
    let dot = 0;
    let magA = 0;
    let magB = 0;
    for (const val of a.values()) magA += val * val;
    for (const val of b.values()) magB += val * val;
    for (const [term, valA] of a.entries()) {
      const valB = b.get(term);
      if (valB) dot += valA * valB;
    }
    if (magA === 0 || magB === 0) return 0;
    return dot / (Math.sqrt(magA) * Math.sqrt(magB));
  };

  const queryVec = toTfIdfVector(queryTokens);

  const scored: RetrievedClause[] = clauses.map((clause, idx) => {
    const docVec = toTfIdfVector(clauseTokens[idx]);
    const sim = cosineSimilarity(queryVec, docVec);
    // Keep commercial policy clauses accessible when scores tie
    const policyBoost = clause.type === "policy" ? 0.05 : 0;
    return {
      ...clause,
      score: Math.round((sim + policyBoost) * 1000) / 1000,
    };
  });

  scored.sort((a, b) => b.score - a.score);
  return scored.slice(0, Math.min(topK, scored.length));
}
