import {
  moduleMonthlyRub,
  type ILicenseModule,
} from "@/config/modules-pricing.config";
import styles from "./pricing-modules.module.css";

const NBSP = " ";

/** «2 490 ₽» — разряды и знак рубля неразрывно: число не рвётся на строки */
const rub = (value: number): string =>
  `${String(value).replace(/\B(?=(\d{3})+(?!\d))/gu, NBSP)}${NBSP}₽`;

/**
 * Цена модуля: крупно — за месяц за точку, под ней тихой строкой — срок.
 * 🔴 Скидки за срок у модулей нет (Руслан 24.10.2026): цен за 3, 6 и 12
 * месяцев и бейджей «−10%» не показываем. Число — из каталога модулей.
 */
export function ModulePrice({
  module,
  labels,
}: {
  module: ILicenseModule;
  labels: { perMonth: string; term: string };
}) {
  return (
    <div>
      <p className={styles.modulePriceMain}>
        <span className={styles.modulePriceValue}>
          {rub(moduleMonthlyRub(module))}
        </span>
        <span className={styles.modulePricePer}>{labels.perMonth}</span>
      </p>
      <p className={styles.modulePriceTerm}>{labels.term}</p>
    </div>
  );
}
