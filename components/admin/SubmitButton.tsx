"use client";
import { useFormStatus } from "react-dom";

export function SubmitButton({ children, pendingText, disabled }: { children: React.ReactNode; pendingText: string; disabled?: boolean }) {
  const { pending } = useFormStatus();
  return <button className="btn" disabled={disabled || pending}>{pending ? pendingText : children}</button>;
}
