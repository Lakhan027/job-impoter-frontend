import axios from "axios";

export default async function handler(req, res) {
  const { path = [], ...query } = req.query;
  const backendBase = process.env.BACKEND_URL || "http://localhost:4000";
  const url = `${backendBase}/${path.join("/")}`;

  try {
    const config = {
      method: req.method,
      url,
      headers: {
        "Content-Type": "application/json",
      },
    };

    // ✅ Forward query params correctly (page, limit, etc.)
    const queryParams = new URLSearchParams(query).toString();
    if (queryParams) config.url += `?${queryParams}`;

    // ✅ Only include body for POST/PUT/PATCH
    if (req.method !== "GET" && req.body) {
      config.data = req.body;
    }

    const response = await axios(config);
    res.status(response.status).json(response.data);
  } catch (error) {
    console.error("❌ Proxy error:", error.message);
    res
      .status(error.response?.status || 500)
      .json(error.response?.data || { error: "Proxy request failed" });
  }
}
