// react-select styles mapped to the app theme (CSS variables, so it follows dark mode)
export const searchSelectStyles = {
  control: (base, state) => ({
    ...base,
    fontSize: "1.4rem",
    minHeight: "3.8rem",
    backgroundColor: "var(--color-grey-0)",
    borderColor: state.isFocused
      ? "var(--color-brand-600)"
      : "var(--color-grey-300)",
    borderRadius: "var(--border-radius-sm)",
    boxShadow: state.isFocused
      ? "0 0 0 1px var(--color-brand-600)"
      : "var(--shadow-sm)",
    "&:hover": { borderColor: "var(--color-brand-600)" },
  }),
  valueContainer: (base) => ({ ...base, padding: "0.2rem 1.2rem" }),
  input: (base) => ({ ...base, color: "var(--color-grey-700)" }),
  singleValue: (base) => ({ ...base, color: "var(--color-grey-700)" }),
  placeholder: (base) => ({ ...base, color: "var(--color-grey-400)" }),
  menu: (base) => ({
    ...base,
    fontSize: "1.4rem",
    zIndex: 10,
    backgroundColor: "var(--color-grey-0)",
    border: "1px solid var(--color-grey-100)",
    boxShadow: "var(--shadow-md)",
  }),
  option: (base, state) => ({
    ...base,
    cursor: "pointer",
    color: state.isSelected ? "var(--color-brand-50)" : "var(--color-grey-700)",
    backgroundColor: state.isSelected
      ? "var(--color-brand-600)"
      : state.isFocused
        ? "var(--color-grey-100)"
        : "transparent",
  }),
  noOptionsMessage: (base) => ({ ...base, color: "var(--color-grey-500)" }),
  indicatorSeparator: (base) => ({
    ...base,
    backgroundColor: "var(--color-grey-300)",
  }),
};
