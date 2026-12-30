import { useEffect, useRef, type ReactNode } from 'react';
import { X } from 'lucide-react';

export interface LightboxProps {
  src: string;
  alt: string;
  onClose: () => void;
  children?: ReactNode;
}

/** Imagem ampliada. Usa <dialog> nativo: Esc fecha e o foco fica preso dentro. */
export function Lightbox({ src, alt, onClose, children }: LightboxProps) {
  const dialogRef = useRef<HTMLDialogElement | null>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    dialog.showModal();
    return () => dialog.close();
  }, []);

  return (
    <dialog
      ref={dialogRef}
      aria-label={alt}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onClick={(event) => {
        if (event.target === dialogRef.current) onClose();
      }}
      className="m-auto max-h-[96dvh] max-w-[min(94vw,720px)] overflow-y-auto bg-transparent text-ink backdrop:bg-black/85"
    >
      <div className="flex flex-col items-center gap-4 p-1">
        <button
          type="button"
          onClick={onClose}
          aria-label="Fechar imagem"
          className="flex h-11 w-11 items-center justify-center self-end text-ink hover:text-accent"
        >
          <X aria-hidden="true" strokeWidth={1.7} className="h-7 w-7" />
        </button>
        <img
          src={src}
          alt={alt}
          className="max-h-[78dvh] w-auto max-w-full rounded-md object-contain"
        />
        {children}
      </div>
    </dialog>
  );
}

export default Lightbox;
