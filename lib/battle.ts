export const categories = [
  "Tech Wars",
  "Pop Culture",
  "Sports Debate",
  "Food Fight",
  "Company Beef",
  "Custom Chaos"
] as const;

export const intensities = ["Friendly", "Savage", "Nuclear", "Chaos Mode"] as const;

export const personas = [
  {
    id: "toxic-gamer",
    name: "Toxic Gamer",
    color: "from-lime-300 to-cyan-300",
    vibe: "ranked lobby menace, clipped one-liners, gaming slang, teabag-level confidence"
  },
  {
    id: "anime-villain",
    name: "Anime Villain",
    color: "from-rose-400 to-fuchsia-400",
    vibe: "dramatic monologues, ominous metaphors, final-episode energy"
  },
  {
    id: "shakespeare",
    name: "Shakespeare",
    color: "from-amber-300 to-rose-300",
    vibe: "Elizabethan wit, theatrical insults, poetic rhythm"
  },
  {
    id: "corporate-hr",
    name: "Corporate HR",
    color: "from-sky-300 to-violet-300",
    vibe: "passive-aggressive policy language, calendar invites, compliance humor"
  },
  {
    id: "indian-uncle",
    name: "Indian Uncle",
    color: "from-orange-300 to-emerald-300",
    vibe: "family function commentary, practical sarcasm, auntie network intelligence"
  },
  {
    id: "hacker",
    name: "Hacker",
    color: "from-emerald-300 to-teal-300",
    vibe: "terminal jargon, exploit metaphors, dry security humor"
  },
  {
    id: "pirate",
    name: "Pirate",
    color: "from-yellow-300 to-red-400",
    vibe: "sea-dog insults, treasure metaphors, loud tavern confidence"
  },
  {
    id: "motivational-speaker",
    name: "Motivational Speaker",
    color: "from-cyan-300 to-yellow-200",
    vibe: "TED Talk intensity, fake inspiration, alpha self-help parody"
  },
  {
    id: "startup-founder",
    name: "Startup Founder",
    color: "from-fuchsia-300 to-cyan-300",
    vibe: "pitch deck arrogance, venture jargon, valuation delusion"
  },
  {
    id: "reddit-moderator",
    name: "Reddit Moderator",
    color: "from-orange-300 to-slate-200",
    vibe: "thread policing, flair obsession, pedantic internet authority"
  }
] as const;

export type Category = (typeof categories)[number];
export type Intensity = (typeof intensities)[number];
export type Persona = (typeof personas)[number];

export type BattleSetup = {
  topic: string;
  category: Category;
  leftPersonaId: string;
  rightPersonaId: string;
  intensity: Intensity;
  rounds: number;
};

export type RoastLine = {
  id: string;
  speaker: "left" | "right";
  persona: string;
  text: string;
  damage: number;
  crowd: number;
  timestamp: number;
};

export type BattleMetrics = {
  booMeter: number;
  cancellationProbability: number;
  emotionalDamage: number;
  commentWarProbability: number;
  redditToxicity: number;
  memeScore: number;
  chaosRating: number;
};

export type BattleRecord = {
  id: string;
  createdAt: string;
  setup: BattleSetup;
  lines: RoastLine[];
  leftScore: number;
  rightScore: number;
  reactions: Record<string, number>;
  winner: string;
  funniestLine: string;
  audienceFavorite: string;
  metrics: BattleMetrics;
  favorite?: boolean;
};

export function getPersona(id: string) {
  return personas.find((persona) => persona.id === id) ?? personas[0];
}

export function defaultSetup(): BattleSetup {
  return {
    topic: "React vs Angular",
    category: "Tech Wars",
    leftPersonaId: "toxic-gamer",
    rightPersonaId: "corporate-hr",
    intensity: "Savage",
    rounds: 6
  };
}

export function scoreLines(lines: RoastLine[]) {
  return lines.reduce(
    (score, line) => {
      if (line.speaker === "left") {
        score.left += line.damage + line.crowd;
      } else {
        score.right += line.damage + line.crowd;
      }
      return score;
    },
    { left: 0, right: 0 }
  );
}

export function computeMetrics(lines: RoastLine[], intensity: Intensity): BattleMetrics {
  const totalDamage = lines.reduce((sum, line) => sum + line.damage, 0);
  const totalCrowd = lines.reduce((sum, line) => sum + line.crowd, 0);
  const intensityBonus = intensities.indexOf(intensity) * 9;
  const average = lines.length ? Math.round((totalDamage + totalCrowd) / lines.length) : 0;

  return {
    booMeter: Math.min(99, 22 + average + intensityBonus),
    cancellationProbability: Math.min(94, 10 + intensityBonus + Math.round(totalDamage / 8)),
    emotionalDamage: Math.min(999, totalDamage * 4 + intensityBonus * 3),
    commentWarProbability: Math.min(100, 35 + Math.round(totalCrowd / 3) + intensityBonus),
    redditToxicity: Math.min(100, 20 + Math.round(totalDamage / 4) + intensityBonus),
    memeScore: Math.min(100, 42 + Math.round(totalCrowd / 2) + intensityBonus),
    chaosRating: Math.min(100, 25 + average + intensityBonus * 2)
  };
}

export function buildBattleRecord(setup: BattleSetup, lines: RoastLine[]): BattleRecord {
  const score = scoreLines(lines);
  const left = getPersona(setup.leftPersonaId);
  const right = getPersona(setup.rightPersonaId);
  const winner = score.left === score.right ? "The Crowd" : score.left > score.right ? left.name : right.name;
  const funniestLine =
    [...lines].sort((a, b) => b.crowd + b.damage - (a.crowd + a.damage))[0]?.text ??
    "The arena glitched before anyone landed a punch.";
  const audienceFavorite = score.left >= score.right ? left.name : right.name;

  return {
    id: crypto.randomUUID(),
    createdAt: new Date().toISOString(),
    setup,
    lines,
    leftScore: score.left,
    rightScore: score.right,
    reactions: {},
    winner,
    funniestLine,
    audienceFavorite,
    metrics: computeMetrics(lines, setup.intensity)
  };
}

export const reactionSet = ["🔥", "💀", "😭", "🤡", "🧂", "👑"] as const;
