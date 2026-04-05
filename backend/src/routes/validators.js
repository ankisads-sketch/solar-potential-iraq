import { body, query } from "express-validator";

export const geocodeValidators = [
  body("address")
    .trim()
    .isLength({ min: 2, max: 200 })
    .withMessage("Enter a valid address."),
];

export const solarValidators = [
  body("lat").isFloat({ min: -90, max: 90 }).withMessage("Latitude must be between -90 and 90."),
  body("lon").isFloat({ min: -180, max: 180 }).withMessage("Longitude must be between -180 and 180."),
  body("systemKw").isFloat({ min: 1, max: 100 }).withMessage("System size must be between 1 and 100 kW."),
  body("tiltDeg").isFloat({ min: 0, max: 90 }).withMessage("Tilt must be between 0 and 90 degrees."),
  body("azimuthDeg").isFloat({ min: 0, max: 360 }).withMessage("Azimuth must be between 0 and 360 degrees."),
  body("losses").isFloat({ min: 0, max: 30 }).withMessage("Losses must be between 0 and 30 percent."),
];

export const calculateValidators = [
  body("address")
    .trim()
    .isLength({ min: 2, max: 200 })
    .withMessage("Enter a valid address."),
  body("systemKw").isFloat({ min: 1, max: 100 }).withMessage("System size must be between 1 and 100 kW."),
  body("roofTiltDeg").isFloat({ min: 0, max: 90 }).withMessage("Tilt must be between 0 and 90 degrees."),
  body("azimuthDeg").isFloat({ min: 0, max: 360 }).withMessage("Azimuth must be between 0 and 360 degrees."),
  body("losses").optional().isFloat({ min: 0, max: 30 }).withMessage("Losses must be between 0 and 30 percent."),
  body("electricityRateUSD").isFloat({ min: 0, max: 5 }).withMessage("Electricity rate must be valid."),
  body("monthlyGeneratorCostUSD").isFloat({ min: 0, max: 2000 }).withMessage("Generator cost must be valid."),
  body("systemCostUSD").isFloat({ min: 100, max: 1000000 }).withMessage("System cost must be valid."),
  body("discountRate").optional().isFloat({ min: 0, max: 50 }).withMessage("Discount rate must be valid."),
  body("degradationPct").optional().isFloat({ min: 0, max: 5 }).withMessage("Degradation must be valid."),
];

export const briefVerdictValidators = [
  body("result").isObject().withMessage("Result payload is required."),
];

export const analysisValidators = [
  body("result").isObject().withMessage("Result payload is required."),
  body("initialAnalysis").optional().isString().withMessage("Initial analysis must be text."),
  body("userQuestion").optional().isString().withMessage("User question must be text."),
  body("conversationId").optional().isString().withMessage("Conversation id must be text."),
  body("conversationContext").optional().isArray().withMessage("Conversation context must be an array."),
];

