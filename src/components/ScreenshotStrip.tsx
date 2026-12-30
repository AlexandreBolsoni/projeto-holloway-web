import { useRef, useState, type PointerEvent } from 'react';
import type { GameScreenshot } from '../data/mockData';
import { Lightbox } from './Lightbox';

const DRAG_THRESHOLD_PX = 6;

/** Fila de telas: rola com o dedo, com o teclado ou arrastando com o mouse. Clique amplia. */
export function ScreenshotStrip({ shots, label }: { shots: GameScreenshot[]; label: string }) {
  const trackRef = useRef<HTMLDivElement | null>(null);
  const dragRef = useRef({ active: false, startX: 0, startScroll: 0, moved: 0 });
  const [expanded, setExpanded] = useState<GameScreenshot | null>(null);

  const handlePointerDown = (event: PointerEvent<HTMLDivElement>) => {
    const track = trackRef.current;
    if (!track) return;
    // No toque o navegador já rola sozinho; aqui é só o mouse
    dragRef.current = {
      active: event.pointerType === 'mouse' && event.button === 0,
      startX: event.clientX,
      startScroll: track.scrollLeft,
      moved: 0,
    };
  };

  const handlePointerMove = (event: PointerEvent<HTMLDivElement>) => {
    const track = trackRef.current;
    const drag = dragRef.current;
    if (!track || !drag.active) return;
    if (event.buttons === 0) {
      drag.active = false;
      return;
    }
    const delta = event.clientX - drag.startX;
    drag.moved = Math.max(drag.moved, Math.abs(delta));
    if (drag.moved > DRAG_THRESHOLD_PX) {
      track.scrollLeft = drag.startScroll - delta;
    }
  };

  const stopDragging = () => {
    dragRef.current.active = false;
  };

  return (
    <>
      <div
        ref={trackRef}
        role="group"
        aria-label={label}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={stopDragging}
        onPointerLeave={stopDragging}
        className="page-x no-scrollbar mt-8 flex cursor-grab gap-6 overflow-x-auto py-1 select-none active:cursor-grabbing"
      >
        {shots.map((shot) => (
          <figure key={shot.id} className="w-[264px] flex-none">
            <button
              type="button"
              aria-label={`Ampliar: ${shot.title}`}
              onClick={() => {
                if (dragRef.current.moved <= DRAG_THRESHOLD_PX) setExpanded(shot);
              }}
              className="block cursor-[inherit] rounded-md"
            >
              <img
                src={shot.imageSrc}
                alt={shot.imageAlt}
                width={264}
                height={469}
                loading="lazy"
                draggable={false}
                className="block h-[469px] w-[264px] rounded-md object-cover"
              />
            </button>
            <figcaption className="title mt-3.5 text-[23px] leading-[1.1]">
              {shot.title}
            </figcaption>
          </figure>
        ))}
      </div>

      {expanded && (
        <Lightbox
          src={expanded.imageSrc}
          alt={expanded.imageAlt}
          onClose={() => setExpanded(null)}
        />
      )}
    </>
  );
}

export default ScreenshotStrip;
