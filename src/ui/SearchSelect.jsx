import ReactSelect from "react-select";
import { searchSelectStyles } from "./searchSelectStyles";

// Searchable select with the app's styling (no creating new options)
function SearchSelect(props) {
  return <ReactSelect styles={searchSelectStyles} {...props} />;
}

export default SearchSelect;
