// src/components/__tests__/BioModal.test.tsx

import { describe, it, expect, vi, beforeEach, afterEach, Mock } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import BioModal from '../BioModal';
import { Person } from '../../types';

// Мок-персона для тестов
const mockPerson: Person = {
    id: 1,
    name: 'Карл Великий',
    role: 'Император Запада',
    dates: '742-814',
    bio: 'Великий правитель франков.',
    x: 100,
    y: 200,
};

// Мок-персона без биографии
const mockPersonNoBio: Person = {
    ...mockPerson,
    bio: '',
};

describe('BioModal', () => {
    let onClose: Mock;
    let onDelete: Mock;

    beforeEach(() => {
        onClose = vi.fn();
        onDelete = vi.fn();
    });

    afterEach(() => {
        vi.restoreAllMocks();
    });

    const renderModal = (person = mockPerson) =>
        render(<BioModal node={person} onClose={onClose} onDelete={onDelete} />);

    // === Тест 1: Отображение данных ===
    it('рендерит имя персоны', () => {
        renderModal();
        expect(screen.getByText('Карл Великий')).toBeInTheDocument();
    });

    // Тест 2: Рендерит роль
    it('рендерит роль', () => {
        renderModal();
        expect(screen.getByText('Император Запада')).toBeInTheDocument();
    });

    // Тест 3: Рендерит даты
    it('рендерит даты', () => {
        renderModal();
        expect(screen.getByText('742-814')).toBeInTheDocument();
    });

    // Тест 4: Рендерит биографию
    it('рендерит биографию', () => {
        renderModal();
        expect(screen.getByText('Великий правитель франков.')).toBeInTheDocument();
    });

    // Тест 5: Показывает первую букву имени в аватаре
    it('показывает первую букву имени в аватаре', () => {
        renderModal();
        expect(screen.getByText('К')).toBeInTheDocument();
    });

    // === Тест 6: Фолбэк для пустой биографии ===
    it('показывает фолбэк, если биография пустая', () => {
        renderModal(mockPersonNoBio);
        expect(screen.getByText('Биография не заполнена.')).toBeInTheDocument();
    });

    // === Тест 7: Кнопка Закрыть ===
    it('кнопка Закрыть вызывает onClose', async () => {
        const user = userEvent.setup();
        renderModal();
        await user.click(screen.getByRole('button', { name: 'Закрыть' }));
        expect(onClose).toHaveBeenCalledTimes(1);
    });

    // === Тест 8-9: Кнопка Удалить (с confirm!) ===
    it('кнопка Удалить вызывает onDelete при подтверждении', async () => {
        vi.spyOn(window, 'confirm').mockReturnValue(true);
        const user = userEvent.setup();
        renderModal();
        await user.click(screen.getByRole('button', { name: 'Удалить' }));
        
        // Проверяем, что confirm вызван с правильным текстом
        expect(window.confirm).toHaveBeenCalledWith(
            'Удалить Карл Великий? Все связи будут удалены.'
        );
        expect(onDelete).toHaveBeenCalledWith(1);
    });

    it('кнопка Удалить НЕ вызывает onDelete при отмене', async () => {
        vi.spyOn(window, 'confirm').mockReturnValue(false);
        const user = userEvent.setup();
        renderModal();
        await user.click(screen.getByRole('button', { name: 'Удалить' }));
        expect(onDelete).not.toHaveBeenCalled();
    });

    // === Тест 10-11: Логика overlay ===
    it('клик по фону (overlay) закрывает модалку', () => {
        renderModal();
        const overlay = screen.getByText('Карл Великий').closest('.modal-overlay')!;
        fireEvent.click(overlay);
        expect(onClose).toHaveBeenCalledTimes(1);
    });

    it('клик по самой модалке НЕ закрывает её', () => {
        renderModal();
        const modal = screen.getByText('Карл Великий').closest('.modal')!;
        fireEvent.click(modal);
        expect(onClose).not.toHaveBeenCalled();
    });
});