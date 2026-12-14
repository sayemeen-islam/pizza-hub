import RoleGuard from "@/components/RoleGuard";
import DashboardLayout from "@/components/DashboardLayout";

export default function CustomerLayout({ children }) {
  return (
    <RoleGuard role="customer">
      <DashboardLayout role="customer">{children}</DashboardLayout>
    </RoleGuard>
  );
}
