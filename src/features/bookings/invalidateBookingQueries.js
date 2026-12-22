// Everything that shows booking data. Call after any change to a booking.
//
// invalidateQueries marks ALL matching queries stale: the ones on screen
// refetch now, the others (e.g. the bookings list while on the check-in page)
// refetch as soon as they're shown again. Don't pass { type: "active" }:
// it skips the off-screen ones, which then serve old cached data.
const BOOKING_QUERY_KEYS = [
  ["bookings"], // list, dashboard "recent bookings", cabin availability, checked-in guests
  ["booking"], // booking detail / check-in / checkout pages
  ["stays"], // dashboard stats
  ["today-activity"], // dashboard today's arrivals/departures
  ["restaurant-bills"], // bill status (on room bill / paid) and invoices
];

export function invalidateBookingQueries(queryClient) {
  return Promise.all(
    BOOKING_QUERY_KEYS.map((queryKey) =>
      queryClient.invalidateQueries({ queryKey }),
    ),
  );
}
