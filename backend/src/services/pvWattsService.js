import axios from "axios";

import { env } from "../config/env.js";
import { HttpError } from "../utils/httpError.js";

const PVWATTS_URL = "https://developer.nrel.gov/api/pvwatts/v8.json";

export async function fetchSolarEstimate({
  lat,
  lon,
  systemKw,
  tiltDeg,
  azimuthDeg,
  losses,
}) {
  if (!env.nrelApiKey) {
    throw new HttpError(500, "NREL_API_KEY_MISSING", "NREL API key is not configured.");
  }

  try {
    const response = await axios.get(PVWATTS_URL, {
      params: {
        api_key: env.nrelApiKey,
        lat,
        lon,
        system_capacity: systemKw,
        azimuth: azimuthDeg,
        tilt: tiltDeg,
        array_type: 1,
        module_type: 1,
        losses,
        timeframe: "monthly",
        dataset: "intl",
        radius: 0,
      },
      timeout: 12000,
    });

    if (response.data?.errors?.length) {
      throw new HttpError(422, "PVWATTS_INPUT_ERROR", response.data.errors[0]);
    }

    const outputs = response.data?.outputs;
    if (!outputs?.ac_annual || !Array.isArray(outputs?.ac_monthly)) {
      throw new HttpError(503, "PVWATTS_ERROR", "Energy data unavailable.");
    }

    return {
      acAnnualKwh: Number(outputs.ac_annual),
      acMonthlyKwh: outputs.ac_monthly.map((value) => Number(value)),
      solradAnnual: Number(outputs.solrad_annual || 0),
      stationInfo: response.data?.station_info || null,
    };
  } catch (error) {
    if (error instanceof HttpError) {
      throw error;
    }

    throw new HttpError(503, "PVWATTS_ERROR", "Energy data unavailable.");
  }
}
