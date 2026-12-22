import toast from "react-hot-toast";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { invalidateBookingQueries } from "../bookings/invalidateBookingQueries";
import { deleteRestaurantBill } from "../../services/apiRestaurant";

export const useDeleteBill = () => {
  const queryClient = useQueryClient();

  const { mutate: deleteBill, isLoading: isDeleting } = useMutation({
    mutationFn: deleteRestaurantBill,
    onSuccess: () => {
      toast.success("Bill deleted");
      // Bills and the booking's prices/paid status changed
      invalidateBookingQueries(queryClient);
    },
    onError: (err) => toast.error(err.message),
  });

  return { deleteBill, isDeleting };
};
