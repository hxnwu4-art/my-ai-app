export const config = { api: { bodyParser: true } };

export default async function handler(req, res) {
  try {
    const { prompt } = req.body || {};

    if (!prompt || prompt.trim() === "") {
      return res.status(400).json({ error: "prompt is required" });
    }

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

    // 🔥 Groq 에러 확인
    if (!groqRes.ok) {
      return res.status(500).json({
        error: "Groq API Error",
        status: groqRes.status,
        detail: data
      });
    }

    const answer = data.choices?.[0]?.message?.content;
    if (!answer) {
      return res.status(500).json({
        error: "AI returned empty response",
        detail: data
      });
    }

    res.status(200).json({ answer });

  } catch (e) {
    res.status(500).json({ error: e.toString() });
  }
}
