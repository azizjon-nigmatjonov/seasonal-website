"use client";

import { useTranslations } from "use-intl";
import { Link } from "@/components/ui";
import s from "@/styles/sign.module.css";

export default function NotFound() {
  const t = useTranslations("notFound");
  return (
    <div className={s.stack}>
      <h1 className={s.h1}>{t("title")}</h1>
      <p className={s.lead}>{t("text")}</p>
      <div><Link className={s.btn} href="/">{t("home")}</Link></div>
    </div>
  );
}
