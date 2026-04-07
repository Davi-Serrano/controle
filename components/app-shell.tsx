import { AppSidebar } from "@/components/app-sidebar";
import { EditBanner } from "@/components/edit-banner";
import { isEditMode } from "@/lib/edit-session";

export async function AppShell({ children }: { children: React.ReactNode }) {
  const edit = await isEditMode();

  return (
    <div className="flex min-h-screen">
      <AppSidebar />
      <div className="flex min-h-screen min-w-0 flex-1 flex-col">
        <EditBanner edit={edit} />
        <main className="flex-1 p-6">{children}</main>
      </div>
    </div>
  );
}
