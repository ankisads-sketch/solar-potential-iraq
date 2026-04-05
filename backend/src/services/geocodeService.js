import axios from "axios";

import { HttpError } from "../utils/httpError.js";

const NOMINATIM_URL = "https://nominatim.openstreetmap.org/search";
const USER_AGENT = "SolarPotentialIRAQ/1.0 (support@solarpotential.app)";

export async function geocodeAddress(address) {
  const query = String(address || "").trim();

  if (!query) {
    throw new HttpError(422, "ADDRESS_REQUIRED", "Address is required.");
  }

  try {
    const response = await axios.get(NOMINATIM_URL, {
      params: {
        q: query,
        format: "json",
        limit: 1,
      },
      headers: {
        "User-Agent": USER_AGENT,
        Accept: "application/json",
      },
      timeout: 8000,
    });

    if (!Array.isArray(response.data) || response.data.length === 0) {
      throw new HttpError(422, "ADDRESS_NOT_FOUND", "We couldn't locate that address. Try a more specific Iraqi city or neighborhood.");
    }

    const [result] = response.data;

    return {
      lat: Number(result.lat),
      lon: Number(result.lon),
      displayName: result.display_name,
    };
  } catch (error) {
    console.error("Geocode error:", error.message, error.code, error.response?.status);
    if (error instanceof HttpError) {
      throw error;
    }

    throw new HttpError(503, "GEOCODE_ERROR", "Location lookup is unavailable right now.");
  }
}

