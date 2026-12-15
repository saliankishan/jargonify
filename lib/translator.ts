import type { Domain, Verbosity } from "./types";

const vocab: Record<Domain, { intro: string[]; verbs: Record<string, string>; nouns: Record<string, string>; outro: string[] }> = {
  software: {
    intro: ["Initiate the corresponding operational workflow:" , "From a systems-orchestration perspective,"],
    verbs: { eat: "execute the ingestion and consumption protocol for", eating: "executing the ingestion and consumption protocol for", watch: "perform sustained audiovisual stream consumption of", watching: "performing sustained audiovisual stream consumption of", need: "register a resource dependency on", want: "declare an explicit requirement for", make: "instantiate and configure", go: "transition the runtime state toward", sleep: "enter a low-activity execution state", use: "invoke the functionality of", read: "parse and process the contents of", write: "persist information to", buy: "initiate a transactional acquisition of", play: "execute an interactive media session involving" },
    nouns: { coffee: "a caffeinated beverage resource", sandwich: "a layered food payload", dog: "a domestic canine subsystem", homework: "the assigned academic work artifact", anime: "Japanese animated media content", phone: "a mobile communications endpoint", email: "an electronic messaging payload" },
    outro: ["while maintaining acceptable latency and resource utilization.", "with the objective of achieving the intended system state."]
  },
  corporate: {
    intro: ["In alignment with our broader strategic objectives," , "To maximize cross-functional value realization,"],
    verbs: { eat: "operationalize the consumption of", eating: "operationalizing the consumption of", watch: "engage in a high-value content-consumption initiative involving", watching: "engaging in a high-value content-consumption initiative involving", need: "identify a strategic requirement for", want: "align stakeholder expectations around", make: "drive the end-to-end delivery of", go: "pivot toward", sleep: "prioritize a restorative capacity-realignment window", use: "leverage", read: "consume and synthesize", write: "develop and socialize", buy: "execute a procurement workstream for", play: "activate an engagement initiative around" },
    nouns: { coffee: "a productivity-enabling caffeinated solution", sandwich: "a portable nutritional deliverable", dog: "a household-based stakeholder", homework: "the outstanding academic deliverable", anime: "a differentiated animated-content vertical", phone: "a mobile productivity platform", email: "a stakeholder communication artifact" },
    outro: ["to unlock scalable outcomes and sustainable synergies.", "while optimizing available bandwidth across the value chain."]
  },
  academic: {
    intro: ["An analytical characterization of the stated activity indicates that", "Within the framework of an empirical examination,"],
    verbs: { eat: "undertake the physiological process of ingesting", eating: "undertaking the physiological process of ingesting", watch: "engage in sustained visual observation of", watching: "engaging in sustained visual observation of", need: "exhibit a measurable requirement for", want: "demonstrate an expressed preference for", make: "conduct the synthesis and production of", go: "commence a directional transition toward", sleep: "initiate a biologically regulated period of dormancy", use: "apply the functional properties of", read: "conduct a semantic analysis of", write: "generate a textual representation of", buy: "complete an economic exchange to acquire", play: "participate in an interactive activity involving" },
    nouns: { coffee: "a stimulant-containing liquid preparation", sandwich: "a composite food structure", dog: "a domesticated canine organism", homework: "an assigned educational exercise", anime: "a serialized form of Japanese animation", phone: "a portable electronic communication device", email: "a digitally transmitted textual communication" },
    outro: ["as an observable instance of the underlying behavioral phenomenon.", "with the resulting state subject to contextual and environmental variables."]
  },
  legal: {
    intro: ["Be it hereby formally acknowledged and recorded that", "For the purposes of procedural interpretation and administrative completeness,"],
    verbs: { eat: "undertake the act of consuming", eating: "undertaking the act of consuming", watch: "engage in the formal observation of", watching: "engaging in the formal observation of", need: "have and hereby declare a requirement for", want: "express a formal intention to obtain", make: "undertake the preparation and execution of", go: "proceed in the direction of", sleep: "enter a duly recognized period of rest", use: "make authorized use of", read: "review and give consideration to", write: "prepare and enter into written form", buy: "effectuate the purchase of", play: "engage in the activity of" },
    nouns: { coffee: "a beverage containing caffeine", sandwich: "a prepared composite food item", dog: "the aforementioned domestic animal", homework: "the academic assignment in question", anime: "the relevant animated audiovisual material", phone: "the applicable mobile electronic device", email: "the electronic correspondence referenced herein" },
    outro: ["subject to all applicable terms, conditions, and stipulations.", "pursuant to the circumstances and provisions herein described."]
  },
  scifi: {
    intro: ["Following initialization of the interdimensional cognition matrix," , "Upon stabilization of the relevant quantum field parameters,"],
    verbs: { eat: "initiate a bio-energetic assimilation sequence involving", eating: "initiating a bio-energetic assimilation sequence involving", watch: "establish a sustained photonic observation link with", watching: "establishing a sustained photonic observation link with", need: "register a critical ontological dependency on", want: "manifest a preference-state toward", make: "synthesize through a multi-phase matter-assembly process", go: "execute a spatiotemporal relocation toward", sleep: "enter a regenerative low-frequency consciousness state", use: "channel the operational capabilities of", read: "decode the informational waveform of", write: "encode a linguistic data stream into", buy: "complete a matter-for-credit exchange for", play: "activate an immersive simulation sequence involving" },
    nouns: { coffee: "a quantum-stabilized stimulant elixir", sandwich: "a multi-layered nutritional matter construct", dog: "a quadrupedal companion-class lifeform", homework: "the assigned cognitive challenge matrix", anime: "a procedurally animated narrative dimension", phone: "a handheld quantum communication node", email: "an inter-networked message capsule" },
    outro: ["without destabilizing the surrounding spacetime continuum.", "while preserving temporal coherence across all active dimensions."]
  }
};

function transformWords(input: string, domain: Domain) {
  const dictionary = vocab[domain];
  let result = input;
  const entries = Object.entries(dictionary.nouns).sort((a, b) => b[0].length - a[0].length);
  for (const [word, replacement] of entries) result = result.replace(new RegExp(`\\b${word}\\b`, "gi"), replacement);
  const verbEntries = Object.entries(dictionary.verbs).sort((a, b) => b[0].length - a[0].length);
  for (const [word, replacement] of verbEntries) result = result.replace(new RegExp(`\\b${word}\\b`, "gi"), replacement);
  return result;
}

export function demoTranslate(input: string, domain: Domain, verbosity: Verbosity): string {
  const clean = input.trim().replace(/\s+/g, " ");
  if (!clean) return "";
  const dictionary = vocab[domain];
  const transformed = transformWords(clean, domain).replace(/\bi\b/g, "the initiating entity");
  const sentence = transformed.charAt(0).toUpperCase() + transformed.slice(1).replace(/[.!?]*$/, "");
  if (verbosity === 1) return `${sentence}, in a manner consistent with the intended operational objective.`;
  if (verbosity === 2) return `${dictionary.intro[0]} ${sentence.toLowerCase()}, ${dictionary.outro[0]}`;
  return `${dictionary.intro[1]} it is hereby determined that ${sentence.toLowerCase()}, thereby establishing a multi-layered sequence of interdependent actions ${dictionary.outro[1]} This interpretation remains subject to contextual parameterization, procedural variance, and the inevitable emergence of secondary operational considerations.`;
}
