"use client";

import { useEffect, useMemo, useRef, useState, useTransition, type ComponentType, type ReactNode } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Activity,
  BadgeCheck,
  Bomb,
  Bot,
  Clapperboard,
  Copy,
  Crown,
  Download,
  Flame,
  Gauge,
  Heart,
  History,
  Megaphone,
  Play,
  Radio,
  RefreshCw,
  Share2,
  ShieldAlert,
  Skull,
  Sparkles,
  Star,
  Swords,
  Trophy,
  Volume2,
  Zap
} from "lucide-react";
import {
  buildBattleRecord,
  categories,
  defaultSetup,
  getPersona,
  intensities,
  personas,
  reactionSet,
  scoreLines,
  type BattleRecord,
  type BattleSetup,
  type RoastLine
} from "@/lib/battle";
import { cn } from "@/lib/utils";
import { useBattleHistory } from "@/hooks/use-battle-history";
import { useSoundHooks } from "@/hooks/use-sound-hooks";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import { Select } from "@/components/ui/select";

type Phase = "landing" | "setup" | "battle" | "result";
type StreamEvent =
  | { type: "start"; setup: BattleSetup }
  | { type: "typing"; speaker: "left" | "right" }
  | { type: "line"; line: RoastLine }
  | { type: "done" }
  | { type: "error"; error: string };

const examples = [
  "React vs Angular",
  "Cats vs Dogs",
  "Marvel vs DC",
  "Messi vs Ronaldo",
  "Java vs Python",
  "Hostel Food vs Mom's Food"
];

function FloatingParticles() {
  const particles = Array.from({ length: 34 }, (_, index) => ({
    id: index,
    left: `${(index * 29) % 100}%`,
    top: `${(index * 47) % 100}%`,
    delay: (index % 9) * 0.45,
    duration: 4 + (index % 6)
  }));

  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden">
      <div className="arena-grid absolute inset-0 opacity-70" />
      {particles.map((particle) => (
        <motion.span
          key={particle.id}
          className="particle"
          style={{ left: particle.left, top: particle.top }}
          animate={{ y: [-12, 22, -12], opacity: [0.25, 0.95, 0.25], scale: [0.8, 1.4, 0.8] }}
          transition={{ duration: particle.duration, repeat: Infinity, delay: particle.delay }}
        />
      ))}
    </div>
  );
}

function Landing({ onStart }: { onStart: () => void }) {
  return (
    <section className="relative min-h-screen overflow-hidden px-4 py-6">
      <FloatingParticles />
      <div className="relative z-10 mx-auto flex min-h-[calc(100vh-48px)] max-w-7xl flex-col">
        <nav className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="grid h-11 w-11 place-items-center rounded-md border border-cyan-300/40 bg-cyan-300/10 shadow-glow">
              <Swords className="h-5 w-5 text-cyan-200" />
            </div>
            <div>
              <p className="font-display text-xl font-bold">Roast Arena</p>
              <p className="text-xs uppercase tracking-[0.24em] text-white/45">AI esports comedy</p>
            </div>
          </div>
          <Button variant="secondary" onClick={onStart}>
            <Play className="h-4 w-4" />
            Start Battle
          </Button>
        </nav>

        <div className="grid flex-1 items-center gap-10 py-10 lg:grid-cols-[1fr_0.82fr]">
          <motion.div
            initial={{ opacity: 0, y: 22 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7 }}
            className="max-w-3xl"
          >
            <Badge className="mb-5 border-lime-300/40 bg-lime-300/10 text-lime-100">
              <Radio className="mr-2 h-3.5 w-3.5" />
              Live agent roast battles
            </Badge>
            <h1 className="font-display text-5xl font-black leading-[0.95] tracking-normal text-white sm:text-7xl lg:text-8xl">
              A futuristic arena for <span className="neon-text animate-gradient-shift">AI arguments</span>.
            </h1>
            <p className="mt-6 max-w-2xl text-lg leading-8 text-white/68">
              Enter any matchup, pick two chaotic personalities, and watch a turn-based roast battle unfold with live
              votes, crowd reactions, damage meters, and shareable meme cards.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Button size="default" onClick={onStart} className="h-[52px] px-7 text-base">
                <Zap className="h-5 w-5" />
                Start Battle
              </Button>
              <Button variant="neon" onClick={onStart} className="h-[52px] px-7 text-base">
                <Sparkles className="h-5 w-5" />
                Random chaos
              </Button>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.94, rotate: -1 }}
            animate={{ opacity: 1, scale: 1, rotate: 0 }}
            transition={{ duration: 0.8, delay: 0.1 }}
            className="relative"
          >
            <div className="absolute -left-6 top-10 hidden h-28 w-40 animate-float rounded-lg border border-rose-300/25 bg-rose-300/10 p-4 shadow-hot backdrop-blur md:block">
              <p className="text-xs text-white/55">Boo Meter</p>
              <p className="mt-2 font-display text-3xl font-black text-rose-200">82%</p>
            </div>
            <div className="absolute -right-4 bottom-10 hidden h-28 w-44 animate-float rounded-lg border border-lime-300/25 bg-lime-300/10 p-4 shadow-glow backdrop-blur md:block">
              <p className="text-xs text-white/55">Meme Score</p>
              <p className="mt-2 font-display text-3xl font-black text-lime-100">S+</p>
            </div>
            <div className="scanline relative overflow-hidden rounded-lg border border-white/10 bg-slate-950/70 p-4 shadow-2xl shadow-cyan-950/50 backdrop-blur-xl">
              <div className="rounded-md border border-cyan-300/20 bg-black/35 p-4">
                <div className="mb-4 flex items-center justify-between">
                  <Badge className="border-cyan-300/40 bg-cyan-300/10 text-cyan-100">Arena feed</Badge>
                  <div className="flex gap-1">
                    {[0, 1, 2, 3].map((bar) => (
                      <span
                        key={bar}
                        className="block w-1.5 rounded-full bg-cyan-200 animate-equalizer"
                        style={{ height: 18 + bar * 8, animationDelay: `${bar * 0.12}s` }}
                      />
                    ))}
                  </div>
                </div>
                <div className="grid gap-4">
                  <ArenaBubble side="left" persona="Toxic Gamer" text="Angular brought a whole framework to a knife fight and still asked where the module went." />
                  <ArenaBubble side="right" persona="Corporate HR" text="React's performance review says 'high potential,' which is HR code for 'please stop shipping state management drama.'" />
                  <div className="grid grid-cols-2 gap-3">
                    <Metric label="Damage" value={88} icon={Flame} />
                    <Metric label="Comment War" value={91} icon={ShieldAlert} />
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}

function Metric({
  label,
  value,
  icon: Icon
}: {
  label: string;
  value: number;
  icon: ComponentType<{ className?: string }>;
}) {
  return (
    <div className="rounded-md border border-white/10 bg-white/[0.06] p-3">
      <div className="mb-2 flex items-center gap-2 text-xs text-white/55">
        <Icon className="h-3.5 w-3.5" />
        {label}
      </div>
      <Progress value={value} />
    </div>
  );
}

function SetupPanel({
  setup,
  setSetup,
  onStart,
  isPending,
  error
}: {
  setup: BattleSetup;
  setSetup: (setup: BattleSetup) => void;
  onStart: () => void;
  isPending: boolean;
  error: string | null;
}) {
  const leftPersona = getPersona(setup.leftPersonaId);
  const rightPersona = getPersona(setup.rightPersonaId);

  return (
    <section className="mx-auto grid w-full max-w-7xl gap-5 px-4 py-6 lg:grid-cols-[1fr_0.9fr]">
      <Card className="overflow-hidden">
        <CardHeader className="border-b border-white/10 bg-white/[0.04]">
          <Badge className="w-fit border-cyan-300/40 bg-cyan-300/10 text-cyan-100">
            <Clapperboard className="mr-2 h-3.5 w-3.5" />
            Battle setup
          </Badge>
          <CardTitle className="font-display text-3xl">Choose the matchup and let the agents cook.</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-5 p-5">
          <div>
            <label className="mb-2 block text-sm font-semibold text-white/80">Topic or versus matchup</label>
            <Input
              value={setup.topic}
              onChange={(event) => setSetup({ ...setup, topic: event.target.value })}
              placeholder="React vs Angular"
              maxLength={120}
            />
            <div className="mt-3 flex flex-wrap gap-2">
              {examples.map((example) => (
                <button
                  key={example}
                  className="rounded-full border border-white/10 bg-white/[0.06] px-3 py-1 text-xs text-white/65 transition hover:border-cyan-300/50 hover:text-white"
                  onClick={() => setSetup({ ...setup, topic: example })}
                  type="button"
                >
                  {example}
                </button>
              ))}
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <Field label="Category">
              <Select
                value={setup.category}
                onChange={(event) => setSetup({ ...setup, category: event.target.value as BattleSetup["category"] })}
                options={categories.map((category) => ({ label: category, value: category }))}
              />
            </Field>
            <Field label="Intensity">
              <Select
                value={setup.intensity}
                onChange={(event) =>
                  setSetup({ ...setup, intensity: event.target.value as BattleSetup["intensity"] })
                }
                options={intensities.map((intensity) => ({ label: intensity, value: intensity }))}
              />
            </Field>
            <Field label="Left personality">
              <Select
                value={setup.leftPersonaId}
                onChange={(event) => setSetup({ ...setup, leftPersonaId: event.target.value })}
                options={personas.map((persona) => ({ label: persona.name, value: persona.id }))}
              />
            </Field>
            <Field label="Right personality">
              <Select
                value={setup.rightPersonaId}
                onChange={(event) => setSetup({ ...setup, rightPersonaId: event.target.value })}
                options={personas.map((persona) => ({ label: persona.name, value: persona.id }))}
              />
            </Field>
          </div>

          <div>
            <div className="mb-2 flex items-center justify-between text-sm">
              <span className="font-semibold text-white/80">Rounds</span>
              <span className="rounded-full bg-white/10 px-2 py-1 text-xs text-white/60">{setup.rounds}</span>
            </div>
            <input
              aria-label="Rounds"
              type="range"
              min={4}
              max={8}
              value={setup.rounds}
              onChange={(event) => setSetup({ ...setup, rounds: Number(event.target.value) })}
              className="h-2 w-full accent-cyan-300"
            />
          </div>

          {error ? (
            <div className="rounded-md border border-rose-300/30 bg-rose-500/10 p-3 text-sm text-rose-100">
              {error}
            </div>
          ) : null}

          <Button onClick={onStart} disabled={isPending} className="h-12 text-base">
            {isPending ? <RefreshCw className="h-5 w-5 animate-spin" /> : <Swords className="h-5 w-5" />}
            Launch live battle
          </Button>
        </CardContent>
      </Card>

      <div className="grid gap-5">
        <PersonaCard persona={leftPersona} side="left" />
        <PersonaCard persona={rightPersona} side="right" />
        <Card>
          <CardContent className="grid gap-3 p-5">
            <div className="flex items-center gap-2 text-sm font-semibold text-white/80">
              <Volume2 className="h-4 w-4 text-lime-200" />
              Sound hooks
            </div>
            <p className="text-sm leading-6 text-white/55">
              The arena dispatches custom browser events for hit, crowd, boo, and win cues so sound packs can be added
              without changing battle logic.
            </p>
          </CardContent>
        </Card>
      </div>
    </section>
  );
}

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="grid gap-2">
      <span className="text-sm font-semibold text-white/80">{label}</span>
      {children}
    </label>
  );
}

function PersonaCard({ persona, side }: { persona: ReturnType<typeof getPersona>; side: "left" | "right" }) {
  return (
    <Card className="overflow-hidden">
      <CardContent className="p-5">
        <div className="flex items-start justify-between gap-4">
          <div>
            <Badge className={cn("mb-3 bg-gradient-to-r text-slate-950", persona.color)}>
              {side === "left" ? "Contestant A" : "Contestant B"}
            </Badge>
            <h3 className="font-display text-2xl font-bold">{persona.name}</h3>
            <p className="mt-2 text-sm leading-6 text-white/58">{persona.vibe}</p>
          </div>
          <Bot className="h-8 w-8 text-white/35" />
        </div>
      </CardContent>
    </Card>
  );
}

function ArenaBubble({ side, persona, text }: { side: "left" | "right"; persona: string; text: string }) {
  const left = side === "left";

  return (
    <motion.div
      initial={{ opacity: 0, x: left ? -24 : 24, scale: 0.98 }}
      animate={{ opacity: 1, x: 0, scale: 1 }}
      className={cn("flex", left ? "justify-start" : "justify-end")}
    >
      <div
        className={cn(
          "max-w-[88%] rounded-lg border p-4 shadow-2xl",
          left
            ? "border-cyan-300/25 bg-cyan-300/10 shadow-cyan-950/30"
            : "border-rose-300/25 bg-rose-300/10 shadow-rose-950/30"
        )}
      >
        <div className="mb-2 flex items-center gap-2 text-xs font-bold uppercase tracking-[0.18em] text-white/45">
          <span className={cn("h-2 w-2 rounded-full", left ? "bg-cyan-300" : "bg-rose-300")} />
          {persona}
        </div>
        <p className="text-sm leading-6 text-white/88 sm:text-base">{text}</p>
      </div>
    </motion.div>
  );
}

function TypingIndicator({ speaker, setup }: { speaker: "left" | "right" | null; setup: BattleSetup }) {
  if (!speaker) {
    return null;
  }

  const persona = getPersona(speaker === "left" ? setup.leftPersonaId : setup.rightPersonaId);
  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex items-center gap-2 text-sm text-white/55">
      <span className="relative flex h-2.5 w-2.5">
        <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-cyan-300 opacity-75" />
        <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-cyan-200" />
      </span>
      {persona.name} is typing
      <span className="inline-flex gap-1">
        <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-white/45" />
        <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-white/45 [animation-delay:120ms]" />
        <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-white/45 [animation-delay:240ms]" />
      </span>
    </motion.div>
  );
}

function BattleStage({
  setup,
  lines,
  typing,
  reactions,
  onReact,
  onVote,
  onChaos,
  error
}: {
  setup: BattleSetup;
  lines: RoastLine[];
  typing: "left" | "right" | null;
  reactions: Record<string, number>;
  onReact: (reaction: string) => void;
  onVote: (side: "left" | "right") => void;
  onChaos: () => void;
  error: string | null;
}) {
  const score = scoreLines(lines);
  const total = Math.max(1, score.left + score.right);
  const leftPersona = getPersona(setup.leftPersonaId);
  const rightPersona = getPersona(setup.rightPersonaId);

  return (
    <section className="mx-auto grid w-full max-w-7xl gap-5 px-4 py-6 xl:grid-cols-[280px_1fr_280px]">
      <ScorePanel persona={leftPersona.name} score={score.left} value={(score.left / total) * 100} side="left" />

      <Card className="min-h-[650px] overflow-hidden">
        <div className="border-b border-white/10 bg-white/[0.04] p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <Badge className="mb-2 border-rose-300/40 bg-rose-300/10 text-rose-100">
                <Radio className="mr-2 h-3.5 w-3.5" />
                Live battle
              </Badge>
              <h2 className="font-display text-2xl font-black sm:text-4xl">{setup.topic}</h2>
            </div>
            <Button variant="neon" onClick={onChaos}>
              <Bomb className="h-4 w-4" />
              Chaos
            </Button>
          </div>
        </div>

        <CardContent className="grid gap-4 p-4 sm:p-5">
          <div className="grid grid-cols-3 gap-2">
            <MiniStat icon={Flame} label="Damage" value={lines.reduce((sum, line) => sum + line.damage, 0)} />
            <MiniStat icon={Megaphone} label="Crowd" value={lines.reduce((sum, line) => sum + line.crowd, 0)} />
            <MiniStat icon={Skull} label="Rounds" value={`${lines.length}/${setup.rounds}`} />
          </div>

          <div className="hide-scrollbar grid max-h-[430px] min-h-[430px] content-start gap-4 overflow-y-auto rounded-lg border border-white/10 bg-black/25 p-3">
            <AnimatePresence initial={false}>
              {lines.map((line) => (
                <div key={line.id} className="grid gap-2">
                  <ArenaBubble side={line.speaker} persona={line.persona} text={line.text} />
                  <div className={cn("flex gap-2 text-xs text-white/42", line.speaker === "right" && "justify-end")}>
                    <span>Damage {line.damage}</span>
                    <span>Crowd {line.crowd}</span>
                  </div>
                </div>
              ))}
            </AnimatePresence>
            <TypingIndicator speaker={typing} setup={setup} />
          </div>

          {error ? (
            <div className="rounded-md border border-rose-300/30 bg-rose-500/10 p-3 text-sm text-rose-100">
              {error}
            </div>
          ) : null}

          <div className="grid gap-3 lg:grid-cols-[1fr_auto]">
            <div className="flex flex-wrap gap-2">
              {reactionSet.map((reaction) => (
                <button
                  key={reaction}
                  type="button"
                  onClick={() => onReact(reaction)}
                  className="rounded-md border border-white/10 bg-white/[0.07] px-3 py-2 text-lg transition hover:-translate-y-0.5 hover:border-cyan-300/40 hover:bg-white/12"
                >
                  {reaction} <span className="ml-1 text-xs text-white/45">{reactions[reaction] ?? 0}</span>
                </button>
              ))}
            </div>
            <div className="grid grid-cols-2 gap-2">
              <Button variant="secondary" onClick={() => onVote("left")}>
                Vote A
              </Button>
              <Button variant="secondary" onClick={() => onVote("right")}>
                Vote B
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      <ScorePanel persona={rightPersona.name} score={score.right} value={(score.right / total) * 100} side="right" />
    </section>
  );
}

function ScorePanel({
  persona,
  score,
  value,
  side
}: {
  persona: string;
  score: number;
  value: number;
  side: "left" | "right";
}) {
  return (
    <Card className="h-fit">
      <CardContent className="grid gap-4 p-5">
        <Badge className={cn("w-fit", side === "left" ? "text-cyan-100" : "text-rose-100")}>
          {side === "left" ? "Contestant A" : "Contestant B"}
        </Badge>
        <h3 className="font-display text-2xl font-black">{persona}</h3>
        <div className="font-display text-5xl font-black">{score}</div>
        <Progress value={value} />
        <div className="grid grid-cols-3 gap-1">
          {[0, 1, 2].map((item) => (
            <span
              key={item}
              className={cn(
                "h-16 rounded-sm bg-gradient-to-t opacity-80",
                side === "left" ? "from-cyan-400 to-lime-300" : "from-rose-400 to-fuchsia-300"
              )}
              style={{ transform: `scaleY(${0.55 + item * 0.18})`, transformOrigin: "bottom" }}
            />
          ))}
        </div>
      </CardContent>
    </Card>
  );
}

function MiniStat({
  icon: Icon,
  label,
  value
}: {
  icon: ComponentType<{ className?: string }>;
  label: string;
  value: number | string;
}) {
  return (
    <div className="rounded-md border border-white/10 bg-white/[0.055] p-3">
      <div className="mb-1 flex items-center gap-1.5 text-xs text-white/45">
        <Icon className="h-3.5 w-3.5" />
        {label}
      </div>
      <p className="font-display text-xl font-bold">{value}</p>
    </div>
  );
}

function ResultsPanel({
  record,
  onReplay,
  onRestart,
  onToggleFavorite,
  isFavorite
}: {
  record: BattleRecord;
  onReplay: () => void;
  onRestart: () => void;
  onToggleFavorite: () => void;
  isFavorite: boolean;
}) {
  const shareRef = useRef<HTMLDivElement>(null);
  const [shareUrl, setShareUrl] = useState("");
  const [copied, setCopied] = useState(false);

  async function downloadCard() {
    if (!shareRef.current) {
      return;
    }
    const html2canvas = (await import("html2canvas")).default;
    const canvas = await html2canvas(shareRef.current, { backgroundColor: "#05060f", scale: 2 });
    const url = canvas.toDataURL("image/png");
    const link = document.createElement("a");
    link.href = url;
    link.download = `roast-arena-${record.id}.png`;
    link.click();
  }

  async function copyShareLink() {
    const response = await fetch("/api/share", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: record.id, topic: record.setup.topic })
    });
    const data = (await response.json()) as { url?: string };
    const url = data.url || window.location.href;
    setShareUrl(url);
    await navigator.clipboard?.writeText(url);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1600);
  }

  const left = getPersona(record.setup.leftPersonaId);
  const right = getPersona(record.setup.rightPersonaId);

  return (
    <section className="mx-auto grid w-full max-w-7xl gap-5 px-4 py-6 lg:grid-cols-[1fr_420px]">
      <div className="grid gap-5">
        <Card className="overflow-hidden">
          <CardContent className="relative p-6 sm:p-8">
            <motion.div
              initial={{ scale: 0.85, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ type: "spring", stiffness: 120 }}
              className="absolute right-6 top-6 hidden rounded-full border border-amber-300/30 bg-amber-300/10 p-4 text-amber-100 shadow-hot sm:block"
            >
              <Trophy className="h-10 w-10" />
            </motion.div>
            <Badge className="border-amber-300/40 bg-amber-300/10 text-amber-100">Winner announcement</Badge>
            <h2 className="mt-4 font-display text-5xl font-black leading-none sm:text-7xl">
              {record.winner} wins.
            </h2>
            <p className="mt-5 max-w-2xl text-lg leading-8 text-white/65">
              Funniest roast: <span className="text-white">&quot;{record.funniestLine}&quot;</span>
            </p>
            <div className="mt-6 grid gap-3 sm:grid-cols-3">
              <ResultMetric icon={Flame} label="Damage Meter" value={record.metrics.emotionalDamage} />
              <ResultMetric icon={Sparkles} label="Chaos Rating" value={`${record.metrics.chaosRating}%`} />
              <ResultMetric icon={Crown} label="Meme Score" value={`${record.metrics.memeScore}%`} />
            </div>
          </CardContent>
        </Card>

        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          <FunMetric label="Audience Boo Meter" value={`${record.metrics.booMeter}%`} icon={Megaphone} />
          <FunMetric label="Twitter Cancellation Probability" value={`${record.metrics.cancellationProbability}%`} icon={ShieldAlert} />
          <FunMetric label="Emotional Damage Counter" value={record.metrics.emotionalDamage} icon={Skull} />
          <FunMetric label="Most Violent Roast" value={[...record.lines].sort((a, b) => b.damage - a.damage)[0]?.damage ?? 0} icon={Bomb} />
          <FunMetric label="Would This Start A Comment War?" value={`${record.metrics.commentWarProbability}%`} icon={Activity} />
          <FunMetric label="Reddit Toxicity Rating" value={`${record.metrics.redditToxicity}%`} icon={Gauge} />
        </div>
      </div>

      <div className="grid gap-5">
        <div
          ref={shareRef}
          className="overflow-hidden rounded-lg border border-white/10 bg-slate-950 p-5 text-white shadow-2xl"
        >
          <div className="rounded-md border border-cyan-300/25 bg-[radial-gradient(circle_at_top_left,rgba(34,211,238,0.24),transparent_34%),radial-gradient(circle_at_bottom_right,rgba(244,63,94,0.22),transparent_34%)] p-5">
            <div className="mb-5 flex items-center justify-between">
              <div className="flex items-center gap-2 font-display text-xl font-black">
                <Swords className="h-5 w-5 text-cyan-200" />
                Roast Arena
              </div>
              <Badge className="border-lime-300/40 bg-lime-300/10 text-lime-100">Share card</Badge>
            </div>
            <h3 className="font-display text-3xl font-black">{record.setup.topic}</h3>
            <div className="mt-5 grid grid-cols-2 gap-3">
              <div className="rounded-md border border-cyan-300/20 bg-cyan-300/10 p-3">
                <p className="text-xs text-white/45">{left.name}</p>
                <p className="font-display text-2xl font-black">{record.leftScore}</p>
              </div>
              <div className="rounded-md border border-rose-300/20 bg-rose-300/10 p-3">
                <p className="text-xs text-white/45">{right.name}</p>
                <p className="font-display text-2xl font-black">{record.rightScore}</p>
              </div>
            </div>
            <p className="mt-5 text-sm leading-6 text-white/78">&quot;{record.funniestLine}&quot;</p>
            <div className="mt-5 flex items-center justify-between text-sm text-white/58">
              <span>Winner: {record.winner}</span>
              <span>Meme {record.metrics.memeScore}%</span>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <Button variant="secondary" onClick={downloadCard}>
            <Download className="h-4 w-4" />
            Image
          </Button>
          <Button variant="secondary" onClick={copyShareLink}>
            <Copy className="h-4 w-4" />
            {copied ? "Copied" : "Link"}
          </Button>
          <Button variant="secondary" onClick={onToggleFavorite}>
            <Heart className={cn("h-4 w-4", isFavorite && "fill-rose-300 text-rose-300")} />
            Favorite
          </Button>
          <Button variant="secondary" onClick={onReplay}>
            <Play className="h-4 w-4" />
            Replay
          </Button>
        </div>
        {shareUrl ? <p className="break-all text-xs text-white/45">{shareUrl}</p> : null}
        <Button onClick={onRestart}>
          <RefreshCw className="h-4 w-4" />
          New battle
        </Button>
      </div>
    </section>
  );
}

function ResultMetric({
  icon: Icon,
  label,
  value
}: {
  icon: ComponentType<{ className?: string }>;
  label: string;
  value: number | string;
}) {
  return (
    <div className="rounded-md border border-white/10 bg-white/[0.06] p-4">
      <Icon className="mb-3 h-5 w-5 text-cyan-200" />
      <p className="text-xs text-white/45">{label}</p>
      <p className="mt-1 font-display text-3xl font-black">{value}</p>
    </div>
  );
}

function FunMetric({
  label,
  value,
  icon: Icon
}: {
  label: string;
  value: number | string;
  icon: ComponentType<{ className?: string }>;
}) {
  return (
    <Card>
      <CardContent className="p-4">
        <div className="mb-4 flex items-center justify-between">
          <Icon className="h-5 w-5 text-white/55" />
          <Badge>{value}</Badge>
        </div>
        <p className="text-sm font-semibold leading-5 text-white/78">{label}</p>
      </CardContent>
    </Card>
  );
}

function HistoryPanel({
  history,
  onOpen,
  onFavorite,
  onClear
}: {
  history: BattleRecord[];
  onOpen: (record: BattleRecord) => void;
  onFavorite: (id: string) => void;
  onClear: () => void;
}) {
  return (
    <aside className="mx-auto w-full max-w-7xl px-4 pb-8">
      <Card>
        <CardHeader className="flex-row items-center justify-between gap-3 border-b border-white/10">
          <div>
            <Badge className="mb-2">
              <History className="mr-2 h-3.5 w-3.5" />
              History
            </Badge>
            <CardTitle className="font-display">Recent arena tapes</CardTitle>
          </div>
          {history.length ? (
            <Button variant="ghost" size="sm" onClick={onClear}>
              Clear
            </Button>
          ) : null}
        </CardHeader>
        <CardContent className="grid gap-3 p-4 md:grid-cols-2 xl:grid-cols-4">
          {history.length ? (
            history.map((record) => (
              <button
                type="button"
                key={record.id}
                onClick={() => onOpen(record)}
                className="group rounded-lg border border-white/10 bg-white/[0.045] p-4 text-left transition hover:-translate-y-1 hover:border-cyan-300/40 hover:bg-white/[0.08]"
              >
                <div className="mb-3 flex items-center justify-between gap-2">
                  <Badge>{record.setup.intensity}</Badge>
                  <Star
                    onClick={(event) => {
                      event.stopPropagation();
                      onFavorite(record.id);
                    }}
                    className={cn("h-4 w-4 text-white/35", record.favorite && "fill-amber-300 text-amber-300")}
                  />
                </div>
                <p className="line-clamp-2 font-display text-lg font-bold">{record.setup.topic}</p>
                <p className="mt-2 text-sm text-white/50">Winner: {record.winner}</p>
              </button>
            ))
          ) : (
            <div className="rounded-md border border-dashed border-white/15 p-5 text-sm text-white/45 md:col-span-2 xl:col-span-4">
              No battles stored yet.
            </div>
          )}
        </CardContent>
      </Card>
    </aside>
  );
}

export function RoastArenaApp() {
  const [phase, setPhase] = useState<Phase>("landing");
  const [setup, setSetup] = useState<BattleSetup>(() => defaultSetup());
  const [lines, setLines] = useState<RoastLine[]>([]);
  const [typing, setTyping] = useState<"left" | "right" | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [record, setRecord] = useState<BattleRecord | null>(null);
  const [reactions, setReactions] = useState<Record<string, number>>({});
  const [isPending, startTransition] = useTransition();
  const collectedRef = useRef<RoastLine[]>([]);
  const { history, addBattle, toggleFavorite, clearHistory } = useBattleHistory();
  const sounds = useSoundHooks();

  useEffect(() => {
    const battleId = new URLSearchParams(window.location.search).get("battle");
    if (!battleId) {
      return;
    }
    const match = history.find((item) => item.id === battleId);
    if (match) {
      setRecord(match);
      setLines(match.lines);
      setSetup(match.setup);
      setPhase("result");
    }
  }, [history]);

  const hydratedRecord = useMemo(
    () => (record ? history.find((item) => item.id === record.id) ?? record : null),
    [history, record]
  );

  async function startBattle(nextSetup = setup) {
    const trimmedTopic = nextSetup.topic.trim();
    if (trimmedTopic.length < 2) {
      setError("Enter a topic or matchup before launching the arena.");
      return;
    }

    setError(null);
    setRecord(null);
    setLines([]);
    collectedRef.current = [];
    setReactions({});
    setTyping(null);
    setPhase("battle");

    startTransition(async () => {
      try {
        const response = await fetch("/api/battle", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ ...nextSetup, topic: trimmedTopic })
        });

        if (!response.ok || !response.body) {
          const data = (await response.json().catch(() => null)) as { error?: string } | null;
          throw new Error(data?.error || "The arena refused the battle setup.");
        }

        const reader = response.body.getReader();
        const decoder = new TextDecoder();
        let buffer = "";

        while (true) {
          const { done, value } = await reader.read();
          if (done) {
            break;
          }

          buffer += decoder.decode(value, { stream: true });
          const chunks = buffer.split("\n");
          buffer = chunks.pop() ?? "";

          for (const chunk of chunks) {
            if (!chunk.trim()) {
              continue;
            }
            const event = JSON.parse(chunk) as StreamEvent;
            if (event.type === "typing") {
              setTyping(event.speaker);
            }
            if (event.type === "line") {
              collectedRef.current = [...collectedRef.current, event.line];
              setLines(collectedRef.current);
              setTyping(null);
              sounds.trigger("hit");
            }
            if (event.type === "error") {
              throw new Error(event.error);
            }
          }
        }

        const finalRecord = buildBattleRecord({ ...nextSetup, topic: trimmedTopic }, collectedRef.current);
        setRecord(finalRecord);
        addBattle(finalRecord);
        sounds.trigger("win");
        setPhase("result");
      } catch (caught) {
        setTyping(null);
        setError(caught instanceof Error ? caught.message : "Network error while streaming the battle.");
      }
    });
  }

  function vote(side: "left" | "right") {
    const boostLine = (current: RoastLine[]) => {
      const updated = [...current];
      const index = side === "left" ? updated.findIndex((line) => line.speaker === "left") : updated.findIndex((line) => line.speaker === "right");
      if (index >= 0) {
        updated[index] = { ...updated[index], crowd: updated[index].crowd + 12 };
      }
      return updated;
    };

    collectedRef.current = boostLine(collectedRef.current);
    setLines((current) => boostLine(current));
    sounds.trigger("crowd");
  }

  function react(reaction: string) {
    setReactions((current) => ({ ...current, [reaction]: (current[reaction] ?? 0) + 1 }));
    sounds.trigger(reaction === "🤡" ? "boo" : "crowd");
  }

  function chaosMode() {
    setSetup((current) => ({ ...current, intensity: "Chaos Mode" }));
    setReactions((current) => ({ ...current, "🔥": (current["🔥"] ?? 0) + 7, "💀": (current["💀"] ?? 0) + 5 }));
    sounds.trigger("boo");
  }

  function replay(recordToReplay: BattleRecord) {
    setSetup(recordToReplay.setup);
    setLines(recordToReplay.lines);
    setRecord(recordToReplay);
    setPhase("battle");
  }

  return (
    <main className="relative min-h-screen overflow-hidden text-white">
      <FloatingParticles />
      <div className="relative z-10">
        <AnimatePresence mode="wait">
          {phase === "landing" ? (
            <motion.div key="landing" exit={{ opacity: 0, scale: 0.98 }}>
              <Landing onStart={() => setPhase("setup")} />
            </motion.div>
          ) : null}

          {phase === "setup" ? (
            <motion.div key="setup" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <TopBar onHome={() => setPhase("landing")} />
              <SetupPanel setup={setup} setSetup={setSetup} onStart={() => startBattle()} isPending={isPending} error={error} />
              <HistoryPanel
                history={history}
                onOpen={(item) => {
                  setRecord(item);
                  setSetup(item.setup);
                  setLines(item.lines);
                  setPhase("result");
                }}
                onFavorite={toggleFavorite}
                onClear={clearHistory}
              />
            </motion.div>
          ) : null}

          {phase === "battle" ? (
            <motion.div key="battle" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <TopBar onHome={() => setPhase("setup")} />
              <BattleStage
                setup={setup}
                lines={lines}
                typing={typing}
                reactions={reactions}
                onReact={react}
                onVote={vote}
                onChaos={chaosMode}
                error={error}
              />
              {error ? (
                <div className="mx-auto max-w-sm px-4 pb-8">
                  <Button className="w-full" onClick={() => setPhase("setup")}>
                    Back to setup
                  </Button>
                </div>
              ) : null}
            </motion.div>
          ) : null}

          {phase === "result" && hydratedRecord ? (
            <motion.div key="result" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <TopBar onHome={() => setPhase("setup")} />
              <ResultsPanel
                record={hydratedRecord}
                onReplay={() => replay(hydratedRecord)}
                onRestart={() => setPhase("setup")}
                onToggleFavorite={() => toggleFavorite(hydratedRecord.id)}
                isFavorite={Boolean(hydratedRecord.favorite)}
              />
              <HistoryPanel
                history={history}
                onOpen={(item) => {
                  setRecord(item);
                  setSetup(item.setup);
                  setLines(item.lines);
                  setPhase("result");
                }}
                onFavorite={toggleFavorite}
                onClear={clearHistory}
              />
            </motion.div>
          ) : null}
        </AnimatePresence>
      </div>
    </main>
  );
}

function TopBar({ onHome }: { onHome: () => void }) {
  return (
    <header className="sticky top-0 z-30 border-b border-white/10 bg-slate-950/70 px-4 py-3 backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3">
        <button type="button" className="flex items-center gap-3 text-left" onClick={onHome}>
          <div className="grid h-10 w-10 place-items-center rounded-md border border-cyan-300/35 bg-cyan-300/10">
            <Swords className="h-5 w-5 text-cyan-200" />
          </div>
          <div>
            <p className="font-display text-lg font-black">Roast Arena</p>
            <p className="text-xs text-white/42">livestreamed AI arguments</p>
          </div>
        </button>
        <div className="hidden items-center gap-2 md:flex">
          <Badge>
            <BadgeCheck className="mr-2 h-3.5 w-3.5 text-lime-200" />
            Groq ready
          </Badge>
          <Badge>
            <Share2 className="mr-2 h-3.5 w-3.5 text-cyan-200" />
            Share cards
          </Badge>
        </div>
      </div>
    </header>
  );
}
