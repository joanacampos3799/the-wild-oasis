import styled from "styled-components";
import { Controller, useForm } from "react-hook-form";
import { useEffect, useState } from "react";
import { format, parseISO, startOfToday } from "date-fns";

import Form from "../../ui/Form";
import { FormRow } from "../../ui/FormRow";
import Input from "../../ui/Input";
import Select from "../../ui/Select";
import CreatableSearchSelect from "../../ui/CreatableSearchSelect";
import Textarea from "../../ui/Textarea";
import Checkbox from "../../ui/Checkbox";
import Button from "../../ui/Button";
import Spinner from "../../ui/Spinner";
import DateRangeCalendar from "../../ui/DateRangeCalendar";

import { useCabins } from "../cabins/useCabins";
import { useSettings } from "../settings/useSettings";
import { useGuests } from "./useGuests";
import { useCreateBooking } from "./useCreateBooking";
import { useEditBooking } from "./useEditBooking";
import { useCabinBookedRanges } from "./useCabinBookedRanges";
import {
  isDayDisabledForCheckIn,
  isDayDisabledForCheckOut,
  overlapsBookedRanges,
} from "./bookedDates";
import { formatCurrency, subtractDates } from "../../utils/helpers";

const NEW_GUEST = "new";
const NEW_GUEST_OPTION = { value: NEW_GUEST, label: "+ New guest" };

const Summary = styled.div`
  padding: 1.6rem 0;
  border-bottom: 1px solid var(--color-grey-100);
  color: var(--color-grey-600);

  & strong {
    color: var(--color-grey-700);
  }
`;

const DatesInput = styled(Input)`
  cursor: pointer;
  caret-color: transparent;
`;

// Form dates are "yyyy-MM-dd"; store them like the existing data (midnight, no timezone)
const toDbDate = (dateStr) => `${dateStr}T00:00:00.000`;

const formatDay = (dateStr) => format(parseISO(dateStr), "MMM dd, yyyy");

function formatRange(startDate, endDate) {
  if (!startDate) return "";
  if (!endDate) return `${formatDay(startDate)} → select check-out`;
  return `${formatDay(startDate)} → ${formatDay(endDate)}`;
}

// Form values for a booking from the DB (edit mode)
function bookingToFormValues(booking) {
  return {
    cabinId: booking.cabinId,
    guestId: booking.guestId,
    startDate: booking.startDate.slice(0, 10),
    endDate: booking.endDate.slice(0, 10),
    numGuests: booking.numGuests,
    hasBreakfast: booking.hasBreakfast,
    isPaid: booking.isPaid,
    observations: booking.observations ?? "",
  };
}

const EMPTY_VALUES = {
  cabinId: "",
  guestId: "",
  startDate: "",
  endDate: "",
  numGuests: 1,
  hasBreakfast: false,
  isPaid: false,
  observations: "",
};

function CreateBookingForm({ bookingToEdit, onCloseModal }) {
  const editId = bookingToEdit?.id;
  const isEditSession = Boolean(editId);
  const originalStartDate = bookingToEdit?.startDate?.slice(0, 10);

  const { cabins, isLoading: isLoadingCabins } = useCabins();
  const { guests, isLoading: isLoadingGuests } = useGuests();
  const { settings, isLoading: isLoadingSettings } = useSettings();
  const { create, isCreating } = useCreateBooking();
  const { edit, isEditing } = useEditBooking();
  const isWorking = isCreating || isEditing;

  const [isCalendarOpen, setIsCalendarOpen] = useState(false);
  const [guestSearch, setGuestSearch] = useState("");

  const {
    register,
    handleSubmit,
    reset,
    watch,
    setValue,
    trigger,
    control,
    formState,
  } = useForm({
      defaultValues: isEditSession
        ? bookingToFormValues(bookingToEdit)
        : EMPTY_VALUES,
    });
  const { errors } = formState;

  // Live values for validation, the calendar and the price summary
  const [
    cabinId,
    guestId,
    newGuestName,
    startDate,
    endDate,
    numGuests,
    hasBreakfast,
  ] = watch([
    "cabinId",
    "guestId",
    "fullName",
    "startDate",
    "endDate",
    "numGuests",
    "hasBreakfast",
  ]);

  // Other bookings of the selected cabin, to block their dates
  const { bookedRanges, isLoading: isLoadingBookedRanges } =
    useCabinBookedRanges(Number(cabinId) || null, editId);

  const hasCabin = Boolean(cabinId);
  const datesClash =
    Boolean(startDate && endDate) &&
    overlapsBookedRanges(startDate, endDate, bookedRanges);

  // When the cabin (or its bookings) changes with dates already picked,
  // re-check them right away instead of only when saving
  useEffect(() => {
    if (endDate && !isLoadingBookedRanges) trigger("endDate");
    // eslint-disable-next-line react-hooks/exhaustive-deps -- only on cabin/bookings change
  }, [bookedRanges, isLoadingBookedRanges, trigger]);

  // Dates can only be picked once a cabin is chosen (so its booked days show)
  useEffect(() => {
    if (!hasCabin) setIsCalendarOpen(false);
  }, [hasCabin]);

  if (isLoadingCabins || isLoadingGuests || isLoadingSettings)
    return <Spinner />;

  const today = format(new Date(), "yyyy-MM-dd");
  const {
    minBookingLength,
    maxBookingLength,
    maxGuestPerBooking,
    breakfastPrice,
  } = settings;

  const isNewGuest = guestId === NEW_GUEST;
  const selectedCabin = cabins.find((cabin) => cabin.id === Number(cabinId));
  const numNights =
    startDate && endDate ? subtractDates(endDate, startDate) : 0;

  const cabinPrice = selectedCabin
    ? numNights * (selectedCabin.regularPrice - selectedCabin.discount)
    : 0;
  const extrasPrice = hasBreakfast
    ? numNights * breakfastPrice * Number(numGuests)
    : 0;
  const totalPrice = cabinPrice + extrasPrice;

  const maxGuests = Math.min(
    maxGuestPerBooking,
    selectedCabin?.maxCapacity ?? maxGuestPerBooking,
  );

  // While picking the check-out (check-in chosen, no check-out yet) different
  // days are allowed than while picking the check-in
  const isPickingCheckOut = Boolean(startDate) && !endDate;
  function isDayDisabled(date) {
    const day = format(date, "yyyy-MM-dd");
    return isPickingCheckOut
      ? isDayDisabledForCheckOut(day, startDate, bookedRanges, minBookingLength)
      : isDayDisabledForCheckIn(day, bookedRanges, minBookingLength);
  }

  function onSubmit(data) {
    const booking = {
      cabinId: Number(data.cabinId),
      // A new guest's id is filled in once the guest is created
      guestId: isNewGuest ? null : Number(data.guestId),
      startDate: toDbDate(data.startDate),
      endDate: toDbDate(data.endDate),
      numNights,
      numGuests: Number(data.numGuests),
      cabinPrice,
      extrasPrice,
      totalPrice,
      hasBreakfast: data.hasBreakfast,
      isPaid: data.isPaid,
      amountPaid: data.isPaid ? totalPrice : 0,
      observations: data.observations,
    };

    const countryCode = data.countryCode?.trim().toLowerCase();
    const newGuest = isNewGuest
      ? {
          fullName: data.fullName.trim(),
          email: data.email.trim(),
          nationality: data.nationality.trim(),
          nationalID: data.nationalID.trim(),
          countryFlag: countryCode
            ? `https://flagcdn.com/${countryCode}.svg`
            : null,
        }
      : null;

    const options = {
      onSuccess: () => {
        reset();
        onCloseModal?.();
      },
    };

    if (isEditSession) edit({ id: editId, booking, newGuest }, options);
    else create({ booking: { ...booking, status: "unconfirmed" }, newGuest }, options);
  }

  const cabinOptions = [
    { value: "", label: "Select a cabin...", disabled: true },
    ...cabins.map((cabin) => ({
      value: cabin.id,
      label: `${cabin.name} (up to ${cabin.maxCapacity} guests)`,
    })),
  ];
  const guestOptions = guests.map((guest) => ({
    value: guest.id,
    label: `${guest.fullName} (${guest.email})`,
  }));

  return (
    <Form
      onSubmit={handleSubmit(onSubmit)}
      type={onCloseModal ? "modal" : "regular"}
    >
      <FormRow label="Cabin" error={errors?.cabinId?.message}>
        <Select
          id="cabinId"
          options={cabinOptions}
          disabled={isWorking}
          {...register("cabinId", { required: "Please select a cabin" })}
        />
      </FormRow>

      <FormRow label="Guest" error={errors?.guestId?.message}>
        {/* id is only read by FormRow for the label's htmlFor */}
        <Controller
          id="guestId"
          name="guestId"
          control={control}
          rules={{ required: "Please select or add a guest" }}
          render={({ field }) => (
            <CreatableSearchSelect
              inputId="guestId"
              ref={field.ref}
              onBlur={field.onBlur}
              isClearable
              isDisabled={isWorking}
              placeholder="Type a name or email to search..."
              // Guests only show up once something is typed; "+ New guest"
              // (or "+ Add ..." while typing) is always available
              options={guestSearch.trim() ? guestOptions : [NEW_GUEST_OPTION]}
              onInputChange={(value) => setGuestSearch(value)}
              isValidNewOption={(input) => input.trim().length > 0}
              createOptionPosition="first"
              value={
                field.value === NEW_GUEST
                  ? {
                      value: NEW_GUEST,
                      label: `New guest: ${newGuestName || "..."}`,
                    }
                  : guestOptions.find((o) => o.value === field.value) ?? null
              }
              onChange={(option) => field.onChange(option?.value ?? "")}
              onCreateOption={(inputValue) => {
                setValue("fullName", inputValue.trim());
                field.onChange(NEW_GUEST);
              }}
              formatCreateLabel={(inputValue) =>
                `+ Add "${inputValue}" as a new guest`
              }
            />
          )}
        />
      </FormRow>

      {isNewGuest && (
        <>
          <FormRow label="Full name" error={errors?.fullName?.message}>
            <Input
              type="text"
              id="fullName"
              disabled={isWorking}
              {...register("fullName", {
                required: "This field is required",
              })}
            />
          </FormRow>
          <FormRow label="Email" error={errors?.email?.message}>
            <Input
              type="email"
              id="email"
              disabled={isWorking}
              {...register("email", {
                required: "This field is required",
                pattern: {
                  value: /\S+@\S+\.\S+/,
                  message: "Please provide a valid email address",
                },
              })}
            />
          </FormRow>
          <FormRow label="Nationality" error={errors?.nationality?.message}>
            <Input
              type="text"
              id="nationality"
              disabled={isWorking}
              {...register("nationality", {
                required: "This field is required",
              })}
            />
          </FormRow>
          <FormRow
            label="Country code (e.g. pt)"
            error={errors?.countryCode?.message}
          >
            <Input
              type="text"
              id="countryCode"
              maxLength={2}
              disabled={isWorking}
              {...register("countryCode", {
                pattern: {
                  value: /^[a-zA-Z]{2}$/,
                  message: "Use a 2-letter country code",
                },
              })}
            />
          </FormRow>
          <FormRow label="National ID" error={errors?.nationalID?.message}>
            <Input
              type="text"
              id="nationalID"
              disabled={isWorking}
              {...register("nationalID", {
                required: "This field is required",
              })}
            />
          </FormRow>
        </>
      )}

      {/* One range picker drives both startDate and endDate ("yyyy-MM-dd") */}
      <FormRow label="Dates" error={errors?.endDate?.message}>
        <Controller
          id="dates"
          name="endDate"
          control={control}
          rules={{
            required: "Please select check-in and check-out dates",
            validate: (value, { startDate }) => {
              if (!startDate) return "Please select a check-in date";
              // An edited booking may keep a check-in that is already past
              if (startDate < today && startDate !== originalStartDate)
                return "Check-in date can't be in the past";
              const nights = subtractDates(value, startDate);
              if (nights < minBookingLength)
                return `Minimum stay is ${minBookingLength} nights`;
              if (nights > maxBookingLength)
                return `Maximum stay is ${maxBookingLength} nights`;
              if (overlapsBookedRanges(startDate, value, bookedRanges))
                return "This cabin is already booked for some of these dates";
              return true;
            },
          }}
          render={({ field }) => (
            <DatesInput
              id="dates"
              ref={field.ref}
              readOnly
              disabled={isWorking || !hasCabin}
              placeholder={
                hasCabin
                  ? "Select check-in and check-out dates"
                  : "Select a cabin first"
              }
              value={formatRange(startDate, endDate)}
              onClick={() => setIsCalendarOpen((open) => !open)}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault(); // Enter would submit the form
                  setIsCalendarOpen((open) => !open);
                }
              }}
              onBlur={field.onBlur}
            />
          )}
        />
      </FormRow>

      {isCalendarOpen && (
        <DateRangeCalendar
          selected={{
            from: startDate ? parseISO(startDate) : undefined,
            to: endDate ? parseISO(endDate) : undefined,
          }}
          onSelect={(range) => {
            const from = range?.from ? format(range.from, "yyyy-MM-dd") : "";
            const to =
              range?.from && range?.to && range.to > range.from
                ? format(range.to, "yyyy-MM-dd")
                : "";
            setValue("startDate", from);
            setValue("endDate", to, { shouldValidate: Boolean(to) });
            if (to) setIsCalendarOpen(false);
          }}
          defaultMonth={startDate ? parseISO(startDate) : new Date()}
          startMonth={new Date()}
          disabled={[{ before: startOfToday() }, isDayDisabled]}
          min={minBookingLength}
          max={maxBookingLength}
          resetOnSelect
        />
      )}

      <FormRow label="Number of guests" error={errors?.numGuests?.message}>
        <Input
          type="number"
          id="numGuests"
          min={1}
          max={maxGuests}
          disabled={isWorking}
          {...register("numGuests", {
            required: "This field is required",
            min: { value: 1, message: "At least 1 guest is required" },
            validate: (value) =>
              Number(value) <= maxGuests ||
              `Maximum ${maxGuests} guests ${
                selectedCabin ? "for this cabin" : "per booking"
              }`,
          })}
        />
      </FormRow>

      <FormRow label="Observations" error={errors?.observations?.message}>
        <Textarea
          id="observations"
          disabled={isWorking}
          {...register("observations")}
        />
      </FormRow>

      <FormRow>
        <Controller
          name="hasBreakfast"
          control={control}
          render={({ field }) => (
            <Checkbox
              id="hasBreakfast"
              checked={field.value}
              onChange={(e) => field.onChange(e.target.checked)}
              disabled={isWorking}
            >
              Include breakfast ({formatCurrency(breakfastPrice)} per guest
              per night)
            </Checkbox>
          )}
        />
      </FormRow>

      <FormRow>
        <Controller
          name="isPaid"
          control={control}
          render={({ field }) => (
            <Checkbox
              id="isPaid"
              checked={field.value}
              onChange={(e) => field.onChange(e.target.checked)}
              disabled={isWorking}
            >
              Already paid
            </Checkbox>
          )}
        />
      </FormRow>

      {selectedCabin && numNights > 0 && (
        <Summary>
          {numNights} night{numNights > 1 ? "s" : ""} &mdash; cabin{" "}
          {formatCurrency(cabinPrice)}
          {hasBreakfast && <> + breakfast {formatCurrency(extrasPrice)}</>} ={" "}
          <strong>{formatCurrency(totalPrice)}</strong>
        </Summary>
      )}

      <FormRow>
        <Button
          variation="secondary"
          type="reset"
          onClick={() => onCloseModal?.()}
        >
          Cancel
        </Button>
        <Button disabled={isWorking || isLoadingBookedRanges || datesClash}>
          {isEditSession ? "Save changes" : "Create booking"}
        </Button>
      </FormRow>
    </Form>
  );
}

export default CreateBookingForm;
