export default async function handler(req, res) {
  try {
    // --- JSON 파싱 직접 처리 ---
    const buffers = [];
    for await (const chunk of req) {
      buffers.push(chunk);
    }
    const rawData = Buffer.concat(buffers).toString();
    const { text } = JSON.parse(rawData || "{}");

    if (!text) {
      return res.status(400).json({ error: "text is required" });
    }

    // --- OPENAI TTS 요청 ---
    const apiRes = await fetch("https://api.openai.com/v1/audio/speech", {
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

    const audioBuffer = Buffer.from(await apiRes.arrayBuffer());

    res.setHeader("Content-Type", "audio/mpeg");
    res.send(audioBuffer);

  } catch (e) {
    console.error(e);
    res.status(500).json({ error: e.message });
  }
}
