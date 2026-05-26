import OpenAI from "openai";

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

export async function POST() {

  const completion = await openai.chat.completions.create({
    model: "gpt-4.1-mini",
    messages: [
      {
        role: "user",
        content:
          "Give a short TV mounting placement recommendation.",
      },
    ],
  });

  return Response.json({
    result: completion.choices[0].message.content,
  });
}