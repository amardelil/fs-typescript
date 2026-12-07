import { pathToFileURL } from "node:url";

export const calculateBmi = (height: number, weight: number): string => {
  const heightInMeters = height / 100;
  const bmi = weight / (heightInMeters * heightInMeters);

  if (bmi < 18.5) {
    return "Underweight";
  } else if (bmi < 25) {
    return "Normal range";
  } else if (bmi < 30) {
    return "Overweight";
  } else {
    return "Obese";
  }
};

const isNotNumber = (argument: string): boolean => {
  return argument.trim() === "" || !Number.isFinite(Number(argument));
};

const parseArguments = (
  args: string[]
): { height: number; weight: number } => {
  if (args.length !== 2) {
    throw new Error("Please provide exactly two arguments: height and weight.");
  }

  if (isNotNumber(args[0]) || isNotNumber(args[1])) {
    throw new Error("Provided values must be numbers!");
  }

  const height = Number(args[0]);
  const weight = Number(args[1]);

  if (height <= 0 || weight <= 0) {
    throw new Error("Height and weight must be positive numbers.");
  }

  return { height, weight };
};

const isMainModule =
  process.argv[1] !== undefined &&
  import.meta.url === pathToFileURL(process.argv[1]).href;

if (isMainModule) {
  try {
    const { height, weight } = parseArguments(process.argv.slice(2));
    console.log(calculateBmi(height, weight));
  } catch (error: unknown) {
    if (error instanceof Error) {
      console.error("Error:", error.message);
    }
    process.exitCode = 1;
  }
}
