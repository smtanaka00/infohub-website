import { Badge } from "@/components/ui/Badge";
import { ForgotPasswordForm } from "@/components/account/ForgotPasswordForm";
import { buildMetadata } from "@/lib/seo";

export const metadata = buildMetadata({
  title: "Reset Password",
  description:
    "Reset your Info Hub Zimbabwe account password by email.",
  path: "/forgot-password",
  noIndex: true,
});

export default function ForgotPasswordPage() {
  return (
    <div className="mx-auto max-w-md px-4 py-14 sm:px-6">
      <Badge variant="primary">Account Recovery</Badge>
      <h1 className="mt-4 font-display text-3xl font-extrabold text-ink">
        Reset your password
      </h1>
      <p className="mt-2 text-sm text-ink-muted">
        Enter the email on your Info Hub account and we will send a secure reset
        link.
      </p>
      <div className="mt-6">
        <ForgotPasswordForm />
      </div>
    </div>
  );
}
