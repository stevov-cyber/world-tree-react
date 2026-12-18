// src/components/__tests__/AddPersonModal.test.tsx

import { describe, it, expect, vi, beforeEach, afterEach, Mock } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import AddPersonModal from '../AddPersonModal';
import { Person } from '../../types';

// Мок-персоны для списка
const mockNodes: Person[] = [
    {
        id: 1,
        name: 'Карл Великий',
        role: 'Император Запада',
        dates: '742-814',
        bio: 'Великий правитель франков.',
        x: 100,
        y: 200,
    },
    {
        id: 2,
        name: 'Хильдегарда',
        role: 'Королева',
        dates: '758-783',
        bio: 'Третья жена Карла.',
        x: 300,
        y: 200,
    },
];

describe('AddPersonModal', () => {
    let onClose: Mock;
    let onAdd: Mock;

    beforeEach(() => {
        onClose = vi.fn();
        onAdd = vi.fn();
    });

    afterEach(() => {
        vi.restoreAllMocks();
    });

    const renderModal = (nodes = mockNodes) =>
        render(<AddPersonModal nodes={nodes} onClose={onClose} onAdd={onAdd} />);

    // === Тест 1: Рендер формы ===
    it('рендерит заголовок формы', () => {
        renderModal();
        expect(screen.getByText('Добавить персону')).toBeInTheDocument();
    });

    // Тест 2: Рендерит все поля ввода
    it('рендерит поля имени, роли, дат и биографии', () => {
        renderModal();
        expect(screen.getByLabelText(/Имя/i)).toBeInTheDocument();
        expect(screen.getByLabelText(/Титул|Роль/i)).toBeInTheDocument();
        expect(screen.getByLabelText(/Годы жизни/i)).toBeInTheDocument();
        expect(screen.getByLabelText(/Биография/i)).toBeInTheDocument();
    });

    // Тест 3: Рендерит селект связи
    it('рендерит селект для выбора типа связи', () => {
        renderModal();
        expect(screen.getByLabelText(/Тип связи/i)).toBeInTheDocument();
    });

    // === Тест 4: Ввод в поля ===
    it('позволяет вводить имя', async () => {
        const user = userEvent.setup();
        renderModal();
        const nameInput = screen.getByLabelText(/Имя/i) as HTMLInputElement;
        await user.type(nameInput, 'Людовик');
        expect(nameInput.value).toBe('Людовик');
    });

    // === Тест 5: Выбор типа связи показывает выбор персоны ===
    it('показывает поля Отец и Мать при выборе "Как ребёнка от союза"', async () => {
        const user = userEvent.setup();
        renderModal();
        const relationSelect = screen.getByLabelText(/Тип связи/i) as HTMLSelectElement;
        await user.selectOptions(relationSelect, 'child');
        expect(screen.getByLabelText(/Отец/i)).toBeInTheDocument();
        expect(screen.getByLabelText(/Мать/i)).toBeInTheDocument();
    });

    // Тест 6: Выбор "супруг" показывает поле названия союза
    it('показывает поле названия союза при выборе "Как супруга/супругу"', async () => {
        const user = userEvent.setup();
        renderModal();
        const relationSelect = screen.getByLabelText(/Тип связи/i) as HTMLSelectElement;
        await user.selectOptions(relationSelect, 'spouse');
        expect(screen.getByLabelText(/Название союза/i)).toBeInTheDocument();
    });

    // Тест 7: Без связи — скрыты дополнительные поля
    it('не показывает выбор персоны и название союза при "Без связи"', () => {
        renderModal();
        expect(screen.queryByLabelText(/Выберите персону/i)).not.toBeInTheDocument();
        expect(screen.queryByLabelText(/Название союза/i)).not.toBeInTheDocument();
    });

    // === Тест 8: Отправка формы с валидными данными ===
    it('вызывает onAdd с правильными данными при отправке формы', async () => {
        const user = userEvent.setup();
        renderModal();

        const nameInput = screen.getByLabelText(/Имя/i) as HTMLInputElement;
        const roleInput = screen.getByLabelText(/Титул|Роль/i) as HTMLInputElement;
        const datesInput = screen.getByLabelText(/Годы жизни/i) as HTMLInputElement;
        const bioInput = screen.getByLabelText(/Биография/i) as HTMLTextAreaElement;

        await user.type(nameInput, 'Людовик');
        await user.type(roleInput, 'Король');
        await user.type(datesInput, '778-840');
        await user.type(bioInput, 'Сын Карла.');

        const submitButton = screen.getByRole('button', { name: 'Добавить' });
        await user.click(submitButton);

        expect(onAdd).toHaveBeenCalledWith({
            name: 'Людовик',
            role: 'Король',
            dates: '778-840',
            bio: 'Сын Карла.',
            relation: '',
            fatherId: null,
            motherId: null,
            unionLabel: '',
        });
    });

    // === Тест 9: Отправка с пустым именем показывает alert ===
    it('показывает alert и не вызывает onAdd при пустом имени', async () => {
        vi.spyOn(window, 'alert').mockImplementation(() => {});
        const user = userEvent.setup();
        renderModal();

        const submitButton = screen.getByRole('button', { name: 'Добавить' });
        await user.click(submitButton);

        expect(window.alert).toHaveBeenCalledWith('Имя обязательно!');
        expect(onAdd).not.toHaveBeenCalled();
    });

    // === Тест 10: Кнопка Отмена ===
    it('кнопка Отмена вызывает onClose', async () => {
        const user = userEvent.setup();
        renderModal();
        await user.click(screen.getByRole('button', { name: 'Отмена' }));
        expect(onClose).toHaveBeenCalledTimes(1);
    });

    // === Тест 11: Overlay ===
    it('клик по фону (overlay) закрывает модалку', () => {
        renderModal();
        const overlay = screen.getByText('Добавить персону').closest('.modal-overlay')!;
        fireEvent.click(overlay);
        expect(onClose).toHaveBeenCalledTimes(1);
    });

    it('клик по самой модалке НЕ закрывает её', () => {
        renderModal();
        const modal = screen.getByText('Добавить персону').closest('.modal')!;
        fireEvent.click(modal);
        expect(onClose).not.toHaveBeenCalled();
    });
});