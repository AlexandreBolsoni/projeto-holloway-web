import type { ReactNode } from 'react';
import { Camera, ChevronLeft, Heart } from 'lucide-react';
import { compressImage } from '../../lib/community';
import { Link } from '../Link';

export type Notify = (message: string) => void;

export interface UnderlineOptionsProps<T extends string> {
  label: string;
  options: { value: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
}

/** Escolha entre poucas opções, marcada só pela linha embaixo. */
export function UnderlineOptions<T extends string>({
  label,
  options,
  value,
  onChange,
}: UnderlineOptionsProps<T>) {
  return (
    <div role="group" aria-label={label} className="flex flex-wrap gap-x-7 gap-y-1">
      {options.map((option) => {
        const isActive = option.value === value;
        return (
          <button
            key={option.value}
            type="button"
            aria-pressed={isActive}
            onClick={() => onChange(option.value)}
            className={`min-h-11 border-b-2 text-base transition-colors ${
              isActive
                ? 'border-accent text-accent'
                : 'border-transparent text-muted hover:text-ink'
            }`}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}

export function FieldLabel({ htmlFor, children }: { htmlFor: string; children: ReactNode }) {
  return (
    <label htmlFor={htmlFor} className="block text-[15px] text-muted">
      {children}
    </label>
  );
}

export function BackLink({ to, children }: { to: string; children: ReactNode }) {
  return (
    <Link
      to={to}
      className="-ml-1 inline-flex min-h-11 items-center gap-2 text-base text-muted hover:text-ink"
    >
      <ChevronLeft aria-hidden="true" strokeWidth={1.7} className="h-6 w-6" />
      {children}
    </Link>
  );
}

export interface ImagePickerProps {
  value: string | null;
  onChange: (dataUrl: string | null) => void;
  onNotify: Notify;
  label?: string;
}

export function ImagePicker({
  value,
  onChange,
  onNotify,
  label = 'Anexar um print',
}: ImagePickerProps) {
  const handleSelect = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const input = event.target;
    const file = input.files?.[0];
    if (!file) return;
    try {
      onChange(await compressImage(file));
    } catch {
      onNotify('Escolha uma imagem PNG, JPG ou WebP.');
    }
    // Permite escolher o mesmo arquivo de novo depois de remover
    input.value = '';
  };

  return (
    <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
      {value && (
        <img
          src={value}
          alt="Prévia da imagem escolhida"
          className="h-16 w-16 rounded-md object-cover"
        />
      )}
      <label className="text-link focus-within:outline-2 focus-within:outline-offset-4 focus-within:outline-accent">
        <Camera aria-hidden="true" strokeWidth={1.7} className="h-6 w-6" />
        <span>{value ? 'Trocar imagem' : label}</span>
        <input type="file" accept="image/*" onChange={handleSelect} className="sr-only" />
      </label>
      {value && (
        <button type="button" onClick={() => onChange(null)} className="text-link">
          Remover
        </button>
      )}
    </div>
  );
}

export interface LikeButtonProps {
  count: number;
  isLiked: boolean;
  onToggle: () => void;
}

export function LikeButton({ count, isLiked, onToggle }: LikeButtonProps) {
  return (
    <button
      type="button"
      aria-pressed={isLiked}
      aria-label={`Curtir, ${count} ${count === 1 ? 'curtida' : 'curtidas'}`}
      onClick={onToggle}
      className={`inline-flex min-h-11 min-w-11 items-center gap-2 text-base transition-colors ${
        isLiked ? 'text-accent' : 'text-muted hover:text-ink'
      }`}
    >
      <Heart
        aria-hidden="true"
        strokeWidth={1.7}
        className={`h-6 w-6 ${isLiked ? 'fill-current' : ''}`}
      />
      {count}
    </button>
  );
}

export function GithubLink({ handle }: { handle: string }) {
  return (
    <a
      href={`https://github.com/${encodeURIComponent(handle)}`}
      target="_blank"
      rel="noopener noreferrer"
      className="text-link"
    >
      GitHub: {handle}
    </a>
  );
}
