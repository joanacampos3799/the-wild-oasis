import { useMutation, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import { checkoutBooking } from "../../services/apiBookings";
import { invalidateBookingQueries } from "../bookings/invalidateBookingQueries";

// Marks the booking checked out, records the time and that the balance was paid
export const useCheckout = () => {
  const queryClient = useQueryClient();

  const { mutate: checkout, isLoading: isCheckingOut } = useMutation({
    mutationFn: checkoutBooking,
    onSuccess: (data) => {
      toast.success(`Booking #${data.id} successfully checked out`);
      invalidateBookingQueries(queryClient);
    },
    onError: (err) => toast.error(err.message),
  });
  return { isCheckingOut, checkout };
};
