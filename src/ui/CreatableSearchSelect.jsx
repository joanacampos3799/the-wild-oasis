import CreatableSelect from "react-select/creatable";
import { searchSelectStyles } from "./searchSelectStyles";

// Searchable select that also lets the user create a new option by typing
function CreatableSearchSelect(props) {
  return <CreatableSelect styles={searchSelectStyles} {...props} />;
}

export default CreatableSearchSelect;
