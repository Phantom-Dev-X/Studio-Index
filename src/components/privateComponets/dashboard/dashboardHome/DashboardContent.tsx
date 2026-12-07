import { useOutletContext } from "react-router-dom";
import MainContent from "./MainContent";

const storeStatusItems = [
  { id: "online", label: "Store Online", completed: false },
  { id: "whatsapp", label: "WhatsApp Connected", completed: true },
  { id: "products", label: "Products Listed: 0", completed: true },
  { id: "orders", label: "Orders This Week: 0", completed: true },
];

export default function DashboardContent() {
  const { session }: { session: any } =
    (useOutletContext<{ session: any }>() as { session: any }) || {
      session: null,
    };

  return (
    <MainContent storeStatusItems={storeStatusItems} session={session} />
  );
}