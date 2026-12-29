export interface ActionState {
  ok: boolean;
  error?: string;
  message?: string;
  code?: string;
  data?: Record<string, unknown>;
}

export const AUTH_REQUIRED: ActionState = {
  ok: false,
  code: "AUTH",
  error: "Please sign in or create an account to continue.",
};

export const NOT_CONFIGURED: ActionState = {
  ok: false,
  code: "NOT_CONFIGURED",
  error: "This feature is not configured yet. Please contact Info Hub.",
};
