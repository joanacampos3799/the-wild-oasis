import toast from "react-hot-toast";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { invalidateBookingQueries } from "./invalidateBookingQueries";
import { deleteBooking } from "../../services/apiBookings";

export const useDeleteBooking = () => {
  const queryClient = useQueryClient();

  const { isLoading: isPending, mutate: remove } = useMutation({
    mutationFn: (id) => deleteBooking(id),
    onSuccess: () => {
      toast.success("Booking successfully deleted");
      invalidateBookingQueries(queryClient);
    },
    onError: (err) => toast.error(err.message),
  });

  return { isPending, remove };
};
