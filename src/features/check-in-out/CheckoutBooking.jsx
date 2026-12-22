import { useEffect, useState } from "react";
import styled from "styled-components";
import { HiOutlinePrinter } from "react-icons/hi2";

import Row from "../../ui/Row";
import Heading from "../../ui/Heading";
import ButtonGroup from "../../ui/ButtonGroup";
import Button from "../../ui/Button";
import ButtonText from "../../ui/ButtonText";
import Checkbox from "../../ui/Checkbox";
import Spinner from "../../ui/Spinner";
import Empty from "../../ui/Empty";
import Tag from "../../ui/Tag";
import PrintArea from "../../ui/PrintArea";

import { useMoveBack } from "../../hooks/useMoveBack";
import { useBooking } from "../bookings/useBooking";
import { useBookingBills } from "../restaurant/useBookingBills";
import { useCheckout } from "./useCheckout";
import Invoice from "./Invoice";
import { getBalanceDue } from "./balance";
import { formatCurrency } from "../../utils/helpers";

const HeadingGroup = styled.div`
  display: flex;
  gap: 2.4rem;
  align-items: center;
`;

const Box = styled.div`
  background-color: var(--color-grey-0);
  border: 1px solid var(--color-grey-100);
  border-radius: var(--border-radius-md);
  padding: 2.4rem 4rem;
`;

const PrintButton = styled(Button)`
  display: flex;
  align-items: center;
  gap: 0.8rem;

  & svg {
    width: 2rem;
    height: 2rem;
  }
`;

const statusToTagName = {
  unconfirmed: "blue",
  "checked-in": "green",
  "checked-out": "silver",
};

// Checkout + invoice page. For checked-out bookings it just shows the invoice.
function CheckoutBooking() {
  const moveBack = useMoveBack();
  const { booking, isLoading: isLoadingBooking } = useBooking();
  const { bills, isLoading: isLoadingBills } = useBookingBills(booking?.id);
  const { checkout, isCheckingOut } = useCheckout();

  const [confirmPaid, setConfirmPaid] = useState(false);
  // Reset if the balance changes (e.g. a bill was added meanwhile)
  const balanceDue = booking ? getBalanceDue(booking) : 0;
  useEffect(() => setConfirmPaid(false), [balanceDue]);

  if (isLoadingBooking || isLoadingBills)
    return <Spinner />;
  if (!booking) return <Empty resource="booking" />;

  const { id, status, guests } = booking;
  const isCheckedIn = status === "checked-in";
  const canCheckout = isCheckedIn && (balanceDue === 0 || confirmPaid);

  const invoice = (
    <Invoice booking={booking} bills={bills ?? []} />
  );

  return (
    <>
      <Row type="horizontal">
        <HeadingGroup>
          <Heading as="h1">
            {isCheckedIn ? `Check out booking #${id}` : `Invoice #${id}`}
          </Heading>
          <Tag type={statusToTagName[status]}>{status.replace("-", " ")}</Tag>
        </HeadingGroup>
        <ButtonText onClick={moveBack}>&larr; Back</ButtonText>
      </Row>

      {invoice}
      <PrintArea>{invoice}</PrintArea>

      {isCheckedIn && balanceDue > 0 && (
        <Box>
          <Checkbox
            id="confirm-paid"
            checked={confirmPaid}
            onChange={() => setConfirmPaid(true)}
            // Once confirmed it locks, like on the check-in page
            disabled={confirmPaid || isCheckingOut}
          >
            I confirm that {guests.fullName} has paid the balance of{" "}
            {formatCurrency(balanceDue)}
          </Checkbox>
        </Box>
      )}

      <ButtonGroup>
        <PrintButton variation="secondary" onClick={() => window.print()}>
          <HiOutlinePrinter /> Print / Save as PDF
        </PrintButton>
        {isCheckedIn && (
          <Button
            onClick={() => checkout({ id, expectedTotal: booking.totalPrice })}
            disabled={!canCheckout || isCheckingOut}
          >
            Check out booking #{id}
          </Button>
        )}
        <Button variation="secondary" onClick={moveBack}>
          Back
        </Button>
      </ButtonGroup>
    </>
  );
}

export default CheckoutBooking;
