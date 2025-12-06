import type { NextApiRequest, NextApiResponse } from "next";
const GOOGLE_BASE = "https://generativelanguage.googleapis.com";
const API_KEY = process.env.GEMINI_API_KEY;
export const config = { api: { bodyParser: { sizeLimit: "1mb" } } };
export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (!API_KEY) return res.status(500).json({ error: "Missing GEMINI_API_KEY" });
  try {
    const pathParts = req.query.path as string[] | undefined;
    const path = pathParts ? pathParts.join("/") : "";
    
    // 保留原始查询参数（除了 path）
    const queryParams = new URLSearchParams();
    queryParams.set("key", API_KEY);
    Object.keys(req.query).forEach((key) => {
      if (key !== "path") {
        const value = req.query[key];
        if (Array.isArray(value)) {
          value.forEach((v) => queryParams.append(key, v));
        } else if (value) {
          queryParams.append(key, value);
        }
      }
    });
    
    const targetUrl = `${GOOGLE_BASE}/${path}?${queryParams.toString()}`;
    const headers = { "Content-Type": req.headers["content-type"] || "application/json" };
    const body = ["GET", "HEAD"].includes(req.method) ? undefined : req.body ? JSON.stringify(req.body) : undefined;
    const googleRes = await fetch(targetUrl, { method: req.method, headers, body });
    const text = await googleRes.text();
    try {
      res.status(googleRes.status).json(JSON.parse(text));
    } catch {
      res.status(googleRes.status).send(text);
    }
  } catch (err: any) {
    res.status(500).json({ error: "Proxy internal error", detail: err?.message });
  }
}
