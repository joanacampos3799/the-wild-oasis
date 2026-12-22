import toast from "react-hot-toast";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { updateBooking } from "../../services/apiBookings";
import { prepareBooking } from "./useCreateBooking";

// Expects { id, booking, newGuest }
async function editBookingWithGuest({ id, booking, newGuest }) {
  const prepared = await prepareBooking({
    booking,
    newGuest,
    excludeBookingId: id,
  });
  return updateBooking(id, prepared);
}

export const useEditBooking = () => {
  const queryClient = useQueryClient();

  const { mutate: edit, isLoading: isEditing } = useMutation({
    mutationFn: editBookingWithGuest,
    onSuccess: (data) => {
      toast.success(`Booking #${data.id} successfully updated`);
      queryClient.invalidateQueries({ queryKey: ["bookings"] });
      // useBooking keys by the URL param, which is a string
      queryClient.invalidateQueries({ queryKey: ["booking", String(data.id)] });
      queryClient.invalidateQueries({ queryKey: ["guests"] });
      queryClient.invalidateQueries({ queryKey: ["today-activity"] });
    },
    onError: (err) => toast.error(err.message),
  });

  return { isEditing, edit };
};
