import express from "express";
import { calculateBmi } from "./bmiCalculator.js";
import { calculateExercises } from "./exerciseCalculator.js";

const app = express();
const PORT = 3003;

app.use(express.json());

app.get("/hello", (_req, res) => {
  res.send("Hello Full Stack!");
});

app.get("/bmi", (req, res) => {
  const height = req.query.height;
  const weight = req.query.weight;

  if (
    typeof height !== "string" ||
    typeof weight !== "string" ||
    height.trim() === "" ||
    weight.trim() === ""
  ) {
    return res.status(400).json({
      error: "malformatted parameters"
    });
  }

  const heightNumber = Number(height);
  const weightNumber = Number(weight);

  if (
    !Number.isFinite(heightNumber) ||
    !Number.isFinite(weightNumber) ||
    heightNumber <= 0 ||
    weightNumber <= 0
  ) {
    return res.status(400).json({
      error: "malformatted parameters"
    });
  }

  return res.json({
    weight: weightNumber,
    height: heightNumber,
    bmi: calculateBmi(heightNumber, weightNumber)
  });
});

app.post("/exercises", (req, res) => {
  const body: unknown = req.body;

  if (typeof body !== "object" || body === null || Array.isArray(body)) {
    return res.status(400).json({
      error: "parameters missing"
    });
  }

  const parameters = body as Record<string, unknown>;
  const dailyExercises = parameters.daily_exercises;
  const target = parameters.target;

  if (dailyExercises === undefined || target === undefined) {
    return res.status(400).json({
      error: "parameters missing"
    });
  }

  if (
    !Array.isArray(dailyExercises) ||
    dailyExercises.length === 0 ||
    typeof target !== "number" ||
    !Number.isFinite(target) ||
    target <= 0 ||
    !dailyExercises.every(
      (hours: unknown) =>
        typeof hours === "number" &&
        Number.isFinite(hours) &&
        hours >= 0
    )
  ) {
    return res.status(400).json({
      error: "malformatted parameters"
    });
  }

  const result = calculateExercises(dailyExercises, target);

  return res.json(result);
});

app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});
