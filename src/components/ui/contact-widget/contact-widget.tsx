"use client";

import { useCallback, useEffect, useId, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { BRAND_CONFIG } from "@/config/brand.config";
import { LINKS } from "@/config/links.config";
import { reachGoal } from "@/config/metrika";
import { TelegramIcon } from "@/components/ui/messenger-icons/telegram-icon";
import { MaxIcon } from "@/components/ui/messenger-icons/max-icon";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useSiteChat } from "./use-site-chat";
import { CloseIcon, MailIcon } from "@/components/ui/icons/icons";
import {
  CONTACT_WIDGET_OPEN_EVENT,
  type ContactWidgetOpenDetail,
} from "./contact-widget.events";
import styles from "./contact-widget.module.css";

/** Откуда пришла цель Метрики: отличает кнопку связи от подвала и FAQ. */
const GOAL_SOURCE = { from: "contact_widget" } as const;

const CHANNEL_ICON_SIZE = 28;

const AVATAR = "/images/ruslan-chat.png";
export function ContactWidget() {
  const { t } = useTranslation("landing");

  const panelId = useId();

  const path = usePathname();
  const [page, setPage] = useState(path);
  const [isOpen, setIsOpen] = useState(path === "/");
  if (page !== path) {
    setPage(path);
    setIsOpen(path === "/");
  }
  const button = useRef<HTMLButtonElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const history = useRef<HTMLDivElement>(null);
  const chat = useSiteChat(isOpen);
  useEffect(() => {
    if (isOpen) input.current?.focus({ preventScroll: true });
  }, [isOpen]);
  useEffect(() => {
    if (history.current)
      history.current.scrollTop = history.current.scrollHeight;
  }, [chat.messages, isOpen]);
  const close = useCallback((focus = false) => {
    setIsOpen(false);
    if (focus)
      requestAnimationFrame(() =>
        button.current?.focus({ preventScroll: true }),
      );
  }, []);

  useEffect(() => {
    const onOpenRequest = (event: Event) => {
      const { detail } = event as CustomEvent<ContactWidgetOpenDetail>;
      reachGoal("open_contact_widget", { from: detail.from });
      setIsOpen(true);
    };

    window.addEventListener(CONTACT_WIDGET_OPEN_EVENT, onOpenRequest);
    return () =>
      window.removeEventListener(CONTACT_WIDGET_OPEN_EVENT, onOpenRequest);
  }, []);

  useEffect(() => {
    if (!isOpen) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") close(true);
    };

    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [isOpen, close]);

  const toggle = () => {
    if (!isOpen) reachGoal("open_contact_widget");
    if (isOpen) close();
    else setIsOpen(true);
  };

  return (
    <div className={styles.root}>
      {isOpen && (
        <div
          id={panelId}
          className={styles.panel + " ym-hide-content"}
          role="dialog"
          aria-label={t("contactWidget.title")}
        >
          <div className={styles.heading}>
            <Image src={AVATAR} alt="" width={36} height={36} />
            <strong>{t("contactWidget.name")}</strong>
            <button
              type="button"
              aria-label={t("contactWidget.close")}
              onClick={() => close(true)}
            >
              <CloseIcon size={18} />
            </button>
          </div>
          <div ref={history} className={styles.history} role="log">
            {!chat.restored && !chat.messages.length && !chat.offline && (
              <div role="status" className={styles.restoring}>
                {t("contactWidget.restoring")}
              </div>
            )}
            <p>{t("contactWidget.greeting")}</p>
            {chat.messages.map((row) => (
              <p key={row.id} className={row.owner ? undefined : styles.mine}>
                {row.body}
              </p>
            ))}
          </div>
          <form
            className={`${styles.compose} ym-disable-submit`}
            onSubmit={(event) => {
              event.preventDefault();
              void chat.submit();
            }}
          >
            <input
              ref={input}
              className="ym-disable-keys"
              aria-label={t("contactWidget.question")}
              placeholder={t("contactWidget.question")}
              autoComplete="off"
              maxLength={1500}
              value={chat.draft}
              readOnly={chat.busy}
              onChange={(e) => chat.setDraft(e.target.value)}
            />
            <button
              aria-label={t("contactWidget.send")}
              disabled={!chat.draft.trim() || chat.busy}
              type="submit"
            >
              {chat.busy ? "…" : "↑"}
            </button>
          </form>
          {(chat.failed || chat.offline) && (
            <small role="alert">
              {t(chat.failed ? "contactWidget.error" : "contactWidget.offline")}
            </small>
          )}
          <details>
            <summary>{t("contactWidget.other")}</summary>

            <a
              className={styles.channel}
              href={LINKS.support.max}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => reachGoal("click_max_support", GOAL_SOURCE)}
            >
              <MaxIcon size={CHANNEL_ICON_SIZE} />
              <span className={styles.channelText}>
                <span className={styles.channelName}>
                  {t("contactWidget.max")}
                </span>
                <span className={styles.channelValue}>
                  {BRAND_CONFIG.supportMaxPhoneDisplay}
                </span>
              </span>
            </a>

            <a
              className={styles.channel}
              href={LINKS.support.telegram}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => reachGoal("click_tg_support", GOAL_SOURCE)}
            >
              <TelegramIcon size={CHANNEL_ICON_SIZE} />
              <span className={styles.channelText}>
                <span className={styles.channelName}>
                  {t("contactWidget.telegram")}
                </span>
                <span className={styles.channelValue}>
                  {BRAND_CONFIG.supportTelegramHandle}
                </span>
              </span>
            </a>

            <a
              className={styles.channel}
              href={LINKS.support.email}
              onClick={() => reachGoal("click_email_support", GOAL_SOURCE)}
            >
              <span className={styles.mailIcon}>
                <MailIcon size={18} />
              </span>
              <span className={styles.channelText}>
                <span className={styles.channelName}>
                  {t("contactWidget.email")}
                </span>
                <span className={styles.channelValue}>
                  {BRAND_CONFIG.supportEmail}
                </span>
              </span>
            </a>
          </details>
        </div>
      )}

      <button
        type="button"
        ref={button}
        className={styles.fab}
        aria-label={t("contactWidget.ariaLabel")}
        aria-expanded={isOpen}
        aria-controls={isOpen ? panelId : undefined}
        onClick={toggle}
      >
        <Image src={AVATAR} alt="" width={48} height={48} />
        {chat.unread && (
          <span
            className={styles.dot}
            aria-label={t("contactWidget.new_message")}
          />
        )}
      </button>
    </div>
  );
}
