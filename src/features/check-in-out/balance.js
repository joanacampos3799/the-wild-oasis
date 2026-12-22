// Balance still to pay. amountPaid is set at check-in/checkout; restaurant
// bills charged after check-in raise totalPrice above it.
export function getBalanceDue(booking) {
  return Math.max(0, booking.totalPrice - (booking.amountPaid ?? 0));
}
