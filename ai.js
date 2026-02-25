// /api/ai.js
export const config = { api: { bodyParser: true } };

export default async function handler(req, res) {
  try {
    const { prompt } = req.body || {};

    if (!prompt || prompt.trim() === "") {
      return res.status(400).json({ error: "prompt is required" });
    }

    // Groq API (무료)
    const groqRes = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${process.env.GROQ_API_KEY}`
      },
      body: JSON.stringify({
        model: "llama3-8b-8192",
        messages: [
          { role: "system", content: "당신은 다정하고 예의 있는 AI입니다." },
          { role: "user", content: prompt }
        ],
        max_tokens: 300
      })
    });

    const data = await groqRes.json();
    const answer = data.choices?.[0]?.message?.content || "답변 생성 실패";

    res.status(200).json({ answer });

  } catch (e) {
    res.status(500).json({ error: e.toString() });
  }
}
