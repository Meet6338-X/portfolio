import { NextRequest, NextResponse } from "next/server";
import {
  buildLocalPitchReply,
  buildRecruiterSystemPrompt,
  detectVisitorRole,
  type ChatTurn,
  type VisitorRole,
} from "@/lib/chat-engine";
import { portfolio } from "@/data/portfolio";
import { getSiteUrl } from "@/lib/site";

const OPENROUTER_MODELS = [
  "google/gemma-3-27b-it:free",
  "nvidia/nemotron-3-nano-30b-a3b:free",
  "meta-llama/llama-3.1-8b-instruct:free",
];

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as {
      messages?: ChatTurn[];
      visitorRole?: VisitorRole;
    };

    const messages = Array.isArray(body.messages) ? body.messages : [];
    const cleanMessages = messages
      .filter(
        (m): m is ChatTurn =>
          (m.role === "user" || m.role === "assistant") &&
          typeof m.content === "string" &&
          m.content.trim().length > 0
      )
      .slice(-10);

    if (cleanMessages.length === 0) {
      return NextResponse.json(
        { error: "At least one message is required." },
        { status: 400 }
      );
    }

    const combinedUserText = cleanMessages
      .filter((m) => m.role === "user")
      .map((m) => m.content)
      .join(" ");

    const detectedRole = detectVisitorRole(combinedUserText, body.visitorRole);
    const lastUserMessage =
      cleanMessages.filter((m) => m.role === "user").at(-1)?.content ?? "";

    const apiKey = process.env.OPENROUTER_API_KEY?.trim();
    if (!apiKey) {
      return NextResponse.json({
        message: buildLocalPitchReply(
          lastUserMessage,
          detectedRole,
          cleanMessages
        ),
        detectedRole,
        mode: "instant",
      });
    }

    const systemPrompt = buildRecruiterSystemPrompt(detectedRole);

    for (const model of OPENROUTER_MODELS) {
      try {
        const res = await fetch("https://openrouter.ai/api/v1/chat/completions", {
          method: "POST",
          headers: {
            Authorization: `Bearer ${apiKey}`,
            "Content-Type": "application/json",
            "HTTP-Referer": getSiteUrl(),
            "X-Title": `${portfolio.name} Portfolio`,
          },
          body: JSON.stringify({
            model,
            messages: [{ role: "system", content: systemPrompt }, ...cleanMessages],
            max_tokens: 600,
            temperature: 0.55,
          }),
          signal: AbortSignal.timeout(12000),
        });

        if (!res.ok) continue;
        const data = (await res.json()) as {
          choices?: Array<{ message?: { content?: string } }>;
        };
        const content = data.choices?.[0]?.message?.content?.trim();
        if (content) {
          return NextResponse.json({
            message: content,
            detectedRole,
            model,
            mode: "llm",
          });
        }
      } catch {
        continue;
      }
    }

    return NextResponse.json({
      message: buildLocalPitchReply(
        lastUserMessage,
        detectedRole,
        cleanMessages
      ),
      detectedRole,
      mode: "fallback",
    });
  } catch {
    return NextResponse.json(
      { error: "Unable to process chat request." },
      { status: 500 }
    );
  }
}
