"use client";

import { useEffect, useState } from "react";
import { Tooltip } from "antd";
import styles from "./dot-nav.module.css";

/** Порядок совпадает с порядком секций на странице (page.tsx). Целей здесь
 *  нет: показ секции отмечает SectionViewTracker, а клик по точке к этому же
 *  показу и приводит. */
const SECTIONS: { id: string; label: string }[] = [
  { id: "hero", label: "Главная" },
  { id: "why-now", label: "Почему сейчас" },
  { id: "vitrina", label: "Витрина" },
  { id: "guests-path", label: "Гости" },
  { id: "cta", label: "Повторные заказы" },
  { id: "hall", label: "Зал" },
  { id: "komanda", label: "Команда" },
  { id: "crm-demo", label: "СРМ" },
  { id: "killer", label: "Возможности" },
  { id: "compare", label: "Сравнение" },
  { id: "pricing", label: "Тарифы" },
  { id: "zayavka", label: "Заявка на запуск" },
  { id: "faq", label: "Вопросы" },
];

export function DotNav() {
  const [active, setActive] = useState("hero");

  useEffect(() => {
    const observers: IntersectionObserver[] = [];

    SECTIONS.forEach(({ id }) => {
      const el = document.getElementById(id);
      if (!el) return;

      const observer = new IntersectionObserver(
        ([entry]) => {
          if (entry.isIntersecting) setActive(id);
        },
        /* Активна секция, пересекающая середину экрана: доля площади не
           годится — секция выше экрана не даст её никогда. */
        { rootMargin: "-45% 0px -45% 0px" },
      );
      observer.observe(el);
      observers.push(observer);
    });

    return () => observers.forEach((o) => o.disconnect());
  }, []);

  const handleClick = (id: string) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <nav className={styles.nav} aria-label="Навигация по странице">
      {SECTIONS.map(({ id, label }) => (
        <Tooltip key={id} title={label} placement="right" mouseEnterDelay={0.2}>
          <button
            className={`${styles.dot} ${active === id ? styles.dotActive : ""}`}
            onClick={() => handleClick(id)}
            aria-label={label}
          />
        </Tooltip>
      ))}
    </nav>
  );
}
