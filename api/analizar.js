// Función serverless de Vercel para el Atelier Lector.
// Requiere la variable de entorno ANTHROPIC_API_KEY en el proyecto de Vercel.
// Opcional: ATELIER_CODIGO — si está definida, el cliente debe enviar ese código
// en el encabezado "x-atelier-codigo" (evita que cualquiera gaste la clave).
import Anthropic from "@anthropic-ai/sdk";

const client = new Anthropic();
const TIPOS = new Set(["image/jpeg", "image/png", "image/webp", "image/gif"]);
const MAX_B64 = 4_000_000; // ~3 MB de imagen; el navegador la reduce antes de enviarla

function extraerJSON(texto) {
  try { return JSON.parse(texto); } catch {}
  const fence = texto.match(/```(?:json)?\s*([\s\S]*?)```/);
  if (fence) { try { return JSON.parse(fence[1]); } catch {} }
  const i = texto.indexOf("{"), j = texto.lastIndexOf("}");
  if (i >= 0 && j > i) { try { return JSON.parse(texto.slice(i, j + 1)); } catch {} }
  return null;
}

export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).json({ error: "metodo" });
  const codigo = process.env.ATELIER_CODIGO;
  if (codigo && req.headers["x-atelier-codigo"] !== codigo) return res.status(401).json({ error: "codigo" });

  const { modo, imagen, tipo, prompt, turnos } = req.body || {};
  if (typeof imagen !== "string" || !TIPOS.has(tipo) || imagen.length > MAX_B64) {
    return res.status(400).json({ error: "imagen" });
  }
  if (typeof prompt !== "string" || prompt.length > 20000) return res.status(400).json({ error: "prompt" });

  const bloqueImagen = { type: "image", source: { type: "base64", media_type: tipo, data: imagen } };
  let messages;
  if (modo === "preguntar") {
    const hist = Array.isArray(turnos) ? turnos.slice(-8) : [];
    const limpios = hist
      .filter(t => (t?.role === "user" || t?.role === "assistant") && typeof t.content === "string" && t.content.trim())
      .map(t => ({ role: t.role, content: t.content.slice(0, 4000) }));
    if (!limpios.length || limpios[limpios.length - 1].role !== "user") return res.status(400).json({ error: "turnos" });
    // La imagen y las instrucciones van en el primer turno de usuario.
    const primero = limpios[0].role === "user" ? limpios.shift().content : "";
    messages = [
      { role: "user", content: [bloqueImagen, { type: "text", text: prompt + (primero ? "\n\nPregunta: " + primero : "") }] },
      ...limpios,
    ];
    if (messages.length > 1 && messages[1].role === "user") {
      messages = [{ role: "user", content: [...messages[0].content, { type: "text", text: messages[1].content }] }, ...messages.slice(2)];
    }
  } else {
    messages = [{ role: "user", content: [bloqueImagen, { type: "text", text: prompt }] }];
  }

  try {
    const response = await client.beta.messages.create({
      model: "claude-opus-5-5",
      max_tokens: 16000,
      output_config: { effort: modo === "preguntar" ? "low" : "medium" },
      betas: ["server-side-fallback-2026-07-01"],
      fallbacks: "default",
      messages,
    });
    if (response.stop_reason === "refusal") return res.status(422).json({ error: "refused" });
    const texto = response.content.filter(b => b.type === "text").map(b => b.text).join("");
    if (modo === "preguntar") return res.status(200).json({ texto });
    const datos = extraerJSON(texto);
    if (!datos) return res.status(502).json({ error: "invalid_json" });
    return res.status(200).json({ datos });
  } catch (err) {
    if (err instanceof Anthropic.RateLimitError) return res.status(429).json({ error: "rate_limited" });
    if (err instanceof Anthropic.AuthenticationError) return res.status(500).json({ error: "clave" });
    if (err instanceof Anthropic.BadRequestError) return res.status(400).json({ error: "image_rejected" });
    console.error(err);
    return res.status(500).json({ error: "upstream_error" });
  }
}

export const config = { maxDuration: 300, api: { bodyParser: { sizeLimit: "4.5mb" } } };
