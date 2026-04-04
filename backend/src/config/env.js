import dotenv from "dotenv";

dotenv.config();

export const env = {
  port: Number(process.env.PORT || 3001),
  nrelApiKey: process.env.NREL_API_KEY || "",
  anthropicApiKey: process.env.ANTHROPIC_API_KEY || "",
  anthropicModel: process.env.ANTHROPIC_MODEL || "claude-sonnet-4-20250514",
  frontendOrigin: process.env.FRONTEND_ORIGIN || "http://localhost:5173",
};

