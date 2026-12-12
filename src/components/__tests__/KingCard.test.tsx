// src/components/__tests__/KingCard.test.tsx

import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import KingCard from '../KingCard';
import { Person } from '../../types';

// Мок-персона для тестов
const mockPerson: Person = {
    id: 1,
    name: 'Карл Великий',
    role: 'Император Запада',
    dates: '742-814',
    bio: 'Великий император франков.',
    x: 100,
    y: 200,
};

describe('KingCard', () => {
    // === Тест 1: Рендерит имя ===
    it('рендерит имя персоны', () => {
        render(
            <KingCard
                node={mockPerson}
                onCardClick={vi.fn()}
                onCardDrag={vi.fn()}
            />
        );
        expect(screen.getByText('Карл Великий')).toBeInTheDocument();
    });

    // Тест 2: Рендерит роль ===
    it('рендерит роль', () => {
        render(
            <KingCard
                node={mockPerson}
                onCardClick={vi.fn()}
                onCardDrag={vi.fn()}
            />
        );
        expect(screen.getByText('Император Запада')).toBeInTheDocument();
    });

    // Тест 3: Рендерит даты ===
    it('рендерит даты', () => {
        render(
            <KingCard
                node={mockPerson}
                onCardClick={vi.fn()}
                onCardDrag={vi.fn()}
            />
        );
        expect(screen.getByText('742-814')).toBeInTheDocument();
    });

    // Тест 4: Показывает первую букву имени в аватаре ===
    it('показывает первую букву имени в аватаре', () => {
        render(
            <KingCard
                node={mockPerson}
                onCardClick={vi.fn()}
                onCardDrag={vi.fn()}
            />
        );
        expect(screen.getByText('К')).toBeInTheDocument();
    });

    // Тест 5: Применяет CSS-класс поколения ===
    it('применяет класс поколения gen-0 для Карла Великого', () => {
        render(
            <KingCard
                node={mockPerson}
                onCardClick={vi.fn()}
                onCardDrag={vi.fn()}
            />
        );
        const card = screen.getByText('Карл Великий').closest('.king-card')!;
        expect(card).toHaveClass('gen-0');
    });

    // Тест 6: Вызывает onCardClick при клике ===
    it('вызывает onCardClick при клике на карточку', async () => {
        const handleClick = vi.fn();
        const user = userEvent.setup();

        render(
            <KingCard
                node={mockPerson}
                onCardClick={handleClick}
                onCardDrag={vi.fn()}
            />
        );

        const card = screen.getByText('Карл Великий').closest('.king-card')!;
        await user.click(card);

        expect(handleClick).toHaveBeenCalledWith(mockPerson);
    });

    // Тест 7: Применяет класс gen-filtered при фильтрации ===
    it('применяет класс gen-filtered когда isFiltered=true', () => {
        render(
            <KingCard
                node={mockPerson}
                onCardClick={vi.fn()}
                onCardDrag={vi.fn()}
                isFiltered={true}
            />
        );
        const card = screen.getByText('Карл Великий').closest('.king-card')!;
        expect(card).toHaveClass('gen-filtered');
    });

    // === Тест 8: mousedown устанавливает режим drag ===
    it('применяет класс dragging при mousedown', () => {
        render(
            <KingCard
                node={mockPerson}
                onCardClick={vi.fn()}
                onCardDrag={vi.fn()}
            />
        );
        const card = screen.getByText('Карл Великий').closest('.king-card')!;
        fireEvent.mouseDown(card, { button: 0 });
        expect(card).toHaveClass('dragging');
    });

    // Тест 9: mousemove без движения не вызывает onCardDrag ===
    it('не вызывает onCardDrag при mousemove без движения', () => {
        const handleDrag = vi.fn();
        render(
            <KingCard
                node={mockPerson}
                onCardClick={vi.fn()}
                onCardDrag={handleDrag}
            />
        );
        const card = screen.getByText('Карл Великий').closest('.king-card')!;
        fireEvent.mouseDown(card, { button: 0, clientX: 100, clientY: 100 });
        fireEvent.mouseMove(card, { clientX: 100, clientY: 100 });
        expect(handleDrag).not.toHaveBeenCalled();
    });

    // Тест 10: mousemove с движением вызывает onCardDrag ===
    it('вызывает onCardDrag при mousemove с движением', () => {
        const handleDrag = vi.fn();
        render(
            <KingCard
                node={mockPerson}
                onCardClick={vi.fn()}
                onCardDrag={handleDrag}
            />
        );
        const card = screen.getByText('Карл Великий').closest('.king-card')!;
        fireEvent.mouseDown(card, { button: 0, clientX: 100, clientY: 100 });
        // Движение больше MOVE_THRESHOLD (5px)
        fireEvent.mouseMove(card, { clientX: 110, clientY: 110 });
        expect(handleDrag).toHaveBeenCalledWith(1, 110, 210);
    });

    // Тест 11: mouseup без движения вызывает onCardClick ===
    it('вызывает onCardClick при mouseup без движения', () => {
        const handleClick = vi.fn();
        render(
            <KingCard
                node={mockPerson}
                onCardClick={handleClick}
                onCardDrag={vi.fn()}
            />
        );
        const card = screen.getByText('Карл Великий').closest('.king-card')!;
        fireEvent.mouseDown(card, { button: 0, clientX: 100, clientY: 100 });
        fireEvent.mouseUp(card);
        expect(handleClick).toHaveBeenCalledWith(mockPerson);
    });

    // Тест 12: mouseup после движения НЕ вызывает onCardClick ===
    it('НЕ вызывает onCardClick при mouseup после движения', () => {
        const handleClick = vi.fn();
        render(
            <KingCard
                node={mockPerson}
                onCardClick={handleClick}
                onCardDrag={vi.fn()}
            />
        );
        const card = screen.getByText('Карл Великий').closest('.king-card')!;
        fireEvent.mouseDown(card, { button: 0, clientX: 100, clientY: 100 });
        fireEvent.mouseMove(card, { clientX: 110, clientY: 110 });
        fireEvent.mouseUp(card);
        expect(handleClick).not.toHaveBeenCalled();
    });

    // Тест 13: mouseleave завершает drag ===
    it('mouseleave завершает drag', () => {
        render(
            <KingCard
                node={mockPerson}
                onCardClick={vi.fn()}
                onCardDrag={vi.fn()}
            />
        );
        const card = screen.getByText('Карл Великий').closest('.king-card')!;
        fireEvent.mouseDown(card, { button: 0, clientX: 100, clientY: 100 });
        expect(card).toHaveClass('dragging');
        fireEvent.mouseLeave(card);
        expect(card).not.toHaveClass('dragging');
    });

    // Тест 14: правый клик игнорируется ===
    it('игнорирует правый клик', () => {
        const handleClick = vi.fn();
        render(
            <KingCard
                node={mockPerson}
                onCardClick={handleClick}
                onCardDrag={vi.fn()}
            />
        );
        const card = screen.getByText('Карл Великий').closest('.king-card')!;
        fireEvent.mouseDown(card, { button: 2 });
        fireEvent.mouseUp(card);
        expect(handleClick).not.toHaveBeenCalled();
    });

    // Тест 15: shift+клик игнорируется ===
    it('игнорирует shift+клик', () => {
        const handleClick = vi.fn();
        render(
            <KingCard
                node={mockPerson}
                onCardClick={handleClick}
                onCardDrag={vi.fn()}
            />
        );
        const card = screen.getByText('Карл Великий').closest('.king-card')!;
        fireEvent.mouseDown(card, { button: 0, shiftKey: true });
        fireEvent.mouseUp(card);
        expect(handleClick).not.toHaveBeenCalled();
    });
});