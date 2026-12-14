import MenuItemForm from "@/components/MenuItemForm";
import { PageHeader } from "@/components/ui";

export default function AddMenuItemPage() {
  return (
    <div>
      <PageHeader title="Add Menu Item" subtitle="Images upload to ImgBB. Free vendors can have at most 3 active items — the backend enforces it." />
      <MenuItemForm />
    </div>
  );
}
