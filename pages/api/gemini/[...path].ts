import type { NextApiRequest, NextApiResponse } from "next";
const GOOGLE_BASE = "https://generativelanguage.googleapis.com";
const API_KEY = process.env.GEMINI_API_KEY;
export const config = { api: { bodyParser: { sizeLimit: "1mb" } } };
export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (!API_KEY) return res.status(500).json({ error: "Missing GEMINI_API_KEY" });
  try {
    const pathParts = req.query.path as string[] | undefined;
    const path = pathParts ? pathParts.join("/") : "";
    const targetUrl = `${GOOGLE_BASE}/${path}?key=${API_KEY}`;
    const headers = { "Content-Type": req.headers["content-type"] || "application/json" };
    const body = ["GET","HEAD"].includes(req.method) ? undefined : req.body ? JSON.stringify(req.body) : undefined;
    const googleRes = await fetch(targetUrl, { method: req.method, headers, body });
    const text = await googleRes.text();
    try { res.status(googleRes.status).json(JSON.parse(text)); }
    catch { res.status(googleRes.status).send(text); }
  } catch (err) { res.status(500).json({ error: "Proxy internal error", detail: err?.message }); }
}
