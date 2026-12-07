import { pathToFileURL } from "node:url";

export interface ExerciseResult {
  periodLength: number;
  trainingDays: number;
  success: boolean;
  rating: number;
  ratingDescription: string;
  target: number;
  average: number;
}

export const calculateExercises = (
  daily_exercises: number[],
  target: number
): ExerciseResult => {
  const periodLength = daily_exercises.length;

  const trainingDays = daily_exercises.filter(
    (hours) => hours > 0
  ).length;

  const totalHours = daily_exercises.reduce(
    (sum, hours) => sum + hours,
    0
  );

  const average = totalHours / periodLength;
  const success = average >= target;

  let rating: number;
  let ratingDescription: string;

  if (average >= target) {
    rating = 3;
    ratingDescription = "you are doing great!";
  } else if (average >= target * 0.5) {
    rating = 2;
    ratingDescription = "not too bad but could be better";
  } else {
    rating = 1;
    ratingDescription = "you need to try harder!";
  }

  return {
    periodLength,
    trainingDays,
    success,
    rating,
    ratingDescription,
    target,
    average
  };
};

const isNotNumber = (argument: string): boolean => {
  return argument.trim() === "" || !Number.isFinite(Number(argument));
};

const parseArguments = (
  args: string[]
): { target: number; daily_exercises: number[] } => {
  if (args.length < 2) {
    throw new Error("Please provide a target and at least one exercise day.");
  }

  if (args.some(isNotNumber)) {
    throw new Error("All arguments must be numbers!");
  }

  const target = Number(args[0]);
  const daily_exercises = args.slice(1).map(Number);

  if (target <= 0 || daily_exercises.some((hours) => hours < 0)) {
    throw new Error("Target must be positive and exercise hours cannot be negative.");
  }

  return { target, daily_exercises };
};

const isMainModule =
  process.argv[1] !== undefined &&
  import.meta.url === pathToFileURL(process.argv[1]).href;

if (isMainModule) {
  try {
    const { target, daily_exercises } = parseArguments(process.argv.slice(2));
    console.log(calculateExercises(daily_exercises, target));
  } catch (error: unknown) {
    if (error instanceof Error) {
      console.error("Error:", error.message);
    }
    process.exitCode = 1;
  }
}
