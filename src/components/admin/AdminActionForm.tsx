import { adminUpdate } from "@/app/actions/admin";
import { AdminSubmitButton } from "@/components/admin/AdminSubmitButton";

interface AdminActionFormProps {
  entity: string;
  id?: string;
  status?: string;
  value?: string;
  role?: string;
  returnTo: string;
  label: string;
  variant?: "primary" | "secondary" | "danger" | "ghost";
  extra?: Record<string, string>;
}

/** Compact server-rendered admin action form with hidden fields. */
export function AdminActionForm({
  entity,
  id,
  status,
  value,
  role,
  returnTo,
  label,
  variant = "secondary",
  extra = {},
}: AdminActionFormProps) {
  return (
    <form action={adminUpdate} className="inline-flex">
      <input type="hidden" name="entity" value={entity} />
      {id && <input type="hidden" name="id" value={id} />}
      {status && <input type="hidden" name="status" value={status} />}
      {value !== undefined && (
        <input type="hidden" name="value" value={value} />
      )}
      {role && <input type="hidden" name="role" value={role} />}
      <input type="hidden" name="returnTo" value={returnTo} />
      {Object.entries(extra).map(([key, value]) => (
        <input key={key} type="hidden" name={key} value={value} />
      ))}
      <AdminSubmitButton variant={variant}>{label}</AdminSubmitButton>
    </form>
  );
}
