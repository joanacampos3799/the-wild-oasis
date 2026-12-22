import { createPortal } from "react-dom";
import styled from "styled-components";

// Rendered outside #root. Hidden on screen; when printing, #root is hidden and
// only this is shown (see the print rules in GlobalStyles).
// Always uses the light-mode colors, even when the app is in dark mode.
const StyledPrintArea = styled.div`
  --color-grey-0: #fff;
  --color-grey-50: #f9fafb;
  --color-grey-100: #f3f4f6;
  --color-grey-200: #e5e7eb;
  --color-grey-300: #d1d5db;
  --color-grey-400: #9ca3af;
  --color-grey-500: #6b7280;
  --color-grey-600: #4b5563;
  --color-grey-700: #374151;
  --color-grey-800: #1f2937;
  --color-grey-900: #111827;
  --color-green-700: #15803d;
  --color-red-700: #b91c1c;
  --image-grayscale: 0;
  --image-opacity: 100%;

  color-scheme: light;
  color: var(--color-grey-700);
  background-color: #fff;

  /* Print backgrounds such as table headers */
  -webkit-print-color-adjust: exact;
  print-color-adjust: exact;

  & > * {
    border: none !important;
    padding: 0 !important;
  }
`;

function PrintArea({ children }) {
  return createPortal(
    <StyledPrintArea className="print-only">{children}</StyledPrintArea>,
    document.body,
  );
}

export default PrintArea;
