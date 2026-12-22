import styled from "styled-components";
import { Controller, useForm } from "react-hook-form";

import Form from "../../ui/Form";
import { FormRow } from "../../ui/FormRow";
import Input from "../../ui/Input";
import Select from "../../ui/Select";
import SearchSelect from "../../ui/SearchSelect";
import Textarea from "../../ui/Textarea";
import Button from "../../ui/Button";
import Spinner from "../../ui/Spinner";

import { useCheckedInBookings } from "./useCheckedInBookings";
import { useAddBill } from "./useAddBill";
import { MEALS } from "./meals";

const Note = styled.p`
  padding: 1.2rem 1.6rem;
  margin: 1.2rem 0;
  border-radius: var(--border-radius-sm);
  background-color: var(--color-green-100);
  color: var(--color-green-700);
  font-weight: 500;
`;

function CreateBillForm({ onCloseModal }) {
  const { bookings, isLoading } = useCheckedInBookings();
  const { addBill, isAdding } = useAddBill();

  const { register, handleSubmit, watch, control, formState } = useForm({
    defaultValues: { bookingId: "", meal: "lunch", amount: "", description: "" },
  });
  const { errors } = formState;
  const [bookingId, meal] = watch(["bookingId", "meal"]);

  if (isLoading) return <Spinner />;

  const bookingOptions = bookings.map((booking) => ({
    value: booking.id,
    label: `${booking.guests.fullName} — Cabin ${booking.cabins.name} (#${booking.id})`,
  }));
  const selectedBooking = bookings.find((b) => b.id === bookingId);
  const isIncludedBreakfast =
    meal === "breakfast" && Boolean(selectedBooking?.hasBreakfast);

  function onSubmit(data) {
    addBill(
      {
        bookingId: data.bookingId,
        meal: data.meal,
        amount: Number(data.amount),
        description: data.description,
      },
      { onSuccess: () => onCloseModal?.() },
    );
  }

  return (
    <Form
      onSubmit={handleSubmit(onSubmit)}
      type={onCloseModal ? "modal" : "regular"}
    >
      <FormRow label="Guest" error={errors?.bookingId?.message}>
        {/* id is only read by FormRow for the label's htmlFor */}
        <Controller
          id="bookingId"
          name="bookingId"
          control={control}
          rules={{ required: "Please select a guest" }}
          render={({ field }) => (
            <SearchSelect
              inputId="bookingId"
              ref={field.ref}
              onBlur={field.onBlur}
              isDisabled={isAdding}
              placeholder="Search checked-in guests..."
              noOptionsMessage={() => "No checked-in guests found"}
              options={bookingOptions}
              value={bookingOptions.find((o) => o.value === field.value) ?? null}
              onChange={(option) => field.onChange(option?.value ?? "")}
            />
          )}
        />
      </FormRow>

      <FormRow label="Meal" error={errors?.meal?.message}>
        <Select
          id="meal"
          options={MEALS}
          disabled={isAdding}
          {...register("meal", { required: "Please select a meal" })}
        />
      </FormRow>

      <FormRow label="Amount" error={errors?.amount?.message}>
        <Input
          type="number"
          id="amount"
          step="0.01"
          min={0}
          disabled={isAdding}
          {...register("amount", {
            required: "This field is required",
            min: { value: 0, message: "Amount can't be negative" },
          })}
        />
      </FormRow>

      <FormRow label="Description" error={errors?.description?.message}>
        <Textarea
          id="description"
          placeholder="e.g. 2x menu of the day, 1 bottle of wine"
          disabled={isAdding}
          {...register("description")}
        />
      </FormRow>

      {isIncludedBreakfast && (
        <Note>
          Breakfast is included in this booking: the bill is recorded but not
          charged to the guest.
        </Note>
      )}

      <FormRow>
        <Button
          variation="secondary"
          type="reset"
          onClick={() => onCloseModal?.()}
        >
          Cancel
        </Button>
        <Button disabled={isAdding}>Register bill</Button>
      </FormRow>
    </Form>
  );
}

export default CreateBillForm;
