import toast from "react-hot-toast";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { deleteRestaurantBill } from "../../services/apiRestaurant";

export const useDeleteBill = () => {
  const queryClient = useQueryClient();

  const { mutate: deleteBill, isLoading: isDeleting } = useMutation({
    mutationFn: deleteRestaurantBill,
    onSuccess: () => {
      toast.success("Bill deleted");
      queryClient.invalidateQueries({ queryKey: ["restaurant-bills"] });
      queryClient.invalidateQueries({ queryKey: ["bookings"] });
      queryClient.invalidateQueries({ queryKey: ["booking"] });
    },
    onError: (err) => toast.error(err.message),
  });

  return { deleteBill, isDeleting };
};
