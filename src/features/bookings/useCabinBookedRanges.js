import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { getCabinBookedRanges } from "../../services/apiBookings";

// Booked date ranges of one cabin as { start, end } "yyyy-MM-dd" strings.
// excludeBookingId: leave out the booking being edited.
export const useCabinBookedRanges = (cabinId, excludeBookingId) => {
  const { isFetching, data, error } = useQuery({
    // Starts with "bookings" so any bookings invalidation refreshes it
    queryKey: ["bookings", "cabin", cabinId],
    queryFn: () => getCabinBookedRanges(cabinId),
    enabled: Boolean(cabinId),
  });

  // Memoized so it only changes when the data does (safe as an effect dependency)
  const bookedRanges = useMemo(
    () =>
      (data ?? [])
        .filter((booking) => booking.id !== excludeBookingId)
        .map((booking) => ({
          start: booking.startDate.slice(0, 10),
          end: booking.endDate.slice(0, 10),
        })),
    [data, excludeBookingId],
  );

  // isFetching (not isLoading): also true while refreshing after a cabin change
  return { isLoading: isFetching, bookedRanges, error };
};
