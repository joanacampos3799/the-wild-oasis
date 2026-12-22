import { PAGE_SIZE } from "../utils/constants";
import supabase from "./supabase";

const BILL_FIELDS =
  "*, bookings(id, status, hasBreakfast, cabins(name), guests(fullName, email))";

export async function getRestaurantBills({ meal, page }) {
  let query = supabase
    .from("restaurant_bills")
    .select(BILL_FIELDS, { count: "exact" })
    .order("created_at", { ascending: false });

  if (meal) query = query.eq("meal", meal);
  if (page) {
    const from = (page - 1) * PAGE_SIZE;
    query = query.range(from, from + PAGE_SIZE - 1);
  }

  const { data, error, count } = await query;
  if (error) {
    console.error(error);
    throw new Error("Restaurant bills could not be loaded");
  }
  return { data, count };
}

export async function getBookingBills(bookingId) {
  const { data, error } = await supabase
    .from("restaurant_bills")
    .select("*")
    .eq("bookingId", bookingId)
    .order("created_at");

  if (error) {
    console.error(error);
    throw new Error("Restaurant bills could not be loaded");
  }
  return data;
}

// Avoid floating point leftovers like 12.300000000000001
const roundMoney = (value) => Math.round(value * 100) / 100;

const BOOKING_PRICE_FIELDS =
  "id, status, hasBreakfast, extrasPrice, totalPrice, amountPaid";

// What a bill adds to the booking: breakfast is free when it's included
const getChargedAmount = ({ meal, amount, booking }) =>
  meal === "breakfast" && booking.hasBreakfast ? 0 : roundMoney(amount);

// Adds (or with a negative amount, removes) a charge on a booking.
// The booking is unpaid whenever what was paid no longer covers the total.
async function changeBookingCharges(booking, charge) {
  const totalPrice = roundMoney(booking.totalPrice + charge);
  const { error } = await supabase
    .from("bookings")
    .update({
      extrasPrice: roundMoney((booking.extrasPrice ?? 0) + charge),
      totalPrice,
      isPaid: (booking.amountPaid ?? 0) >= totalPrice,
    })
    .eq("id", booking.id);

  if (error) {
    console.error(error);
    throw new Error("The booking's total could not be updated");
  }
}

// Registers a bill and adds what's charged to the booking's extras and total.
// Anything charged makes the booking unpaid until checkout.
export async function addRestaurantBill({ bookingId, meal, amount, description }) {
  const { data: booking, error: bookingError } = await supabase
    .from("bookings")
    .select(BOOKING_PRICE_FIELDS)
    .eq("id", bookingId)
    .single();

  if (bookingError) {
    console.error(bookingError);
    throw new Error("Booking not found");
  }
  if (booking.status !== "checked-in")
    throw new Error("Only checked-in guests can be billed");

  const chargedAmount = getChargedAmount({ meal, amount, booking });

  const { data: bill, error } = await supabase
    .from("restaurant_bills")
    .insert([
      {
        bookingId,
        meal,
        amount: roundMoney(amount),
        chargedAmount,
        description: description?.trim() || null,
      },
    ])
    .select()
    .single();

  if (error) {
    console.error(error);
    throw new Error("Bill could not be registered");
  }

  if (chargedAmount > 0) {
    try {
      await changeBookingCharges(booking, chargedAmount);
    } catch (err) {
      // Undo the bill so it isn't recorded without being charged
      await supabase.from("restaurant_bills").delete().eq("id", bill.id);
      throw err;
    }
  }

  return bill;
}

// Removes a bill (e.g. registered by mistake) and takes it off the booking.
// Only while the guest is still checked in.
export async function deleteRestaurantBill(billId) {
  const { data: bill, error: billError } = await supabase
    .from("restaurant_bills")
    .select(`*, bookings(${BOOKING_PRICE_FIELDS})`)
    .eq("id", billId)
    .single();

  if (billError) {
    console.error(billError);
    throw new Error("Bill not found");
  }
  const { bookings: booking, ...billData } = bill;
  if (booking.status !== "checked-in")
    throw new Error("Bills can only be removed while the guest is checked in");

  const { error } = await supabase
    .from("restaurant_bills")
    .delete()
    .eq("id", billId);

  if (error) {
    console.error(error);
    throw new Error("Bill could not be deleted");
  }

  if (billData.chargedAmount > 0) {
    try {
      await changeBookingCharges(booking, -billData.chargedAmount);
    } catch (err) {
      // Put the bill back so the booking total and the bills still match
      await supabase.from("restaurant_bills").insert([billData]);
      throw err;
    }
  }
}
