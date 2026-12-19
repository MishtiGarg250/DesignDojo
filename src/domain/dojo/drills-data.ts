export interface DrillCandidateSeed {
  id: string;
  name: string;
  hint: string;
  isCorrect: boolean;
  feedback: string;
}

export interface ClassDrillSeed {
  slug: string;
  title: string;
  prompt: string;
  xpReward: number;
  candidates: readonly DrillCandidateSeed[];
}

export const CLASS_DRILLS: readonly ClassDrillSeed[] = [
  {
    slug: "parking-lot",
    title: "Parking Lot — Class Design Drill",
    prompt:
      "You are designing a multi-floor Parking Lot system that supports motorcycles, cars, and buses, issues entry tickets, computes dynamic hourly fees, accepts payments at exit gates, and displays available spots. Select the core domain classes that belong in a clean LLD design.",
    xpReward: 30,
    candidates: [
      {
        id: "parking-lot",
        name: "ParkingLot",
        hint: "Top-level coordinator managing floors, gates, and spot allocation.",
        isCorrect: true,
        feedback: "Essential aggregate root owning floors, entry/exit gates, and availability lookups.",
      },
      {
        id: "parking-floor",
        name: "ParkingFloor",
        hint: "Represents one level containing multiple typed parking spots.",
        isCorrect: true,
        feedback: "Cleanly groups spots by level and tracks per-floor occupancy counts.",
      },
      {
        id: "parking-spot",
        name: "ParkingSpot",
        hint: "Individual slot with size type (compact, regular, large) and occupancy state.",
        isCorrect: true,
        feedback: "Encapsulates spot size compatibility, assignVehicle(), and release() behavior.",
      },
      {
        id: "vehicle",
        name: "Vehicle",
        hint: "Represents a parked motorcycle, car, or bus with license plate and size.",
        isCorrect: true,
        feedback: "Base entity/type used for matching compatible parking spots and printing tickets.",
      },
      {
        id: "ticket",
        name: "Ticket",
        hint: "Links a vehicle, assigned spot, entry timestamp, and fee status.",
        isCorrect: true,
        feedback: "Core record connecting entry time to exit fee calculation and payment.",
      },
      {
        id: "pricing-strategy",
        name: "PricingStrategy",
        hint: "Interchangeable interface for hourly, weekend, or flat-rate fees.",
        isCorrect: true,
        feedback: "Great use of the Strategy pattern so pricing rules evolve without editing core lot logic.",
      },
      {
        id: "payment-processor",
        name: "PaymentProcessor",
        hint: "Handles card, UPI, or cash settlement when exiting.",
        isCorrect: true,
        feedback: "Keeps payment gateway details decoupled from spot allocation (SRP & DIP).",
      },
      {
        id: "gate",
        name: "Gate",
        hint: "Entry or exit kiosk that issues tickets or validates exit payment.",
        isCorrect: true,
        feedback: "Models physical entry/exit points cleanly and supports multiple concurrent gates.",
      },
      {
        id: "car-color-registry",
        name: "CarColorRegistry",
        hint: "Tracks paint hex codes for every vehicle manufacturer.",
        isCorrect: false,
        feedback: "Distractor — car paint colors are irrelevant to parking spot allocation or billing.",
      },
      {
        id: "social-feed-ranker",
        name: "SocialFeedRanker",
        hint: "Scores follower posts by recency and engagement.",
        isCorrect: false,
        feedback: "Distractor — belongs to a social media feed, not a parking lot system.",
      },
      {
        id: "user-password-manager",
        name: "UserPasswordManager",
        hint: "Hashes OAuth passwords and rotates JWT refresh tokens.",
        isCorrect: false,
        feedback: "Distractor — drivers don't need accounts/passwords to take a parking ticket.",
      },
      {
        id: "seat-reservation",
        name: "SeatReservation",
        hint: "Locks cinema row/column seats for a movie showtime.",
        isCorrect: false,
        feedback: "Distractor — cinema booking concept, not part of a walk-in parking lot.",
      },
    ],
  },
];
