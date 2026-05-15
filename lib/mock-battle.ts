import { getPersona, type BattleSetup, type RoastLine } from "@/lib/battle";
import { shortId } from "@/lib/utils";

const punchlines = [
  "has the energy of a loading screen that forgot its purpose.",
  "walked into the arena and the Wi-Fi asked to be left out of it.",
  "is what happens when confidence gets funded before quality assurance.",
  "keeps saying it is built different, mostly because nobody approved the blueprint.",
  "arrived with main-character energy and side-quest performance.",
  "has a fanbase ready to explain why every bug is actually lore.",
  "is basically a group chat argument wearing a premium subscription.",
  "looked at relevance and said, maybe next sprint."
];

export function mockRoastLine(setup: BattleSetup, turn: number): RoastLine {
  const speaker = turn % 2 === 0 ? "left" : "right";
  const persona = getPersona(speaker === "left" ? setup.leftPersonaId : setup.rightPersonaId);
  const target = setup.topic.includes(" vs ") ? setup.topic.split(/\s+vs\s+/i)[speaker === "left" ? 1 : 0] : setup.topic;
  const line = punchlines[(turn + setup.topic.length + persona.name.length) % punchlines.length];
  const chaos = setup.intensity === "Chaos Mode" ? " Crowd cam is shaking, mods are sweating." : "";

  return {
    id: shortId(),
    speaker,
    persona: persona.name,
    text: `${target.trim() || setup.topic} ${line}${chaos}`,
    damage: 55 + ((turn * 11 + setup.topic.length) % 36),
    crowd: 40 + ((turn * 17 + persona.name.length) % 44),
    timestamp: Date.now()
  };
}
