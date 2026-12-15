import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import { TimelineAxis, percentToYear } from '../TimelineAxis';
import { Person } from '../../types';

describe('TimelineAxis', () => {
  const mockNodes: Person[] = [];

  it('рендерит ось с корректными метками для небольшого диапазона (шаг 10)', () => {
    render(<TimelineAxis minYear={1990} maxYear={2020} nodes={mockNodes} />);
    
    // Проверяем, что ключевые годы отобразились
    expect(screen.getByText('1990')).toBeInTheDocument();
    expect(screen.getByText('2000')).toBeInTheDocument();
    expect(screen.getByText('2010')).toBeInTheDocument();
    expect(screen.getByText('2020')).toBeInTheDocument();
  });

  it('рендерит ось с корректными метками для большого диапазона (шаг 100)', () => {
    // Диапазон 1000 лет → шаг должен быть 100
    render(<TimelineAxis minYear={400} maxYear={1400} nodes={mockNodes} />);
    
    expect(screen.getByText('700')).toBeInTheDocument();
    expect(screen.getByText('800')).toBeInTheDocument();
    expect(screen.getByText('900')).toBeInTheDocument();
    expect(screen.getByText('1000')).toBeInTheDocument();
    
    // Убеждаемся, что промежуточные годы (например, 750) НЕ отрисованы текстом (чтобы не было каши)
    expect(screen.queryByText('750')).not.toBeInTheDocument();
  });

  it('корректно форматирует годы до н.э.', () => {
    render(<TimelineAxis minYear={-100} maxYear={50} nodes={mockNodes} />);
    
    expect(screen.getByText('100 до н.э.')).toBeInTheDocument();
    expect(screen.getByText('0')).toBeInTheDocument(); // Или 50, в зависимости от шага
  });

  it('имеет корректные ARIA-атрибуты для доступности', () => {
    render(<TimelineAxis minYear={800} maxYear={900} nodes={mockNodes} />);
    const svg = screen.getByRole('img'); // ← было 'timer'
    expect(svg).toHaveAttribute('aria-label', 'Шкала времени от 800 до 900');
  });
    it('рисует маркер жизни для персоны с годами', () => {
    const nodes = [
      { id: 1, name: 'Карл', birthYear: 742, deathYear: 814 } as Person,
    ];
    render(<TimelineAxis minYear={700} maxYear={900} nodes={nodes} />);
    expect(screen.getAllByTestId('timeline-marker')).toHaveLength(1);
  });

  it('не рисует маркер для персоны без годов', () => {
    const nodes = [
      { id: 1, name: 'Загадка', dates: 'древность' } as Person,
    ];
    render(<TimelineAxis minYear={700} maxYear={900} nodes={nodes} />);
    expect(screen.queryAllByTestId('timeline-marker')).toHaveLength(0);
  });

    it('не рисует выделение, когда selectedRange = null', () => {
    render(<TimelineAxis minYear={700} maxYear={900} nodes={[]} />);
    expect(screen.queryByTestId('timeline-selection')).not.toBeInTheDocument();
  });

  it('рисует рамку и подпись, когда selectedRange задан', () => {
    render(<TimelineAxis minYear={700} maxYear={900} nodes={[]} selectedRange={[742, 814]} />);
    expect(screen.getByTestId('timeline-selection')).toBeInTheDocument();
    expect(screen.getByTestId('timeline-range-label')).toHaveTextContent('742');
    expect(screen.getByTestId('timeline-range-label')).toHaveTextContent('814');
  });

  it('кнопка «сбросить» вызывает onRangeChange(null)', () => {
    const onRangeChange = vi.fn();
    render(
      <TimelineAxis minYear={700} maxYear={900} nodes={[]} selectedRange={[742, 814]} onRangeChange={onRangeChange} />
    );
    fireEvent.click(screen.getByText('× сбросить'));
    expect(onRangeChange).toHaveBeenCalledWith(null);
  });

  describe('percentToYear', () => {
    it('0% = начало шкалы', () => expect(percentToYear(0, 550, 900)).toBe(550));
    it('100% = конец шкалы', () => expect(percentToYear(100, 550, 900)).toBe(900));
    it('50% = середина', () => expect(percentToYear(50, 550, 900)).toBe(725));
    it('зажимает значения больше 100%', () => expect(percentToYear(120, 550, 900)).toBe(900));
    it('зажимает значения меньше 0%', () => expect(percentToYear(-10, 550, 900)).toBe(550));
    it('безопасна при нулевом диапазоне', () => expect(percentToYear(50, 700, 700)).toBe(700));
  });
});