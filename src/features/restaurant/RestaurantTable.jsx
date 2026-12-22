import Table from "../../ui/Table";
import Menus from "../../ui/Menus";
import Empty from "../../ui/Empty";
import Spinner from "../../ui/Spinner";
import Pagination from "../../ui/Pagination";
import RestaurantRow from "./RestaurantRow";
import { useRestaurantBills } from "./useRestaurantBills";

function RestaurantTable() {
  const { bills, isLoading, count } = useRestaurantBills();

  if (isLoading) return <Spinner />;
  if (!bills?.length) return <Empty resource="restaurant bills" />;

  return (
    <Menus>
      <Table columns="1.4fr 0.6fr 2fr 1fr 2fr 1fr 1.2fr 3.2rem">
        <Table.Header>
          <div>Date</div>
          <div>Cabin</div>
          <div>Guest</div>
          <div>Meal</div>
          <div>Description</div>
          <div>Amount</div>
          <div>Status</div>
          <div></div>
        </Table.Header>

        <Table.Body
          data={bills}
          render={(bill) => <RestaurantRow key={bill.id} bill={bill} />}
        />
      </Table>
      <Table.Footer>
        <Pagination count={count} />
      </Table.Footer>
    </Menus>
  );
}

export default RestaurantTable;
