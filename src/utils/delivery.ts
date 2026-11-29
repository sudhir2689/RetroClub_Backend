export type DeliveryZone = "delhi" | "north" | "south" | "other" | "unknown";

export interface DeliveryEstimate {
  pincode: string;
  isValid: boolean;
  zone: DeliveryZone;
  zoneLabel: string;
  stateLabel?: string;
  fee: number;
}

/**
 * Calculates delivery fee according to Indian postal code:
 * - Delhi (PIN starts with 11): ₹100
 * - North India (PIN starts with 12-19, 20-28, 30-34): ₹150
 * - South India (PIN starts with 50-53, 56-59, 60-64, 67-69): ₹200
 * - Other regions: ₹150
 */
export function calculateDeliveryInfo(pincodeInput: string | number): DeliveryEstimate {
  const pincode = String(pincodeInput || "").trim().replace(/\s+/g, "");

  if (!/^[1-9][0-9]{5}$/.test(pincode)) {
    return {
      pincode,
      isValid: false,
      zone: "unknown",
      zoneLabel: "Invalid PIN Code",
      fee: 0,
    };
  }

  const prefix2 = parseInt(pincode.slice(0, 2), 10);

  // Delhi (11)
  if (prefix2 === 11) {
    return {
      pincode,
      isValid: true,
      zone: "delhi",
      zoneLabel: "Delhi NCR",
      stateLabel: "Delhi",
      fee: 100,
    };
  }

  // North India (12-19, 20-28, 30-34)
  if (
    (prefix2 >= 12 && prefix2 <= 19) ||
    (prefix2 >= 20 && prefix2 <= 28) ||
    (prefix2 >= 30 && prefix2 <= 34)
  ) {
    return {
      pincode,
      isValid: true,
      zone: "north",
      zoneLabel: "North India",
      fee: 150,
    };
  }

  // South India (50-53, 56-59, 60-64, 67-69)
  if (
    (prefix2 >= 50 && prefix2 <= 53) ||
    (prefix2 >= 56 && prefix2 <= 59) ||
    (prefix2 >= 60 && prefix2 <= 64) ||
    (prefix2 >= 67 && prefix2 <= 69)
  ) {
    return {
      pincode,
      isValid: true,
      zone: "south",
      zoneLabel: "South India",
      fee: 200,
    };
  }

  // Other parts of India
  return {
    pincode,
    isValid: true,
    zone: "other",
    zoneLabel: "Rest of India",
    fee: 150,
  };
}
