import RoleGuard from "@/components/RoleGuard";
import DashboardLayout from "@/components/DashboardLayout";

export default function VendorLayout({ children }) {
  return (
    <RoleGuard role="vendor">
      <DashboardLayout role="vendor">{children}</DashboardLayout>
    </RoleGuard>
  );
}
