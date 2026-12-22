import styled from "styled-components";
import { format } from "date-fns";

import { formatCurrency } from "../../utils/helpers";
import { mealLabel } from "../restaurant/meals";
import { getBalanceDue } from "./balance";

const StyledInvoice = styled.article`
  background-color: var(--color-grey-0);
  border: 1px solid var(--color-grey-100);
  border-radius: var(--border-radius-md);
  padding: 4rem 4.8rem;
  color: var(--color-grey-700);
  font-size: 1.4rem;
`;

const Top = styled.header`
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  padding-bottom: 2.4rem;
  border-bottom: 2px solid var(--color-brand-600);

  & img {
    height: 6.4rem;
  }

  & h2 {
    font-size: 2.8rem;
    font-weight: 600;
    color: var(--color-brand-600);
    text-align: right;
  }
`;

const Muted = styled.p`
  color: var(--color-grey-500);
  font-size: 1.3rem;
`;

const Columns = styled.section`
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 3.2rem;
  padding: 2.4rem 0;

  & h3 {
    font-size: 1.2rem;
    text-transform: uppercase;
    letter-spacing: 0.4px;
    color: var(--color-grey-500);
    margin-bottom: 0.8rem;
  }

  & strong {
    font-weight: 600;
  }
`;

const Lines = styled.table`
  width: 100%;
  border-collapse: collapse;

  & th {
    text-align: left;
    font-size: 1.2rem;
    text-transform: uppercase;
    letter-spacing: 0.4px;
    color: var(--color-grey-600);
    background-color: var(--color-grey-50);
    padding: 1rem 1.2rem;
  }

  & td {
    padding: 1rem 1.2rem;
    border-bottom: 1px solid var(--color-grey-100);
    vertical-align: top;
  }

  & th:last-child,
  & td:last-child {
    text-align: right;
    font-family: "Sono";
    white-space: nowrap;
  }
`;

const Totals = styled.dl`
  margin: 2.4rem 0 0 auto;
  width: 32rem;
  display: grid;
  grid-template-columns: 1fr auto;
  row-gap: 0.8rem;

  & dd {
    text-align: right;
    font-family: "Sono";
  }

  & .total {
    font-size: 1.6rem;
    font-weight: 600;
    padding-top: 0.8rem;
    border-top: 1px solid var(--color-grey-200);
  }

  & .due {
    font-size: 1.8rem;
    font-weight: 700;
    color: ${(props) =>
      props.$hasBalance ? "var(--color-red-700)" : "var(--color-green-700)"};
  }
`;

const Footer = styled.footer`
  margin-top: 4rem;
  padding-top: 1.6rem;
  border-top: 1px solid var(--color-grey-100);
  text-align: center;
  color: var(--color-grey-500);
  font-size: 1.2rem;
`;

const formatDateTime = (date) =>
  date ? format(new Date(date), "MMM dd yyyy, HH:mm") : "—";

// Printable invoice for a booking and its restaurant bills
function Invoice({ booking, bills }) {
  const {
    id,
    numNights,
    numGuests,
    cabinPrice,
    extrasPrice,
    totalPrice,
    hasBreakfast,
    startDate,
    endDate,
    checkedInAt,
    checkedOutAt,
    guests: guest,
    cabins: cabin,
  } = booking;

  const restaurantTotal = bills.reduce((sum, b) => sum + b.chargedAmount, 0);
  // extrasPrice = breakfast (booked or added at check-in) + restaurant charges
  const breakfastTotal = Math.max(0, (extrasPrice ?? 0) - restaurantTotal);
  const balanceDue = getBalanceDue(booking);
  const amountPaid = totalPrice - balanceDue;

  return (
    <StyledInvoice>
      <Top>
        <div>
          <img src="/logo-light.png" alt="The Wild Oasis" />
          <Muted>The Wild Oasis</Muted>
        </div>
        <div>
          <h2>Invoice</h2>
          <Muted>No. INV-{String(id).padStart(6, "0")}</Muted>
          <Muted>
            Issued {format(checkedOutAt ? new Date(checkedOutAt) : new Date(), "MMM dd yyyy")}
          </Muted>
        </div>
      </Top>

      <Columns>
        <div>
          <h3>Billed to</h3>
          <p>
            <strong>{guest.fullName}</strong>
          </p>
          <p>{guest.email}</p>
          {guest.nationality && <p>{guest.nationality}</p>}
          {guest.nationalID && <p>National ID {guest.nationalID}</p>}
        </div>
        <div>
          <h3>Stay</h3>
          <p>
            <strong>Cabin {cabin.name}</strong> &middot; {numGuests} guest
            {numGuests > 1 ? "s" : ""}
          </p>
          <p>
            {format(new Date(startDate), "MMM dd yyyy")} &rarr;{" "}
            {format(new Date(endDate), "MMM dd yyyy")} ({numNights} nights)
          </p>
          <p>Checked in: {formatDateTime(checkedInAt)}</p>
          <p>Checked out: {formatDateTime(checkedOutAt)}</p>
        </div>
      </Columns>

      <Lines>
        <thead>
          <tr>
            <th>Description</th>
            <th>Details</th>
            <th>Amount</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>Cabin {cabin.name}</td>
            <td>
              {numNights} nights &times;{" "}
              {formatCurrency(cabinPrice / numNights)}
            </td>
            <td>{formatCurrency(cabinPrice)}</td>
          </tr>
          {hasBreakfast && (
            <tr>
              <td>Breakfast package</td>
              <td>
                {numGuests} guest{numGuests > 1 ? "s" : ""} &times; {numNights}{" "}
                nights
              </td>
              <td>{formatCurrency(breakfastTotal)}</td>
            </tr>
          )}
          {bills.map((bill) => (
            <tr key={bill.id}>
              <td>Restaurant &mdash; {mealLabel(bill.meal)}</td>
              <td>
                {formatDateTime(bill.created_at)}
                {bill.description && <Muted>{bill.description}</Muted>}
              </td>
              <td>
                {bill.chargedAmount === 0 && bill.amount > 0
                  ? "Included"
                  : formatCurrency(bill.chargedAmount)}
              </td>
            </tr>
          ))}
        </tbody>
      </Lines>

      <Totals $hasBalance={balanceDue > 0}>
        <dt>Stay</dt>
        <dd>{formatCurrency(cabinPrice + breakfastTotal)}</dd>
        <dt>Restaurant</dt>
        <dd>{formatCurrency(restaurantTotal)}</dd>
        <dt className="total">Total</dt>
        <dd className="total">{formatCurrency(totalPrice)}</dd>
        <dt>Paid</dt>
        <dd>{formatCurrency(amountPaid)}</dd>
        <dt className="due">Balance due</dt>
        <dd className="due">{formatCurrency(balanceDue)}</dd>
      </Totals>

      <Footer>Thank you for staying at The Wild Oasis. We hope to see you again!</Footer>
    </StyledInvoice>
  );
}

export default Invoice;
