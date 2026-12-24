import { useCallback, useEffect, useRef, useState } from 'react';
import { clearImages, imageUrl, lock, resume, unlock } from '../climbingVault';
import styles from './Climbing.module.css';

function VaultImage({ vaultKey, name, alt, lazy = false, ...rest }) {
  const holder = useRef(null);
  const [src, setSrc] = useState(null);
  const [visible, setVisible] = useState(!lazy);

  useEffect(() => {
    if (visible || !holder.current) return undefined;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) setVisible(true);
      },
      { rootMargin: '400px' }
    );
    observer.observe(holder.current);
    return () => observer.disconnect();
  }, [visible]);

  useEffect(() => {
    if (!visible) return undefined;
    let cancelled = false;
    setSrc(null);
    imageUrl(vaultKey, name)
      .then((url) => {
        if (!cancelled) setSrc(url);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [visible, vaultKey, name]);

  return src ? (
    <img src={src} alt={alt} {...rest} />
  ) : (
    <span ref={holder} className={styles.pending} aria-hidden="true" />
  );
}

function Gate({ onUnlock }) {
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const submit = async (event) => {
    event.preventDefault();
    if (!password.trim() || busy) return;
    setBusy(true);
    setError('');
    try {
      onUnlock(await unlock(password));
    } catch {
      setError(
        window.isSecureContext
          ? 'That is not it. Try again.'
          : 'This page needs to be opened over https.'
      );
      setBusy(false);
    }
  };

  return (
    <div className={styles.page}>
      <form className={styles.gate} onSubmit={submit}>
        <p className={styles.kicker}>Photos · private</p>
        <h1>Climbing</h1>
        <p className={styles.lede}>
          Photos from the hills, kept for friends and rope partners. Enter the
          password to open them.
        </p>
        <label className="sr-only" htmlFor="vault-password">
          Password
        </label>
        <div className={styles.row}>
          <input
            id="vault-password"
            type="password"
            autoComplete="current-password"
            placeholder="Password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            autoFocus
          />
          <button type="submit" disabled={busy}>
            {busy ? 'Opening…' : 'Open'}
          </button>
        </div>
        <p className={styles.error} role="alert">
          {error}
        </p>
      </form>
    </div>
  );
}

export default function Climbing() {
  const [vault, setVault] = useState(null);
  const [checking, setChecking] = useState(true);
  const [active, setActive] = useState(null); // { place, index }

  useEffect(() => {
    let cancelled = false;
    resume().then((restored) => {
      if (cancelled) return;
      if (restored) setVault(restored);
      setChecking(false);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  const step = useCallback(
    (delta) =>
      setActive((current) => {
        if (!current) return current;
        const count = current.place.photos.length;
        return { ...current, index: (current.index + delta + count) % count };
      }),
    []
  );

  useEffect(() => {
    if (!active) return undefined;
    const onKey = (event) => {
      if (event.key === 'Escape') setActive(null);
      if (event.key === 'ArrowRight') step(1);
      if (event.key === 'ArrowLeft') step(-1);
    };
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKey);
    };
  }, [active, step]);

  if (checking) return <div className={styles.page} />;
  if (!vault) return <Gate onUnlock={setVault} />;

  const { key, index } = vault;
  const total = index.places.reduce((sum, place) => sum + place.photos.length, 0);
  const shown = active ? active.place.photos[active.index] : null;

  const lockUp = () => {
    lock();
    clearImages();
    setActive(null);
    setVault(null);
  };

  return (
    <div className={styles.page}>
      <header className={styles.hero}>
        <p className={styles.kicker}>Photos · private · {total} photos</p>
        <h1>Climbing</h1>
        <p className={styles.lede}>
          {index.places.length} albums by place, each in date order. Tap any photo
          to see it full size.
        </p>
        <nav className={styles.places} aria-label="Places">
          {index.places.map((place) => (
            <a key={place.id} href={`#${place.id}`}>
              {place.name} <span>{place.photos.length}</span>
            </a>
          ))}
          <button type="button" onClick={lockUp}>
            Lock
          </button>
        </nav>
      </header>

      {index.places.map((place) => (
        <section key={place.id} id={place.id} className={styles.place}>
          <div className={styles.placeHead}>
            <h2>{place.name}</h2>
            <p>
              {place.region} · {place.when}
            </p>
          </div>
          <div className={styles.grid}>
            {place.photos.map((photo, i) => (
              <button
                key={photo.id}
                type="button"
                className={styles.card}
                style={{ aspectRatio: `${photo.w} / ${photo.h}` }}
                onClick={() => setActive({ place, index: i })}
                aria-label={`${place.name}, photo ${i + 1} of ${place.photos.length}`}
              >
                <VaultImage vaultKey={key} name={`${photo.id}-s`} alt="" lazy />
                <span className={styles.date}>{photo.when}</span>
              </button>
            ))}
          </div>
        </section>
      ))}

      {shown ? (
        <div
          className={styles.lightbox}
          role="dialog"
          aria-modal="true"
          aria-label={active.place.name}
          onClick={() => setActive(null)}
        >
          <button
            type="button"
            className={styles.close}
            aria-label="Close"
            onClick={() => setActive(null)}
          >
            ✕
          </button>
          <button
            type="button"
            className={`${styles.arrow} ${styles.prev}`}
            aria-label="Previous photo"
            onClick={(event) => {
              event.stopPropagation();
              step(-1);
            }}
          >
            ←
          </button>
          <VaultImage
            key={shown.id}
            vaultKey={key}
            name={`${shown.id}-l`}
            alt={`${active.place.name}, ${shown.when}`}
            onClick={(event) => event.stopPropagation()}
          />
          <button
            type="button"
            className={`${styles.arrow} ${styles.next}`}
            aria-label="Next photo"
            onClick={(event) => {
              event.stopPropagation();
              step(1);
            }}
          >
            →
          </button>
          <div className={styles.lightboxMeta}>
            <strong>{active.place.name}</strong>
            <span>
              {shown.when} · {active.index + 1} / {active.place.photos.length}
            </span>
          </div>
        </div>
      ) : null}
    </div>
  );
}
