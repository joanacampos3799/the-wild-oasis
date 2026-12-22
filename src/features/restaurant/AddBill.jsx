import Button from "../../ui/Button";
import Modal from "../../ui/Modal";
import CreateBillForm from "./CreateBillForm";

function AddBill() {
  return (
    <div>
      <Modal>
        <Modal.Open opens="bill-form">
          <Button>Register bill</Button>
        </Modal.Open>
        <Modal.Window name="bill-form">
          <CreateBillForm />
        </Modal.Window>
      </Modal>
    </div>
  );
}

export default AddBill;
