"use client";

import { useEffect, useState } from "react";
import { ContentPage } from "@/components/ContentPage";
import { watumongPage } from "@/content/watumong";

function Multiline({ text }) {
  return text.split("\n").map((line, i, lines) => (
    <span key={i}>
      {line}
      {i < lines.length - 1 ? <br /> : null}
    </span>
  ));
}

function LanguageSwitcher({ locale, onChange }) {
  return (
    <div className="lang-switcher" role="navigation" aria-label="Language">
      <button
        type="button"
        className={
          locale === "en"
            ? "lang-switcher__option lang-switcher__option--active"
            : "lang-switcher__option"
        }
        aria-pressed={locale === "en"}
        onClick={() => onChange("en")}
      >
        English
      </button>
      <span className="lang-switcher__sep" aria-hidden="true">
        {" / "}
      </span>
      <button
        type="button"
        lang="th"
        className={
          locale === "th"
            ? "lang-switcher__option lang-switcher__option--active"
            : "lang-switcher__option"
        }
        aria-pressed={locale === "th"}
        onClick={() => onChange("th")}
      >
        ภาษาไทย
      </button>
    </div>
  );
}

/**
 * Wat Umong event page — register-style prose with EN/TH switcher.
 */
export function WatUmongPage() {
  const [locale, setLocale] = useState("en");
  const copy = watumongPage.locales[locale] ?? watumongPage.locales.en;
  const shareUrl = watumongPage.shareUrl;

  useEffect(() => {
    document.documentElement.lang = locale === "th" ? "th" : "en";
    return () => {
      document.documentElement.lang = "en";
    };
  }, [locale]);

  return (
    <ContentPage>
        <article
          className={
            locale === "th"
              ? "registration-details prose-body watumong-page watumong-page--th"
              : "registration-details prose-body watumong-page"
          }
          lang={locale}
        >
        <LanguageSwitcher locale={locale} onChange={setLocale} />
        <h1 className="prose-heading project-page__title">{copy.title}</h1>

          {copy.intro.map((paragraph, i) => (
            <p key={i}>
              <Multiline text={paragraph} />
            </p>
          ))}

          <section className="watumong-page__section" aria-labelledby="location">
            <h2 className="prose-heading" id="location">
              {copy.locationHeading}
            </h2>
            {copy.locationLines.map((line, i) => (
              <p key={i}>
                <Multiline text={line} />
              </p>
            ))}
            {watumongPage.mapImage ? (
              <figure className="registration-details__media">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={watumongPage.mapImage}
                  alt={watumongPage.mapImageAlt}
                />
              </figure>
            ) : null}
            {watumongPage.venueImage ? (
              <figure className="registration-details__media">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={watumongPage.venueImage}
                  alt={watumongPage.venueImageAlt}
                />
              </figure>
            ) : null}
          </section>

          <section className="watumong-page__section" aria-labelledby="schedule">
            <h2 className="prose-heading" id="schedule">
              {copy.scheduleHeading}
            </h2>
            <p>{copy.scheduleIntro}</p>
            <ul className="watumong-page__schedule">
              {copy.scheduleLines.map((line, i) => (
                <li key={i}>{line}</li>
              ))}
            </ul>
          </section>

          <section className="watumong-page__section" aria-labelledby="research">
            <h2 className="prose-heading" id="research">
              {copy.researchHeading}
            </h2>
            <p>{copy.researchBody}</p>
            <p className="watumong-page__invite">
              {copy.inviteBefore}
              {shareUrl ? (
                <a
                  href={shareUrl}
                  {...(/^(https?:)/i.test(shareUrl)
                    ? { target: "_blank", rel: "noopener noreferrer" }
                    : {})}
                >
                  {copy.inviteLink}
                </a>
              ) : (
                <span className="watumong-page__invite-link">
                  {copy.inviteLink}
                </span>
              )}
              {copy.inviteAfter}
            </p>
          </section>
      </article>
    </ContentPage>
  );
}
