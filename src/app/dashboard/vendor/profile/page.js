import ProfileForm from "@/components/ProfileForm";
import { PageHeader } from "@/components/ui";

export default function VendorProfilePage() {
  return (
    <div>
      <PageHeader title="Restaurant Profile" subtitle="Your business name appears on every menu item card. Role and subscription are managed by the platform and Stripe — not here." />
      <ProfileForm isVendor />
    </div>
  );
}
