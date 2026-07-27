"use client";

import { useState } from "react";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import type { UseFormRegisterReturn } from "react-hook-form";

interface Props {
  label: string;
  htmlFor: string;
  error?: string;
  register: UseFormRegisterReturn;
  type?: string;
  placeholder?: string;
  autoComplete?: string;
}

export default function FormField({
  label,
  htmlFor,
  error,
  register,
  type = "text",
  placeholder,
  autoComplete,
}: Props) {
  const [showPassword, setShowPassword] = useState(false);
  const isPassword = type === "password";

  return (
    <div className="flex flex-col gap-1.5">
      <Label htmlFor={htmlFor}>{label}</Label>
      <div className="relative">
        <Input
          id={htmlFor}
          type={isPassword && showPassword ? "text" : type}
          placeholder={placeholder}
          autoComplete={autoComplete}
          aria-invalid={!!error}
          className={isPassword ? "pr-9" : undefined}
          {...register}
        />
        {isPassword && (
          <button
            type="button"
            onClick={() => setShowPassword((v) => !v)}
            aria-label={showPassword ? "Hide password" : "Show password"}
            tabIndex={-1}
            className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[13px] text-muted-foreground hover:text-foreground"
          >
            <i className={`fa-solid ${showPassword ? "fa-eye-slash" : "fa-eye"}`} />
          </button>
        )}
      </div>
      {error && (
        <p className="text-xs text-red-600" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
