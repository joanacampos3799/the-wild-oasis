import Heading from "../ui/Heading";
import Row from "../ui/Row";
import AddBill from "../features/restaurant/AddBill";
import RestaurantTable from "../features/restaurant/RestaurantTable";
import RestaurantTableOperations from "../features/restaurant/RestaurantTableOperations";

function Restaurant() {
  return (
    <>
      <Row type="horizontal">
        <Heading as="h1">Restaurant</Heading>
        <AddBill />
      </Row>
      <Row>
        <RestaurantTableOperations />
        <RestaurantTable />
      </Row>
    </>
  );
}

export default Restaurant;
