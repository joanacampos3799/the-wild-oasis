import toast from "react-hot-toast";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import {
  checkCabinAvailability,
  createBooking,
} from "../../services/apiBookings";
import { createGuest } from "../../services/apiGuests";

// Checks availability, then creates the guest if newGuest is given and
// returns the guestId to use. Shared by create and edit.
export async function prepareBooking({ booking, newGuest, excludeBookingId }) {
  // Check availability before creating anything, so a failed booking
  // doesn't leave an orphan guest behind
  await checkCabinAvailability({ ...booking, excludeBookingId });

  if (!newGuest) return booking;
  const guest = await createGuest(newGuest);
  return { ...booking, guestId: guest.id };
}

// Expects { booking, newGuest }. If newGuest is given, the guest is created
// first and its id is used as the booking's guestId.
async function createBookingWithGuest({ booking, newGuest }) {
  return createBooking(await prepareBooking({ booking, newGuest }));
}

export const useCreateBooking = () => {
  const queryClient = useQueryClient();

  // React Query v4: mutation loading state is `isLoading`
  const { mutate: create, isLoading: isCreating } = useMutation({
    mutationFn: createBookingWithGuest,
    onSuccess: (data) => {
      toast.success(`Booking #${data.id} successfully created`);
      queryClient.invalidateQueries({ queryKey: ["bookings"] });
      queryClient.invalidateQueries({ queryKey: ["guests"] });
      queryClient.invalidateQueries({ queryKey: ["today-activity"] });
    },
    onError: (err) => toast.error(err.message),
  });

  return { isCreating, create };
};
