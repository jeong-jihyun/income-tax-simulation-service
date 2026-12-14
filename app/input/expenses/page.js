import Top from "../../../components/Top";
import ExpenseForm from "../../../components/forms/ExpenseForm";
export default function Expenses() {
  return (<><Top title="경비" back="/input" /><main><ExpenseForm /></main></>);
}
