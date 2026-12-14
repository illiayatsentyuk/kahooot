export type IconName =
  | "plus"
  | "trash"
  | "arrow-right"
  | "skip"
  | "check"
  | "close"
  | "alert-circle"
  | "info"
  | "warning"
  | "lock"
  | "link"
  | "users"
  | "download"
  | "trophy"
  | "play"
  | "copy"
  | "clock"
  | "caret-up"
  | "caret-down";

export type ButtonVariant = "primary" | "secondary" | "ghost" | "success" | "danger" | "on-dark";

export type ControlSize = "sm" | "md" | "lg";

export type StatusVariant = "info" | "success" | "warning" | "error";

export type BadgeVariant = "neutral" | "brand" | "success" | "error" | "warning" | "on-dark";

export interface SegmentedOption<T extends string | number> {
  value: T;
  label: string;
  disabled?: boolean;
}
