"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";

function listTitleFor(installation) {
  return installation.listTitle ?? installation.workTitle;
}

function labelFor(installation) {
  return `${listTitleFor(installation)} ${installation.dateOrYear}`;
}

function coverSrc(installation) {
  return installation.coverImage ?? installation.images?.[0]?.src ?? null;
}

function coverAlt(installation) {
  return installation.images?.[0]?.alt ?? labelFor(installation);
}

function InstallationThumb({ src, alt }) {
  const [loaded, setLoaded] = useState(false);
  const imgRef = useRef(null);

  useEffect(() => {
    if (imgRef.current?.complete && imgRef.current.naturalWidth > 0) {
      setLoaded(true);
    }
  }, [src]);

  return (
    <Image
      ref={imgRef}
      src={src}
      alt={alt}
      width={800}
      height={1067}
      sizes="(max-width: 768px) 50vw, 20vw"
      loading="lazy"
      onLoad={() => setLoaded(true)}
      className={
        loaded
          ? "install-grid__image install-grid__image--loaded"
          : "install-grid__image"
      }
    />
  );
}

function InstallationCard({ installation }) {
  const src = coverSrc(installation);
  const href = `/installations/${installation.slug}`;
  const title = listTitleFor(installation);

  return (
    <li className="install-grid__item">
      <Link href={href} className="install-grid__link">
        <div className="install-grid__frame">
          {src ? (
            <InstallationThumb src={src} alt={coverAlt(installation)} />
          ) : (
            <div className="install-grid__placeholder" aria-hidden="true" />
          )}
        </div>
        <span className="install-grid__caption">
          <span className="install-grid__caption-title">{title}</span>
          <span className="install-grid__caption-year">
            {installation.dateOrYear}
          </span>
        </span>
      </Link>
    </li>
  );
}

export function InstallationList({ upcoming, past }) {
  const items = [...upcoming, ...past];

  return (
    <div className="install-list">
      {items.length === 0 ? (
        <p className="install-section__empty">TBA</p>
      ) : (
        <ul className="install-grid">
          {items.map((installation) => (
            <InstallationCard
              key={installation.slug}
              installation={installation}
            />
          ))}
        </ul>
      )}
    </div>
  );
}
