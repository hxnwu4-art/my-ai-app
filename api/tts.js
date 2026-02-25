export const config = {
  api: {
    bodyParser: true,   // Vercel에서 bodyParser 강제 켜기
  },
};

export default async function handler(req, res) {
  try {
    const { text } = req.body || {};

    if (!text || text.trim() === "") {
      return res.status(400).json({ error: "text is required" });
    }

    const response = await fetch("https://api.openai.com/v1/audio/speech", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${process.env.OPENAI_API_KEY}`
      },
      body: JSON.stringify({
        model: "gpt-4o-mini-tts",
        voice: "verse",
        input: text
      })
    });

    if (!response.ok) {
      const err = await response.text();
      return res.status(500).json({ error: "OpenAI error", detail: err });
    }

    const audioArrayBuffer = await response.arrayBuffer();
    const audioBuffer = Buffer.from(audioArrayBuffer);

    res.setHeader("Content-Type", "audio/mpeg");
    res.send(audioBuffer);

  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error", detail: err.message });
  }
}
