import styled from "styled-components";
import Filter from "../../ui/Filter";
import TableOperations from "../../ui/TableOperations";
import { MEALS } from "./meals";

const StyledTableOperations = styled(TableOperations)`
  justify-content: flex-end;
`;

function RestaurantTableOperations() {
  return (
    <StyledTableOperations>
      <Filter
        field="meal"
        options={[
          { value: "all", label: "All" },
          ...MEALS.map(({ value, label }) => ({ value, label })),
        ]}
      />
    </StyledTableOperations>
  );
}

export default RestaurantTableOperations;
