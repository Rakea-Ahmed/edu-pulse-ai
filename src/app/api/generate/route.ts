import { NextResponse } from "next/server";

const GROQ_ENDPOINT = "https://" + "api.groq.com/openai/v1/chat/completions";

export async function POST(req: Request) {
  try {
    const { notes } = await req.json();

    if (!notes || notes.trim().length < 10) {
      return NextResponse.json(
        { error: "Please enter at least a few sentences of study notes." },
        { status: 400 }
      );
    }

    const response = await fetch(GROQ_ENDPOINT, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${process.env.GROQ_API_KEY}`,
      },
      body: JSON.stringify({
        model: "openai/gpt-oss-20b",
        response_format: { type: "json_object" },
        messages: [
          {
            role: "system",
            content:
              'You are an expert tutor. Return ONLY valid JSON with: 1. "summary": a clear 3-sentence summary. 2. "quiz": an array of 3 multiple-choice questions, each with "question", "options" (4 strings), and "answer" (exact matching string from options).',
          },
          { role: "user", content: notes },
        ],
      }),
    });

    const result = await response.json();
    if (!response.ok) {
      console.error("Groq Error:", result);
      return NextResponse.json({ error: "AI API Error" }, { status: 500 });
    }

    const data = JSON.parse(result.choices[0].message.content);
    return NextResponse.json(data);
  } catch (error) {
    console.error("AI Generation Error:", error);
    return NextResponse.json(
      { error: "Failed to generate study material." },
      { status: 500 }
    );
  }
}
