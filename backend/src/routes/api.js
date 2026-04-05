import express from "express";

import { asyncHandler } from "../utils/asyncHandler.js";
import { calcROI } from "../utils/roiCalc.js";
import { geocodeAddress } from "../services/geocodeService.js";
import { fetchSolarEstimate } from "../services/pvWattsService.js";
import { streamAdvice } from "../services/adviceService.js";
import { validateRequest } from "../middleware/validateRequest.js";
import {
  adviceValidators,
  calculateValidators,
  geocodeValidators,
  solarValidators,
} from "./validators.js";

const router = express.Router();

router.post(
  "/geocode",
  geocodeValidators,
  validateRequest,
  asyncHandler(async (req, res) => {
    const result = await geocodeAddress(req.body.address);

    res.json({
      lat: result.lat,
      lon: result.lon,
      displayName: result.displayName,
    });
  }),
);

router.post(
  "/solar",
  solarValidators,
  validateRequest,
  asyncHandler(async (req, res) => {
    const result = await fetchSolarEstimate(req.body);

    res.json({
      ac_annual: result.acAnnualKwh,
      ac_monthly: result.acMonthlyKwh,
      solrad_annual: result.solradAnnual,
      station_info: result.stationInfo,
    });
  }),
);

router.post(
  "/calculate",
  calculateValidators,
  validateRequest,
  asyncHandler(async (req, res) => {
    const {
      address,
      systemKw,
      roofTiltDeg,
      azimuthDeg,
      losses = 14,
      electricityRateUSD,
      monthlyGeneratorCostUSD,
      systemCostUSD,
      degradationPct = 0.5,
      discountRate = 5,
    } = req.body;

    const location = await geocodeAddress(address);
    const solarEstimate = await fetchSolarEstimate({
      lat: location.lat,
      lon: location.lon,
      systemKw,
      tiltDeg: roofTiltDeg,
      azimuthDeg,
      losses,
    });

    const roi = calcROI({
      acAnnualKwh: solarEstimate.acAnnualKwh,
      acMonthlyKwh: solarEstimate.acMonthlyKwh,
      systemCostUSD,
      electricityRateUSD,
      generatorSavingsUSD: monthlyGeneratorCostUSD * 12,
      degradationPct,
      discountRate,
    });

    res.json({
      location: {
        lat: location.lat,
        lon: location.lon,
        display: location.displayName,
      },
      assumptions: {
        systemKw,
        roofTiltDeg,
        azimuthDeg,
        losses,
        electricityRateUSD,
        monthlyGeneratorCostUSD,
        systemCostUSD,
        degradationPct,
        discountRate,
      },
      solar: {
        ac_annual_kwh: solarEstimate.acAnnualKwh,
        ac_monthly: solarEstimate.acMonthlyKwh,
        solrad_annual: solarEstimate.solradAnnual,
        station_info: solarEstimate.stationInfo,
      },
      roi,
    });
  }),
);

router.post(
  "/advise",
  adviceValidators,
  validateRequest,
  asyncHandler(async (req, res) => {
    res.setHeader("Content-Type", "text/event-stream");
    res.setHeader("Cache-Control", "no-cache");
    res.setHeader("Connection", "keep-alive");
    res.flushHeaders?.();

    const sendEvent = (event, data) => {
      res.write(`event: ${event}\n`);
      res.write(`data: ${JSON.stringify(data)}\n\n`);
    };

    try {
      await streamAdvice({
        result: req.body.result,
        onComplete: (text) => sendEvent("complete", { text }),
        onDone: () => sendEvent("done", { ok: true }),
      });
    } catch (error) {
      sendEvent("error", {
        message: error.message,
        code: error.code || "AI_ADVICE_ERROR",
      });
    } finally {
      res.end();
    }
  }),
);

export default router;

