import request from "supertest";
import { describe, expect, it, vi } from "vitest";

import { createApp } from "../src/app.js";
import * as geocodeService from "../src/services/geocodeService.js";
import * as pvWattsService from "../src/services/pvWattsService.js";

const app = createApp();

describe("API validation", () => {
  it("rejects invalid solar coordinates", async () => {
    const response = await request(app).post("/api/solar").send({
      lat: 999,
      lon: 44.39,
      systemKw: 5,
      tiltDeg: 30,
      azimuthDeg: 180,
      losses: 14,
    });

    expect(response.status).toBe(422);
    expect(response.body.code).toBe("VALIDATION_ERROR");
  });

  it("returns a unified response from calculate", async () => {
    vi.spyOn(geocodeService, "geocodeAddress").mockResolvedValue({
      lat: 33.34,
      lon: 44.39,
      displayName: "Baghdad, Iraq",
    });

    vi.spyOn(pvWattsService, "fetchSolarEstimate").mockResolvedValue({
      acAnnualKwh: 8540,
      acMonthlyKwh: [480, 560, 730, 810, 900, 920, 910, 880, 790, 680, 510, 380],
      solradAnnual: 5.8,
      stationInfo: { distance: 10 },
    });

    const response = await request(app).post("/api/calculate").send({
      address: "Baghdad, Iraq",
      systemKw: 5,
      roofTiltDeg: 30,
      azimuthDeg: 180,
      losses: 14,
      electricityRateUSD: 0.06,
      monthlyGeneratorCostUSD: 150,
      systemCostUSD: 4500,
    });

    expect(response.status).toBe(200);
    expect(response.body.location.display).toContain("Baghdad");
    expect(response.body.solar.ac_monthly).toHaveLength(12);
    expect(response.body.roi.paybackYears).toBeLessThan(3);
  });
});

