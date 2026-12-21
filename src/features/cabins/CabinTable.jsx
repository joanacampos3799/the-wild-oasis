import Spinner from "../../ui/Spinner";
import CabinRow from "./CabinRow";
import { useCabins } from "./useCabins";
import Table from "../../ui/Table";
import Menus from "../../ui/Menus";
import { useSearchParams } from "react-router-dom";
import Empty from "../../ui/Empty";

export default function CabinTable() {
  const { isLoading, cabins } = useCabins();
  const [searchParams] = useSearchParams();
  if (isLoading) return <Spinner />;
  if (!cabins?.length) return <Empty resource="Cabins" />;
  const filterValue = searchParams.get("discount") || "all";
  const sortedValue = searchParams.get("sortBy") || "name-asc";
  let filteredCabins;
  switch (filterValue) {
    case "all":
      filteredCabins = cabins;
      break;
    case "no-discount":
      filteredCabins = cabins.filter((cabin) => !cabin.discount);
      break;
    case "with-discount":
      filteredCabins = cabins.filter((cabin) => cabin.discount > 0);
      break;
    default:
      filteredCabins = cabins;
  }
  const [field, direction] = sortedValue.split("-");
  const modifier = direction === "asc" ? 1 : -1;
  // Copy first: .sort() mutates, and filteredCabins can be the React Query cache array
  const sortedCabins = [...filteredCabins].sort((a, b) => {
    const valueA = a[field];
    const valueB = b[field];
    // Strings (e.g. name) need localeCompare; subtracting them gives NaN
    if (typeof valueA === "string" && typeof valueB === "string")
      return (
        valueA.localeCompare(valueB, undefined, { numeric: true }) * modifier
      );
    return (valueA - valueB) * modifier;
  });
  return (
    <Menus>
      <Table columns="0.6fr 1.8fr 2.2fr 1fr 1fr 1fr">
        <Table.Header role="row">
          <div></div>
          <div>Cabin</div>
          <div>Capacity</div>
          <div>Price</div>
          <div>Discount</div>
          <div></div>
        </Table.Header>
        <Table.Body
          data={sortedCabins}
          render={(cabin) => <CabinRow key={cabin.id} cabin={cabin} />}
        />
      </Table>
    </Menus>
  );
}
