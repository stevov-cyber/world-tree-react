import React, { useRef, useState, useCallback, useEffect } from 'react';
import { Person } from '../types';
import { parseDateRange } from '../utils/treeLogic';

interface TimelineAxisProps {
  minYear: number;
  maxYear: number;
  nodes: Person[];
  selectedRange?: [number, number] | null;
  onRangeChange?: (range: [number, number] | null) => void;
}

const getTickStep = (min: number, max: number): number => {
  const range = max - min;
  if (range <= 100) return 10;
  if (range <= 500) return 50;
  if (range <= 1000) return 100;
  return 200;
};

const formatYear = (year: number): string => {
  return year < 0 ? `${Math.abs(year)} до н.э.` : year.toString();
};

// ЧИСТАЯ ФУНКЦИЯ: позиция в процентах (0..100) → год.
// Вынесена отдельно, чтобы её можно было тестировать без мыши и браузера.
export const percentToYear = (percent: number, niceMin: number, niceMax: number): number => {
  const clamped = Math.max(0, Math.min(100, percent)); // зажимаем в 0..100
  const span = niceMax - niceMin;
  if (span === 0) return niceMin; // защита от деления на ноль
  return Math.round(niceMin + (clamped / 100) * span);
};

export const TimelineAxis: React.FC<TimelineAxisProps> = ({
  minYear,
  maxYear,
  nodes,
  selectedRange = null,
  onRangeChange,
}) => {
  const step = getTickStep(minYear, maxYear);
  const niceMin = Math.floor(minYear / step) * step;
  const niceMax = Math.ceil(maxYear / step) * step;
  const span = niceMax - niceMin;

  const svgRef = useRef<SVGSVGElement>(null);
  const [dragStart, setDragStart] = useState<number | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  // год → позиция в процентах на шкале
  const pct = (year: number) =>
    span === 0 ? 0 : Math.max(0, Math.min(100, ((year - niceMin) / span) * 100));

  // координата мыши (clientX) → год на шкале
  const clientXToYear = useCallback(
    (clientX: number) => {
      const el = svgRef.current;
      if (!el) return niceMin;
      const rect = el.getBoundingClientRect();
      if (rect.width === 0) return niceMin; // защита (jsdom)
      const percent = ((clientX - rect.left) / rect.width) * 100;
      return percentToYear(percent, niceMin, niceMax);
    },
    [niceMin, niceMax]
  );

  const handleMouseDown = (e: React.MouseEvent) => {
    if (e.button !== 0) return; // только левая кнопка
    const year = clientXToYear(e.clientX);
    setDragStart(year);
    setIsDragging(true);
    e.preventDefault();
  };

  // Вешаем move/up на window, чтобы можно было тянуть и за пределы шкалы
  useEffect(() => {
    if (!isDragging) return;

    const handleMove = (e: MouseEvent) => {
      if (dragStart == null) return;
      const cur = clientXToYear(e.clientX);
      const start = Math.min(dragStart, cur);
      const end = Math.max(dragStart, cur);
      onRangeChange?.([start, end]);
    };

    const handleUp = (e: MouseEvent) => {
      if (dragStart != null) {
        const cur = clientXToYear(e.clientX);
        // Если почти не двигались — это клик, а не выделение → сбрасываем
        if (Math.abs(cur - dragStart) <= 1) {
          onRangeChange?.(null);
        }
      }
      setDragStart(null);
      setIsDragging(false);
    };

    window.addEventListener('mousemove', handleMove);
    window.addEventListener('mouseup', handleUp);
    return () => {
      window.removeEventListener('mousemove', handleMove);
      window.removeEventListener('mouseup', handleUp);
    };
  }, [isDragging, dragStart, clientXToYear, onRangeChange]);

  const ticks: number[] = [];
  for (let year = niceMin; year <= niceMax; year += step) ticks.push(year);

  const markers = nodes
    .map((p) => {
      const parsed = parseDateRange(p.dates || '');
      const birth = p.birthYear ?? parsed.birth;
      const death = p.deathYear ?? parsed.death ?? birth;
      if (birth == null) return null;
      return { id: p.id, birth, death };
    })
    .filter((m): m is { id: number; birth: number; death: number } => m !== null);

  return (
    <div
      role="img"
      aria-label={`Шкала времени от ${formatYear(minYear)} до ${formatYear(maxYear)}`}
      style={{
        width: '100%',
        padding: '8px 24px 12px',
        boxSizing: 'border-box',
        userSelect: 'none',
      }}
    >
      <svg
        ref={svgRef}
        width="100%"
        height="70"
        style={{ display: 'block', overflow: 'visible', cursor: 'crosshair' }}
        onMouseDown={handleMouseDown}
      >
        {/* Золотая рамка выделения (рисуем ПЕРВОЙ, чтобы была под маркерами) */}
        {selectedRange && (
          <rect
            data-testid="timeline-selection"
            x={`${pct(selectedRange[0])}%`}
            y="8"
            width={`${pct(selectedRange[1]) - pct(selectedRange[0])}%`}
            height="44"
            fill="#d4af37"
            opacity="0.18"
            stroke="#d4af37"
            strokeWidth="1"
          />
        )}

        {/* Основная линия */}
        <line x1="0" y1="30" x2="100%" y2="30" stroke="#d4af37" strokeWidth="2" />

        {/* Полоски жизней */}
        {markers.map((m) => {
          const x1 = pct(m.birth);
          const x2 = pct(m.death);
          if (x1 === x2) {
            return (
              <circle
                key={`m-${m.id}`}
                data-testid="timeline-marker"
                cx={`${x1}%`}
                cy="18"
                r="3"
                fill="#d4af37"
                opacity="0.7"
              />
            );
          }
          return (
            <line
              key={`m-${m.id}`}
              data-testid="timeline-marker"
              x1={`${x1}%`}
              x2={`${x2}%`}
              y1="18"
              y2="18"
              stroke="#d4af37"
              strokeWidth="3"
              opacity="0.55"
              strokeLinecap="round"
            />
          );
        })}

        {/* Метки-годы */}
        {ticks.map((year) => {
          const percent = pct(year);
          return (
            <g key={year}>
              <line x1={`${percent}%`} y1="24" x2={`${percent}%`} y2="36" stroke="#d4af37" strokeWidth="2" />
              <text x={`${percent}%`} y="58" textAnchor="middle" fontSize="13" fill="#c9c2a6">
                {formatYear(year)}
              </text>
            </g>
          );
        })}
      </svg>

      {/* Подпись выделенного диапазона + кнопка сброса */}
      {selectedRange && (
        <div
          data-testid="timeline-range-label"
          style={{
            textAlign: 'center',
            marginTop: '6px',
            color: '#d4af37',
            fontSize: '14px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '10px',
          }}
        >
          <span>
            Выделено: {formatYear(selectedRange[0])} — {formatYear(selectedRange[1])}
          </span>
          <button
            onClick={() => onRangeChange?.(null)}
            style={{
              background: 'transparent',
              border: '1px solid #d4af37',
              color: '#d4af37',
              borderRadius: '4px',
              padding: '2px 8px',
              cursor: 'pointer',
              fontSize: '12px',
            }}
          >
            × сбросить
          </button>
        </div>
      )}
    </div>
  );
};