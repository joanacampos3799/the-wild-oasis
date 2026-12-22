import toast from "react-hot-toast";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { invalidateBookingQueries } from "./invalidateBookingQueries";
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
      invalidateBookingQueries(queryClient);
      queryClient.invalidateQueries({ queryKey: ["guests"] });
    },
    onError: (err) => toast.error(err.message),
  });

  return { isEditing, edit };
};
