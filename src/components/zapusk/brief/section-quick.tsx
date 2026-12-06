"use client";

import {
  BRIEF_CONTACT_CHANNEL,
  BRIEF_CONTACT_CHANNEL_FIELD,
  BRIEF_ERROR_TARGET,
  BRIEF_FORM_TEXT,
  BRIEF_INPUT_TEXT,
  type BriefContactChannel,
} from "@/config/zapusk-page.config";
import {
  BRIEF_FIELD,
  inputMaxLengthOf,
} from "@/lib/launch-brief/launch-brief.model";
import {
  BriefTextField,
  FieldError,
  briefTargetId,
  type BriefFormApi,
} from "./brief-controls";
import { RU_PHONE_MASK_LENGTH, maskPhoneInput } from "@/lib/phone/phone-format";
import styles from "./brief.module.css";

const CHANNELS = Object.values(BRIEF_CONTACT_CHANNEL);

/** Ошибки контакта — все показываются под одним полем. */
const CONTACT_TARGETS = [
  BRIEF_ERROR_TARGET.CONTACT,
  BRIEF_ERROR_TARGET.PHONE,
  BRIEF_ERROR_TARGET.TELEGRAM,
  BRIEF_ERROR_TARGET.MAX,
] as const;

export function SectionQuick({
  form,
  channel,
  setChannel,
}: {
  form: BriefFormApi;
  channel: BriefContactChannel;
  setChannel: (channel: BriefContactChannel) => void;
}) {
  const field = BRIEF_CONTACT_CHANNEL_FIELD[channel];
  const isPhone = channel === BRIEF_CONTACT_CHANNEL.PHONE;
  const isEmail = channel === BRIEF_CONTACT_CHANNEL.EMAIL;
  const contactTargets = isEmail
    ? [...CONTACT_TARGETS, BRIEF_ERROR_TARGET.EMAIL]
    : CONTACT_TARGETS;
  const contactError =
    contactTargets
      .map((target) => form.errorFor(target))
      .find((text): text is string => text !== null) ?? null;

  const switchChannel = (next: BriefContactChannel) => {
    if (next === channel) return;
    const value = form.state.texts[field];
    if (!isEmail) form.setText(field, "");
    if (next !== BRIEF_CONTACT_CHANNEL.EMAIL) {
      form.setText(
        BRIEF_CONTACT_CHANNEL_FIELD[next],
        next === BRIEF_CONTACT_CHANNEL.PHONE
          ? maskPhoneInput(isEmail ? "" : value)
          : isEmail
            ? ""
            : value,
      );
    }
    setChannel(next);
  };

  return (
    <div className={styles.quick}>
      <div className={isEmail ? styles.field : styles.rowHalf}>
        <BriefTextField
          form={form}
          field={BRIEF_FIELD.NAME}
          required
          target={BRIEF_ERROR_TARGET.NAME}
          autoComplete="given-name"
        />
        {!isEmail && (
          <BriefTextField
            form={form}
            field={BRIEF_FIELD.EMAIL}
            target={BRIEF_ERROR_TARGET.EMAIL}
            type="email"
            inputMode="email"
            autoComplete="email"
          />
        )}
      </div>

      <div
        className={styles.field}
        id={briefTargetId(BRIEF_ERROR_TARGET.CONTACT)}
      >
        <div className={styles.contactHead}>
          <label htmlFor="brief-contact" className={styles.label}>
            {BRIEF_FORM_TEXT.contactLabel}
            <span className={styles.required} aria-hidden="true">
              {BRIEF_FORM_TEXT.requiredMark}
            </span>
          </label>
          <div
            className={styles.segmented}
            role="radiogroup"
            aria-label={BRIEF_FORM_TEXT.contactLabel}
          >
            {CHANNELS.map((option) => (
              <button
                key={option}
                type="button"
                role="radio"
                aria-checked={option === channel}
                className={
                  option === channel
                    ? `${styles.segment} ${styles.segmentActive}`
                    : styles.segment
                }
                onClick={() => switchChannel(option)}
                disabled={form.disabled}
              >
                {option === BRIEF_CONTACT_CHANNEL.EMAIL
                  ? BRIEF_FORM_TEXT.emailChannel
                  : BRIEF_INPUT_TEXT[BRIEF_CONTACT_CHANNEL_FIELD[option]].label}
              </button>
            ))}
          </div>
        </div>
        <input
          id="brief-contact"
          name={field}
          type={isEmail ? "email" : isPhone ? "tel" : "text"}
          inputMode={isEmail ? "email" : isPhone ? "tel" : "text"}
          autoComplete={isEmail ? "email" : isPhone ? "tel" : "off"}
          maxLength={isPhone ? RU_PHONE_MASK_LENGTH : inputMaxLengthOf(field)}
          placeholder={BRIEF_INPUT_TEXT[field].hint}
          value={form.state.texts[field]}
          onChange={(event) =>
            form.setText(
              field,
              isPhone ? maskPhoneInput(event.target.value) : event.target.value,
            )
          }
          className={
            contactError ? `${styles.input} ${styles.inputError}` : styles.input
          }
          aria-invalid={Boolean(contactError)}
          aria-required
          disabled={form.disabled}
        />
        <FieldError text={contactError} />
      </div>

      <BriefTextField form={form} field={BRIEF_FIELD.COMMENT} multiline />
    </div>
  );
}
