import Razorpay from "razorpay";

export function getCleanEnv(name: string): string {
  const extractValue = process.env[name];
  if (!extractValue) {
    return "";
  }
  return extractValue.trim().replace(/^["']|["']$/g, "");
}

function checkEnv(name: string): string {
  const extractValue = getCleanEnv(name);

  if (!extractValue) {
    throw new Error(`Missing env: ${name}`);
  }

  return extractValue;
}

export const razorpay = new Razorpay({
  key_id: checkEnv("RAZORPAY_KEY_ID"),
  key_secret: checkEnv("RAZORPAY_KEY_SECRET"),
});

export function toSubUnits(amount: number) {
  return Math.round(amount * 100);
}
