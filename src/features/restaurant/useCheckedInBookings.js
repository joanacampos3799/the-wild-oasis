import { useQuery } from "@tanstack/react-query";
import { getCheckedInBookings } from "../../services/apiBookings";

export const useCheckedInBookings = () => {
  const {
    isLoading,
    data: bookings,
    error,
  } = useQuery({
    // Starts with "bookings" so booking changes (check-in/out) refresh it
    queryKey: ["bookings", "checked-in"],
    queryFn: getCheckedInBookings,
  });

  return { isLoading, bookings, error };
};
