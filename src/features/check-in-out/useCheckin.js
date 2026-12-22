import { useMutation, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import { updateBooking } from "../../services/apiBookings";
import { useNavigate } from "react-router-dom";
import { invalidateBookingQueries } from "../bookings/invalidateBookingQueries";

export const useCheckin = () => {
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const { mutate: checkin, isLoading: isCheckingIn } = useMutation({
    // amountPaid: the full total (incl. any breakfast added now) is paid at check-in
    mutationFn: ({ bookingId, breakfast, amountPaid }) =>
      updateBooking(bookingId, {
        status: "checked-in",
        isPaid: true,
        amountPaid,
        checkedInAt: new Date().toISOString(),
        ...breakfast,
      }),
    onSuccess: (data) => {
      toast.success(`Booking #${data.id} successsfully checked in`);
      invalidateBookingQueries(queryClient);
      navigate("/");
    },
    onError: (err) => toast.error("There was an error checking in"),
  });
  return { isCheckingIn, checkin };
};
