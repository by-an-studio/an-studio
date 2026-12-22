"use client";

import Image, { type ImageProps } from "next/image";
import { useEffect, useRef, useState } from "react";

// Todas las imágenes se piden al cargar la página (no al acercarse con el
// scroll). Las que se ven al entrar esperan a estar todas descargadas (con un
// tope de tiempo) y entonces aparecen todas a la vez.
const BATCH_MS = 400; // imágenes montadas a la vez = mismo grupo
const MAX_WAIT_MS = 1200; // tope de espera por si alguna tarda mucho

type Entry = {
  el: HTMLImageElement;
  batch: Batch;
  loaded: boolean;
  revealed: boolean;
  reveal: () => void;
};
type Batch = { startedAt: number; entries: Set<Entry>; flushed: boolean };

let currentBatch: Batch | null = null;

function isVisible(el: HTMLElement) {
  const r = el.getBoundingClientRect();
  return r.width > 0 && r.bottom > 0 && r.top < window.innerHeight && r.right > 0 && r.left < window.innerWidth;
}

function getBatch(): Batch {
  const now = performance.now();
  if (!currentBatch || now - currentBatch.startedAt > BATCH_MS) {
    const batch: Batch = { startedAt: now, entries: new Set(), flushed: false };
    currentBatch = batch;
    setTimeout(() => flush(batch), MAX_WAIT_MS);
  }
  return currentBatch;
}

// Muestra a la vez todas las imágenes visibles ya descargadas del grupo.
function flush(batch: Batch) {
  if (batch.flushed) return;
  batch.flushed = true;
  for (const e of batch.entries) {
    if (e.loaded && !e.revealed && isVisible(e.el)) {
      e.revealed = true;
      e.reveal();
    }
  }
}

function onEntryLoaded(entry: Entry) {
  entry.loaded = true;
  const { batch } = entry;
  // Fuera de la pantalla, o el grupo ya se mostró: aparece en cuanto carga.
  if (batch.flushed || !isVisible(entry.el)) {
    entry.revealed = true;
    entry.reveal();
    return;
  }
  const visible = [...batch.entries].filter((e) => isVisible(e.el));
  if (visible.every((e) => e.loaded)) flush(batch);
}

export function FadeImage({
  className,
  alt,
  loading,
  revealTogether = true,
  ...props
}: ImageProps & {
  /** false: la imagen aparece en cuanto carga, sin esperar a las demás (p. ej. el grid de Work). */
  revealTogether?: boolean;
}) {
  const [loaded, setLoaded] = useState(false);
  const imgRef = useRef<HTMLImageElement>(null);
  const entryRef = useRef<Entry | null>(null);
  const hasLoadedRef = useRef(false);

  useEffect(() => {
    if (!revealTogether || !imgRef.current) return;
    const batch = getBatch();
    const entry: Entry = {
      el: imgRef.current,
      batch,
      loaded: false,
      revealed: false,
      reveal: () => setLoaded(true),
    };
    entryRef.current = entry;
    batch.entries.add(entry);
    // Puede que la imagen ya estuviera cargada (caché) antes de este efecto.
    if (hasLoadedRef.current) onEntryLoaded(entry);
    return () => {
      batch.entries.delete(entry);
      entry.reveal = () => {};
      entryRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [props.src]);

  return (
    <Image
      {...props}
      alt={alt}
      ref={imgRef}
      // Sin «priority», next/image cargaría en diferido; aquí se pide todo al entrar.
      loading={props.priority ? undefined : loading ?? "eager"}
      onLoad={(e) => {
        hasLoadedRef.current = true;
        if (!revealTogether) setLoaded(true);
        else if (entryRef.current && !entryRef.current.loaded) onEntryLoaded(entryRef.current);
        props.onLoad?.(e);
      }}
      className={`${className ?? ""} transition-opacity duration-700 ${
        loaded ? "opacity-100" : "opacity-0"
      }`}
    />
  );
}
