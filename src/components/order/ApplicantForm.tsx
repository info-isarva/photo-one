"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { WizardSplit } from "@/components/order/WizardSplit";
import { readOrderSession, writeOrderSession } from "@/lib/order-session";

const fields = [
  { key: "fullName", label: "Full name", type: "text", placeholder: "As on passport" },
  { key: "email", label: "Email", type: "email", placeholder: "name@email.com" },
  { key: "phone", label: "Phone", type: "tel", placeholder: "+971 …" },
  { key: "city", label: "City", type: "text", placeholder: "Dubai" },
] as const;

type FormState = {
  fullName: string;
  email: string;
  phone: string;
  city: string;
};

export function ApplicantForm() {
  const router = useRouter();
  const [form, setForm] = useState<FormState>({
    fullName: "",
    email: "",
    phone: "",
    city: "",
  });
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const saved = readOrderSession().applicant;
    if (saved) setForm(saved);
  }, []);

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.fullName.trim() || !form.email.trim() || !form.phone.trim() || !form.city.trim()) {
      setError("Please fill all required fields.");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      setError("Enter a valid email address.");
      return;
    }
    writeOrderSession({
      applicant: {
        fullName: form.fullName.trim(),
        email: form.email.trim(),
        phone: form.phone.trim(),
        city: form.city.trim(),
      },
    });
    router.push("/order/new/country");
  }

  return (
    <WizardSplit
      imageSrc="/how/wizard-applicant.jpg"
      imageAlt="Passport and applicant details ready for order"
      caption="Encrypted UAE order · confirmation email · 1 free retake"
    >
      <div className="mb-5 flex items-center gap-2 lg:hidden">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-teal/10 px-2.5 py-1 text-[11px] font-bold uppercase tracking-wide text-teal">
          <ShieldCheck size={12} />
          Secure order
        </span>
      </div>

      <span className="label-kicker text-teal">Step 01</span>
      <h1 className="mt-2 font-display text-2xl font-bold tracking-tight text-ink-strong sm:text-3xl">
        Applicant details
      </h1>
      <p className="mt-1.5 text-sm text-muted">
        For order confirmation, receipt, and delivery email. Never sold.
      </p>

      <form className="mt-7" onSubmit={onSubmit}>
        <div className="grid gap-4 sm:grid-cols-2">
          {fields.map((field) => (
            <label
              key={field.key}
              className="block cursor-pointer text-sm font-semibold text-ink-strong"
            >
              {field.label} <span className="text-coral-deep">*</span>
              <input
                className="field mt-1.5 h-11 cursor-text rounded-xl border-line/60 bg-surface shadow-sm focus:border-teal focus:ring-2 focus:ring-teal/15"
                type={field.type}
                placeholder={field.placeholder}
                value={form[field.key]}
                required
                autoComplete={
                  field.key === "email"
                    ? "email"
                    : field.key === "phone"
                      ? "tel"
                      : field.key === "fullName"
                        ? "name"
                        : "address-level2"
                }
                onChange={(e) => {
                  setError(null);
                  setForm((prev) => ({ ...prev, [field.key]: e.target.value }));
                }}
              />
            </label>
          ))}
        </div>
        {error ? <p className="mt-3 text-sm text-warn">{error}</p> : null}
        <div className="mt-7 flex justify-end">
          <Button type="submit" className="min-w-[160px]">
            Continue
          </Button>
        </div>
      </form>
    </WizardSplit>
  );
}
