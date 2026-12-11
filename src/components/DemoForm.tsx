"use client";

import { FormEvent, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/Button";
import { Field } from "@/components/ui/Field";
import { localePath } from "@/i18n/config";
import { useDictionary, useLocale } from "@/i18n/LocaleProvider";
import { emptyDemoInput, hasErrors, validateDemo, type DemoInput, type FieldErrors } from "@/lib/demo";

type Status = "idle" | "sending" | "success" | "error";

export function DemoForm() {
  const locale = useLocale();
  const { copy } = useDictionary();
  const [values, setValues] = useState<DemoInput>(emptyDemoInput);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [status, setStatus] = useState<Status>("idle");
  const [message, setMessage] = useState("");
  // When the request cannot be delivered, offer the same details as a ready email.
  const [mailHref, setMailHref] = useState("");
  const keyRef = useRef("");
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    const form = formRef.current;
    if (!form) return;

    let observer: IntersectionObserver | null = null;
    let timer = 0;

    const play = () => {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

      const run = () => {
        form.classList.remove("is-marked");
        void form.offsetWidth;
        form.classList.add("is-marked");
        window.clearTimeout(timer);
        timer = window.setTimeout(() => form.classList.remove("is-marked"), 1700);
      };

      observer?.disconnect();
      const rect = form.getBoundingClientRect();
      const seen = rect.top < window.innerHeight * 0.72 && rect.bottom > 0;
      if (seen) {
        run();
        return;
      }

      observer = new IntersectionObserver((entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) return;
        observer?.disconnect();
        observer = null;
        run();
      }, { threshold: 0.35 });
      observer.observe(form);
    };

    const onClick = (event: MouseEvent) => {
      const target = event.target;
      if (!(target instanceof Element)) return;
      const link = target.closest("a");
      if (!link) return;
      const href = link.getAttribute("href") ?? "";
      if (!/^(\/(en|ru)?)?#demo$/.test(href)) return;
      play();
    };

    document.addEventListener("click", onClick);
    return () => {
      document.removeEventListener("click", onClick);
      observer?.disconnect();
      window.clearTimeout(timer);
    };
  }, []);

  function update(field: keyof DemoInput, value: string) {
    setValues((current) => ({ ...current, [field]: value }));
  }

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (status === "sending") return;

    const result = validateDemo(values, copy.demo.errors);
    setErrors(result.errors);
    if (hasErrors(result.errors)) {
      setStatus("error");
      setMessage(copy.demo.checkFields);
      return;
    }

    if (!keyRef.current) keyRef.current = crypto.randomUUID();
    setStatus("sending");
    setMessage(copy.demo.sending);
    setMailHref("");
    const mail = () => {
      const body = [
        `${copy.demo.name}: ${result.value.name}`,
        `${copy.demo.company}: ${result.value.company}`,
        `${copy.demo.email}: ${result.value.email}`,
      ].join("\n");
      setMailHref(
        `mailto:${copy.contacts.email}?subject=${encodeURIComponent(copy.demo.mailSubject)}&body=${encodeURIComponent(body)}`,
      );
    };

    try {
      const response = await fetch("/api/demo", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Idempotency-Key": keyRef.current,
        },
        body: JSON.stringify({ ...result.value, locale }),
      });
      const data = (await response.json().catch(() => null)) as {
        ok?: boolean;
        message?: string;
        fields?: FieldErrors;
      } | null;

      if (response.ok && data?.ok) {
        setValues(emptyDemoInput());
        setErrors({});
        setStatus("success");
        setMessage(data.message || copy.demo.success);
        keyRef.current = "";
        return;
      }

      if (data?.fields) setErrors(data.fields);
      setStatus("error");
      setMessage(data?.message || copy.demo.failed);
      if (response.status === 503 || response.status === 502) mail();
    } catch {
      setStatus("error");
      setMessage(copy.demo.failed);
      mail();
    }
  }

  return (
    <form
      ref={formRef}
      className="form-card"
      noValidate
      onSubmit={onSubmit}
      aria-busy={status === "sending"}
    >
      <div className="form-pair">
        <Field
          id="demo-name"
          name="name"
          label={copy.demo.name}
          autoComplete="name"
          maxLength={80}
          required
          value={values.name}
          error={errors.name}
          onChange={(value) => update("name", value)}
        />
        <Field
          id="demo-company"
          name="company"
          label={copy.demo.company}
          autoComplete="organization"
          maxLength={120}
          required
          value={values.company}
          error={errors.company}
          onChange={(value) => update("company", value)}
        />
      </div>
      <Field
        id="demo-email"
        name="email"
        type="email"
        label={copy.demo.email}
        autoComplete="email"
        inputMode="email"
        maxLength={254}
        required
        value={values.email}
        error={errors.email}
        onChange={(value) => update("email", value)}
      />

      <div className="form-actions">
        <Button type="submit" disabled={status === "sending"}>
          {status === "sending" ? copy.demo.sending : copy.demo.submit}
        </Button>
        <p className="form-privacy">
          <Link href={localePath(locale, "/privacy")}>{copy.demo.privacy}</Link>
        </p>
      </div>

      {message ? (
        <p className={`form-status is-${status}`} role="status" aria-live="polite">
          {message}
          {mailHref ? (
            <>
              {" "}
              <a className="form-mail" href={mailHref}>
                {copy.demo.mailFallback}
              </a>
            </>
          ) : null}
        </p>
      ) : null}
    </form>
  );
}
