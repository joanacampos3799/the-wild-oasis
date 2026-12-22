// Meal types, matching the check constraint on restaurant_bills.meal
export const MEALS = [
  { value: "breakfast", label: "Breakfast", tag: "yellow" },
  { value: "lunch", label: "Lunch", tag: "green" },
  { value: "dinner", label: "Dinner", tag: "indigo" },
  { value: "snack", label: "Snack / drinks", tag: "blue" },
];

export const mealLabel = (meal) =>
  MEALS.find((m) => m.value === meal)?.label ?? meal;

export const mealTag = (meal) =>
  MEALS.find((m) => m.value === meal)?.tag ?? "silver";
