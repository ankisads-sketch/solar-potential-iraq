import dotenv from "dotenv";

dotenv.config();

export const env = {
  port: Number(process.env.PORT || 3001),
  nrelApiKey: process.env.NREL_API_KEY || "",
  googleAiApiKey: process.env.GOOGLE_AI_API_KEY || "",
  googleAiModel: process.env.GOOGLE_AI_MODEL || "gemini-1.5-flash",
  frontendOrigin: process.env.FRONTEND_ORIGIN || "",
};
