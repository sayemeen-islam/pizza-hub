import RoleGuard from "@/components/RoleGuard";
import DashboardLayout from "@/components/DashboardLayout";

export default function AdminLayout({ children }) {
  return (
    <RoleGuard role="admin">
      <DashboardLayout role="admin">{children}</DashboardLayout>
    </RoleGuard>
  );
}
