import styled from "styled-components";
import { DayPicker } from "react-day-picker";
import "react-day-picker/style.css";

// Maps DayPicker's CSS variables onto the app's theme variables,
// so the calendar follows light/dark mode automatically
const StyledCalendar = styled.div`
  display: flex;
  justify-content: center;
  margin: 0.4rem 0 1.2rem;
  padding: 1.6rem 2.4rem;
  background-color: var(--color-grey-0);
  border: 1px solid var(--color-grey-100);
  border-radius: var(--border-radius-md);
  box-shadow: var(--shadow-sm);

  & .rdp-root {
    --rdp-accent-color: var(--color-brand-600);
    --rdp-accent-background-color: var(--color-indigo-100);
    --rdp-range_middle-background-color: var(--color-indigo-100);
    --rdp-range_middle-color: var(--color-indigo-700);
    --rdp-range_start-color: var(--color-brand-50);
    --rdp-range_end-color: var(--color-brand-50);
    --rdp-today-color: var(--color-brand-600);
    --rdp-day-height: 4rem;
    --rdp-day-width: 4rem;
    --rdp-day_button-height: 3.8rem;
    --rdp-day_button-width: 3.8rem;
    --rdp-day_button-border-radius: var(--border-radius-sm);
    --rdp-disabled-opacity: 0.35;
    --rdp-months-gap: 4rem;

    font-size: 1.4rem;
    color: var(--color-grey-700);
  }

  & .rdp-month_caption {
    font-size: 1.6rem;
    font-weight: 600;
    color: var(--color-grey-700);
  }

  & .rdp-weekday {
    font-size: 1.2rem;
    font-weight: 600;
    text-transform: uppercase;
    color: var(--color-grey-500);
  }

  & .rdp-today:not(.rdp-selected) .rdp-day_button {
    font-weight: 700;
  }

  & .rdp-day:not(.rdp-disabled):not(.rdp-selected) .rdp-day_button:hover {
    background-color: var(--color-grey-100);
  }

  & .rdp-chevron {
    fill: var(--color-brand-600);
  }
`;

// Range calendar (check-in -> check-out). Extra props go to DayPicker.
function DateRangeCalendar({ selected, onSelect, ...props }) {
  return (
    <StyledCalendar>
      <DayPicker
        mode="range"
        numberOfMonths={2}
        weekStartsOn={1}
        excludeDisabled
        selected={selected}
        onSelect={onSelect}
        {...props}
      />
    </StyledCalendar>
  );
}

export default DateRangeCalendar;
