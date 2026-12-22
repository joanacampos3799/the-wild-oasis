import { useQuery } from "@tanstack/react-query";
import { useSearchParams } from "react-router-dom";
import { getRestaurantBills } from "../../services/apiRestaurant";

export const useRestaurantBills = () => {
  const [searchParams] = useSearchParams();

  const mealParam = searchParams.get("meal");
  const meal = !mealParam || mealParam === "all" ? null : mealParam;
  const page = Number(searchParams.get("page")) || 1;

  const {
    isLoading,
    data: { data: bills, count } = {},
    error,
  } = useQuery({
    queryKey: ["restaurant-bills", meal, page],
    queryFn: () => getRestaurantBills({ meal, page }),
  });

  return { isLoading, bills, count, error };
};
