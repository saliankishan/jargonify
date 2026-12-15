export type Domain = "software" | "corporate" | "academic" | "legal" | "scifi";
export type Verbosity = 1 | 2 | 3;
export type Conversion = { id: string; input: string; output: string; domain: Domain; verbosity: Verbosity; createdAt: number };
export const DOMAINS: { id: Domain; label: string; description: string }[] = [
  { id: "software", label: "Systems & Software", description: "APIs, latency, throughput" },
  { id: "corporate", label: "Corporate & Enterprise", description: "Synergy, bandwidth, deliverables" },
  { id: "academic", label: "Academic & Scientific", description: "Empirical, analytical language" },
  { id: "legal", label: "Legal & Bureaucratic", description: "Formal, procedural phrasing" },
  { id: "scifi", label: "Sci-Fi & Quantum", description: "Subspace, quantum technobabble" }
];
