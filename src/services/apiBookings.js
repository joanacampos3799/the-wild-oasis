import { PAGE_SIZE } from "../utils/constants";
import { getToday } from "../utils/helpers";
import supabase from "./supabase";

export async function getBookings({ filter, sortBy, page }) {
  let query = supabase
    .from("bookings")
    .select("*, cabins(name), guests(fullName, email)", { count: "exact" });
  if (filter) {
    query = query[filter.method || "eq"](filter.field, filter.value);
  }
  if (sortBy)
    query = query.order(sortBy.field, {
      ascending: sortBy.direction === "asc",
    });

  if (page) {
    const from = (page - 1) * PAGE_SIZE;
    const to = from + PAGE_SIZE - 1;
    query = query.range(from, to);
  }
  const { data, error, count } = await query;
  if (error) {
    console.error(error);
    throw new Error("Bookings could not be loaded");
  }

  return { data, count };
}

export async function getBooking(id) {
  const { data, error } = await supabase
    .from("bookings")
    .select("*, cabins(*), guests(*)")
    .eq("id", id)
    .single();

  if (error) {
    console.error(error);
    throw new Error("Booking not found");
  }

  return data;
}

// Returns all BOOKINGS that are were created after the given date. Useful to get bookings created in the last 30 days, for example.
export async function getBookingsAfterDate(date) {
  const { data, error } = await supabase
    .from("bookings")
    .select("created_at, totalPrice, extrasPrice")
    .gte("created_at", date)
    .lte("created_at", getToday({ end: true }));

  if (error) {
    console.error(error);
    throw new Error("Bookings could not get loaded");
  }

  return data;
}

// Returns all STAYS that are were created after the given date
export async function getStaysAfterDate(date) {
  const { data, error } = await supabase
    .from("bookings")
    // .select('*')
    .select("*, guests(fullName)")
    .gte("startDate", date)
    .lte("startDate", getToday());

  if (error) {
    console.error(error);
    throw new Error("Bookings could not get loaded");
  }

  return data;
}

// Activity means that there is a check in or a check out today
export async function getStaysTodayActivity() {
  const { data, error } = await supabase
    .from("bookings")
    .select("*, guests(fullName, nationality, countryFlag)")
    .or(
      `and(status.eq.unconfirmed,startDate.eq.${getToday()}),and(status.eq.checked-in,endDate.eq.${getToday()})`,
    )
    .order("created_at");

  // Equivalent to this. But by querying this, we only download the data we actually need, otherwise we would need ALL bookings ever created
  // (stay.status === 'unconfirmed' && isToday(new Date(stay.startDate))) ||
  // (stay.status === 'checked-in' && isToday(new Date(stay.endDate)))

  if (error) {
    console.error(error);
    throw new Error("Bookings could not get loaded");
  }
  return data;
}

// Upcoming/current (not checked-out) bookings of a cabin, to block their dates in the calendar
export async function getCabinBookedRanges(cabinId) {
  const { data, error } = await supabase
    .from("bookings")
    .select("id, startDate, endDate")
    .eq("cabinId", cabinId)
    .neq("status", "checked-out")
    .gte("endDate", getToday())
    .order("startDate");

  if (error) {
    console.error(error);
    throw new Error("Cabin bookings could not be loaded");
  }
  return data;
}

// Throws if the cabin already has a (not checked-out) booking overlapping the given dates.
// excludeBookingId: the booking being edited, so it doesn't conflict with itself.
export async function checkCabinAvailability({
  cabinId,
  startDate,
  endDate,
  excludeBookingId,
}) {
  let query = supabase
    .from("bookings")
    .select("id")
    .eq("cabinId", cabinId)
    .neq("status", "checked-out")
    .lt("startDate", endDate)
    .gt("endDate", startDate);
  if (excludeBookingId) query = query.neq("id", excludeBookingId);

  const { data, error } = await query;

  if (error) {
    console.error(error);
    throw new Error("Cabin availability could not be checked");
  }
  if (data.length > 0)
    throw new Error("This cabin is already booked for the selected dates");
}

export async function createBooking(newBooking) {
  const { data, error } = await supabase
    .from("bookings")
    .insert([newBooking])
    .select()
    .single();

  if (error) {
    console.error(error);
    throw new Error("Booking could not be created");
  }
  return data;
}

export async function updateBooking(id, obj) {
  const { data, error } = await supabase
    .from("bookings")
    .update(obj)
    .eq("id", id)
    .select()
    .single();

  if (error) {
    console.error(error);
    throw new Error("Booking could not be updated");
  }
  return data;
}

// Guests currently staying, e.g. to charge restaurant bills to
export async function getCheckedInBookings() {
  const { data, error } = await supabase
    .from("bookings")
    .select("id, hasBreakfast, cabins(name), guests(fullName, email)")
    .eq("status", "checked-in")
    .order("startDate");

  if (error) {
    console.error(error);
    throw new Error("Checked-in bookings could not be loaded");
  }
  return data;
}

// Checks a guest out: records the time and that the full balance was paid.
// expectedTotal: the total the guest was shown and paid. If a bill was added
// in the meantime, checkout stops so the new balance can be collected.
export async function checkoutBooking({ id, expectedTotal }) {
  const { data, error } = await supabase
    .from("bookings")
    .update({
      status: "checked-out",
      checkedOutAt: new Date().toISOString(),
      amountPaid: expectedTotal,
      isPaid: true,
    })
    .eq("id", id)
    .eq("status", "checked-in")
    .eq("totalPrice", expectedTotal)
    .select()
    .maybeSingle();

  if (error) {
    console.error(error);
    throw new Error("Booking could not be checked out");
  }
  // No row matched: already checked out, or the total changed meanwhile
  if (!data)
    throw new Error(
      "The booking changed (new bill or already checked out). Please review it and try again.",
    );
  return data;
}

export async function deleteBooking(id) {
  // REMEMBER RLS POLICIES
  const { data, error } = await supabase.from("bookings").delete().eq("id", id);

  if (error) {
    console.error(error);
    throw new Error("Booking could not be deleted");
  }
  return data;
}
