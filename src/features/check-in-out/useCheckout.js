import { useMutation, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import { checkoutBooking } from "../../services/apiBookings";

// Marks the booking checked out, records the time and that the balance was paid
export const useCheckout = () => {
  const queryClient = useQueryClient();

  const { mutate: checkout, isLoading: isCheckingOut } = useMutation({
    mutationFn: checkoutBooking,
    onSuccess: (data) => {
      toast.success(`Booking #${data.id} successfully checked out`);
      queryClient.invalidateQueries({ type: "active" });
      // Bills of this guest now show as paid
      queryClient.invalidateQueries({ queryKey: ["restaurant-bills"] });
    },
    onError: (err) => toast.error(err.message),
  });
  return { isCheckingOut, checkout };
};
