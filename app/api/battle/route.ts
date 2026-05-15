import { NextResponse } from "next/server";
import { getPersona, type RoastLine } from "@/lib/battle";
import { mockRoastLine } from "@/lib/mock-battle";
import { shortId } from "@/lib/utils";
import { battleRequestSchema, type BattleRequest } from "@/lib/validators";

export const runtime = "nodejs";

type GroqMessage = {
  choices?: Array<{
    message?: {
      content?: string;
    };
  }>;
  error?: {
    message?: string;
  };
};

function encoderEvent(event: unknown) {
  return new TextEncoder().encode(`${JSON.stringify(event)}\n`);
}

function splitTopic(topic: string) {
  const parts = topic.split(/\s+vs\.?\s+/i).map((part) => part.trim()).filter(Boolean);
  if (parts.length >= 2) {
    return parts;
  }
  return [topic.trim(), topic.trim()];
}

function fallbackDamage(text: string, turn: number) {
  return 50 + ((text.length + turn * 13) % 45);
}

async function generateLine(setup: BattleRequest, turn: number): Promise<RoastLine> {
  const apiKey = process.env.GROQ_API_KEY;
  if (!apiKey) {
    return mockRoastLine(setup, turn);
  }

  const speaker = turn % 2 === 0 ? "left" : "right";
  const speakerPersona = getPersona(speaker === "left" ? setup.leftPersonaId : setup.rightPersonaId);
  const targetPersona = getPersona(speaker === "left" ? setup.rightPersonaId : setup.leftPersonaId);
  const [leftTopic, rightTopic] = splitTopic(setup.topic);
  const ownTopic = speaker === "left" ? leftTopic : rightTopic;
  const targetTopic = speaker === "left" ? rightTopic : leftTopic;

  const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      model: "llama-3.3-70b-versatile",
      temperature: setup.intensity === "Chaos Mode" ? 1 : 0.86,
      max_tokens: 120,
      messages: [
        {
          role: "system",
          content:
            "You write witty roast-battle lines for a multiplayer web app. Keep it funny, meme-aware, and theatrical. Do not use slurs, hate, protected-class insults, sexual harassment, threats, or demeaning real-person abuse. Punch up at ideas, fictional personas, brands, technologies, food, fandom habits, or debate tropes. Return only one short roast line."
        },
        {
          role: "user",
          content: [
            `Battle topic: ${setup.topic}`,
            `Category: ${setup.category}`,
            `Intensity: ${setup.intensity}`,
            `Speaker persona: ${speakerPersona.name} (${speakerPersona.vibe})`,
            `Opponent persona: ${targetPersona.name}`,
            `Speaker side: ${ownTopic}`,
            `Target side: ${targetTopic}`,
            "Write 1 punchy line under 34 words. Make it clever, internet-native, safe, and quote-worthy."
          ].join("\n")
        }
      ]
    })
  });

  if (!response.ok) {
    const text = await response.text();
    throw new Error(text || `Groq request failed with ${response.status}`);
  }

  const data = (await response.json()) as GroqMessage;
  const text = data.choices?.[0]?.message?.content?.replace(/^["']|["']$/g, "").trim();

  if (!text) {
    throw new Error(data.error?.message || "Groq returned an empty roast.");
  }

  return {
    id: shortId(),
    speaker,
    persona: speakerPersona.name,
    text,
    damage: fallbackDamage(text, turn),
    crowd: 42 + ((text.split(/\s+/).length * 9 + turn * 7) % 48),
    timestamp: Date.now()
  };
}

export async function POST(request: Request) {
  let setup: BattleRequest;

  try {
    setup = battleRequestSchema.parse(await request.json());
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Invalid battle setup." },
      { status: 400 }
    );
  }

  const stream = new ReadableStream({
    async start(controller) {
      controller.enqueue(encoderEvent({ type: "start", setup }));

      try {
        for (let turn = 0; turn < setup.rounds; turn += 1) {
          controller.enqueue(encoderEvent({ type: "typing", speaker: turn % 2 === 0 ? "left" : "right" }));
          const line = await generateLine(setup, turn);
          controller.enqueue(encoderEvent({ type: "line", line }));
          await new Promise((resolve) => setTimeout(resolve, setup.intensity === "Chaos Mode" ? 300 : 550));
        }

        controller.enqueue(encoderEvent({ type: "done" }));
      } catch (error) {
        controller.enqueue(
          encoderEvent({
            type: "error",
            error: error instanceof Error ? error.message : "The arena feed dropped."
          })
        );
      } finally {
        controller.close();
      }
    }
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "application/x-ndjson; charset=utf-8",
      "Cache-Control": "no-cache, no-transform",
      Connection: "keep-alive"
    }
  });
}
