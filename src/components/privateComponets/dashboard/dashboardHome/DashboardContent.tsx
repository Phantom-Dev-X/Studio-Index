import MainContent from "./MainContent";

const storeStatusItems = [
  { id: "online", label: "Store Online", completed: false },
  { id: "whatsapp", label: "WhatsApp Connected", completed: true },
  { id: "products", label: "Products Listed: 0", completed: true },
  { id: "orders", label: "Orders This Week: 0", completed: true },
];

export default function DashboardContent() {
  return (
    <MainContent storeStatusItems={storeStatusItems} />
  );
}