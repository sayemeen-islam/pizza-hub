import ProfileForm from "@/components/ProfileForm";
import { PageHeader } from "@/components/ui";

export default function CustomerProfilePage() {
  return (
    <div>
      <PageHeader title="Profile Settings" subtitle="Update how vendors and PizzaHub see you. Role cannot be changed here." />
      <ProfileForm />
    </div>
  );
}
