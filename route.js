// app/api/generate/route.js
// ─── Replicate image generation API route ────────────────────────────────────
// This runs on the server so your REPLICATE_API_KEY stays secret.

export async function POST(req) {
  try {
    const { imageBase64, stylePrompt } = await req.json();

    if (!imageBase64 || !stylePrompt) {
      return Response.json({ error: "Missing imageBase64 or stylePrompt" }, { status: 400 });
    }

    if (!process.env.REPLICATE_API_KEY) {
      return Response.json({ error: "REPLICATE_API_KEY not set in environment variables" }, { status: 500 });
    }

    // ── Step 1: Start the prediction ──────────────────────────────────────────
    // We use stability-ai/sdxl with an img2img approach via the prompt.
    // The model takes a base64 image and a text prompt and returns a redesigned image.
    const startRes = await fetch("https://api.replicate.com/v1/models/stability-ai/sdxl/predictions", {
      method: "POST",
      headers: {
        "Authorization": `Token ${process.env.REPLICATE_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        input: {
          prompt: stylePrompt,
          image: `data:image/jpeg;base64,${imageBase64}`,
          prompt_strength: 0.7,      // How much to change vs keep original (0=keep all, 1=ignore original)
          num_inference_steps: 30,
          guidance_scale: 7.5,
          num_outputs: 2,            // Generate 2 variations at once
          width: 1024,
          height: 768,
        }
      }),
    });

    if (!startRes.ok) {
      const err = await startRes.text();
      return Response.json({ error: `Replicate start failed: ${err}` }, { status: 500 });
    }

    const prediction = await startRes.json();
    const predictionId = prediction.id;

    // ── Step 2: Poll until done ───────────────────────────────────────────────
    // Replicate is async — we poll every 2s for up to 60s
    let output = null;
    for (let i = 0; i < 30; i++) {
      await new Promise(r => setTimeout(r, 2000));

      const pollRes = await fetch(`https://api.replicate.com/v1/predictions/${predictionId}`, {
        headers: { "Authorization": `Token ${process.env.REPLICATE_API_KEY}` },
      });

      const poll = await pollRes.json();

      if (poll.status === "succeeded") {
        output = poll.output; // array of image URLs
        break;
      }

      if (poll.status === "failed" || poll.status === "canceled") {
        return Response.json({ error: `Replicate prediction ${poll.status}` }, { status: 500 });
      }
    }

    if (!output || output.length === 0) {
      return Response.json({ error: "Generation timed out" }, { status: 504 });
    }

    // Return both image URLs
    return Response.json({
      images: output, // [url1, url2]
    });

  } catch (err) {
    console.error("Generate route error:", err);
    return Response.json({ error: err.message || "Unknown error" }, { status: 500 });
  }
}
