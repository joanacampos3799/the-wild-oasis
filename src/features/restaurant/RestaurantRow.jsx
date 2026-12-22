import styled from "styled-components";
import { format } from "date-fns";
import { HiEye, HiTrash } from "react-icons/hi2";
import { useNavigate } from "react-router-dom";

import Table from "../../ui/Table";
import Tag from "../../ui/Tag";
import Menus from "../../ui/Menus";
import Modal from "../../ui/Modal";
import ConfirmDelete from "../../ui/ConfirmDelete";
import { formatCurrency } from "../../utils/helpers";
import { mealLabel, mealTag } from "./meals";
import { useDeleteBill } from "./useDeleteBill";

const Stacked = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.2rem;

  & span:first-child {
    font-weight: 500;
  }

  & span:last-child {
    color: var(--color-grey-500);
    font-size: 1.2rem;
  }
`;

const Cabin = styled.div`
  font-size: 1.6rem;
  font-weight: 600;
  color: var(--color-grey-600);
  font-family: "Sono";
`;

const Amount = styled.div`
  font-family: "Sono";
  font-weight: 500;
`;

const Description = styled.div`
  color: var(--color-grey-500);
  font-size: 1.3rem;
`;

function billStatus(bill) {
  if (bill.chargedAmount === 0 && bill.meal === "breakfast")
    return { tag: "green", label: "Included" };
  if (bill.bookings.status === "checked-out")
    return { tag: "silver", label: "Paid" };
  return { tag: "yellow", label: "On room bill" };
}

function RestaurantRow({ bill }) {
  const navigate = useNavigate();
  const { deleteBill, isDeleting } = useDeleteBill();
  const { id, created_at, meal, amount, chargedAmount, description, bookings } =
    bill;
  const status = billStatus(bill);
  const isGuestStaying = bookings.status === "checked-in";

  return (
    <Table.Row>
      <Stacked>
        <span>{format(new Date(created_at), "MMM dd yyyy")}</span>
        <span>{format(new Date(created_at), "HH:mm")}</span>
      </Stacked>

      <Cabin>{bookings.cabins.name}</Cabin>

      <Stacked>
        <span>{bookings.guests.fullName}</span>
        <span>{bookings.guests.email}</span>
      </Stacked>

      <Tag type={mealTag(meal)}>{mealLabel(meal)}</Tag>

      <Description>{description || "—"}</Description>

      <Stacked>
        <Amount>{formatCurrency(chargedAmount)}</Amount>
        {chargedAmount !== amount && <span>{formatCurrency(amount)} value</span>}
      </Stacked>

      <Tag type={status.tag}>{status.label}</Tag>

      <Modal>
        <Menus.Menu>
          <Menus.Toggle id={id} />
          <Menus.List id={id}>
            <Menus.Button
              icon={<HiEye />}
              onClick={() => navigate(`/bookings/${bookings.id}`)}
            >
              See booking
            </Menus.Button>
            {isGuestStaying && (
              <Modal.Open opens="delete-bill">
                <Menus.Button icon={<HiTrash />}>Delete</Menus.Button>
              </Modal.Open>
            )}
          </Menus.List>
        </Menus.Menu>
        <Modal.Window name="delete-bill">
          <ConfirmDelete
            resourceName="bill"
            disabled={isDeleting}
            onConfirm={() => deleteBill(id)}
          />
        </Modal.Window>
      </Modal>
    </Table.Row>
  );
}

export default RestaurantRow;
