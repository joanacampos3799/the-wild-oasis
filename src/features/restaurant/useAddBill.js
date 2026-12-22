import toast from "react-hot-toast";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { addRestaurantBill } from "../../services/apiRestaurant";

export const useAddBill = () => {
  const queryClient = useQueryClient();

  const { mutate: addBill, isLoading: isAdding } = useMutation({
    mutationFn: addRestaurantBill,
    onSuccess: (bill) => {
      toast.success(
        bill.chargedAmount > 0
          ? "Bill registered and added to the guest's booking"
          : "Bill registered (breakfast included, not charged)",
      );
      queryClient.invalidateQueries({ queryKey: ["restaurant-bills"] });
      // Booking prices and isPaid changed
      queryClient.invalidateQueries({ queryKey: ["bookings"] });
      queryClient.invalidateQueries({ queryKey: ["booking"] });
    },
    onError: (err) => toast.error(err.message),
  });

  return { addBill, isAdding };
};
