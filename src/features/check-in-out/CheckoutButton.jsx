import { Link } from "react-router-dom";
import Button from "../../ui/Button";

// Goes to the checkout page, where any balance is paid and the invoice printed
function CheckoutButton({ bookingId }) {
  return (
    <Button
      variation="primary"
      size="small"
      as={Link}
      to={`/checkout/${bookingId}`}
    >
      Check out
    </Button>
  );
}

export default CheckoutButton;
