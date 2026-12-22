import { useQuery } from "@tanstack/react-query";
import { getBookingBills } from "../../services/apiRestaurant";

// Restaurant bills of one booking (for the invoice)
export const useBookingBills = (bookingId) => {
  const {
    isLoading,
    data: bills,
    error,
  } = useQuery({
    queryKey: ["restaurant-bills", "booking", Number(bookingId)],
    queryFn: () => getBookingBills(bookingId),
    enabled: Boolean(bookingId),
  });

  return { isLoading, bills, error };
};
