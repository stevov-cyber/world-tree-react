// src/components/AddPersonModal.tsx

import { useState } from 'react';
import { Person, AddPersonForm } from '../types';

interface AddPersonModalProps {
    nodes: Person[];
    onClose: () => void;
    onAdd: (data: AddPersonForm) => void;
}

function AddPersonModal({ nodes, onClose, onAdd }: AddPersonModalProps) {
    const [name, setName] = useState('');
    const [role, setRole] = useState('');
    const [dates, setDates] = useState('');
    const [bio, setBio] = useState('');
    const [relation, setRelation] = useState<AddPersonForm['relation']>('');
    const [fatherId, setFatherId] = useState('');
    const [motherId, setMotherId] = useState('');
    const [unionLabel, setUnionLabel] = useState('');

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();

        if (!name.trim()) {
            alert('Имя обязательно!');
            return;
        }

        onAdd({
            name: name.trim(),
            role: role.trim() || 'Персона',
            dates: dates.trim(),
            bio: bio.trim(),
            relation,
            fatherId: fatherId ? parseInt(fatherId) : null,
            motherId: motherId ? parseInt(motherId) : null,
            unionLabel: unionLabel.trim(),
        });

        setName('');
        setRole('');
        setDates('');
        setBio('');
        setRelation('');
        setFatherId('');
        setMotherId('');
        setUnionLabel('');
    };

    const handleOverlayClick = (e: React.MouseEvent) => {
        if (e.target === e.currentTarget) onClose();
    };

    return (
        <div className="modal-overlay" onClick={handleOverlayClick}>
            <div className="modal">
                <h3 className="modal-title">Добавить персону</h3>
                <form onSubmit={handleSubmit}>
                    <div className="modal-field">
                        <label htmlFor="name">Имя</label>
                        <input
                            id="name"
                            type="text"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            placeholder="Например: Генрих IV"
                        />
                    </div>
                    <div className="modal-field">
                        <label htmlFor="role">Титул / Роль</label>
                        <input
                            id="role"
                            type="text"
                            value={role}
                            onChange={(e) => setRole(e.target.value)}
                            placeholder="Например: Король Франции"
                        />
                    </div>
                    <div className="modal-field">
                        <label htmlFor="dates">Годы жизни</label>
                        <input
                            id="dates"
                            type="text"
                            value={dates}
                            onChange={(e) => setDates(e.target.value)}
                            placeholder="Например: 1050–1106"
                        />
                    </div>
                    <div className="modal-field">
                        <label htmlFor="bio">Биография</label>
                        <textarea
                            id="bio"
                            value={bio}
                            onChange={(e) => setBio(e.target.value)}
                            placeholder="Краткое описание..."
                        />
                    </div>
                    <div className="modal-field">
                        <label htmlFor="relation">Тип связи</label>
                        <select
                            id="relation"
                            value={relation}
                            onChange={(e) => setRelation(e.target.value as AddPersonForm['relation'])}
                        >
                            <option value="">— Без связи —</option>
                            <option value="child">Как ребёнка от союза</option>
                            <option value="spouse">Как супруга/супругу</option>
                        </select>
                    </div>

                    {/* Если relation === 'child' — показываем два поля: Отец и Мать */}
                    {relation === 'child' && (
                        <>
                            <div className="modal-field">
                                <label htmlFor="fatherId">Отец</label>
                                <select
                                    id="fatherId"
                                    value={fatherId}
                                    onChange={(e) => setFatherId(e.target.value)}
                                >
                                    <option value="">— Неизвестен —</option>
                                    {nodes.map(n => (
                                        <option key={n.id} value={n.id}>{n.name}</option>
                                    ))}
                                </select>
                            </div>
                            <div className="modal-field">
                                <label htmlFor="motherId">Мать</label>
                                <select
                                    id="motherId"
                                    value={motherId}
                                    onChange={(e) => setMotherId(e.target.value)}
                                >
                                    <option value="">— Неизвестна —</option>
                                    {nodes.map(n => (
                                        <option key={n.id} value={n.id}>{n.name}</option>
                                    ))}
                                </select>
                            </div>
                        </>
                    )}

                    {/* Если relation === 'spouse' — показываем одно поле: Супруг/а */}
                    {relation === 'spouse' && (
                        <>
                            <div className="modal-field">
                                <label htmlFor="fatherId">Супруг/а</label>
                                <select
                                    id="fatherId"
                                    value={fatherId}
                                    onChange={(e) => setFatherId(e.target.value)}
                                >
                                    <option value="">— Выберите —</option>
                                    {nodes.map(n => (
                                        <option key={n.id} value={n.id}>{n.name}</option>
                                    ))}
                                </select>
                            </div>
                            <div className="modal-field">
                                <label htmlFor="unionLabel">Название союза</label>
                                <input
                                    id="unionLabel"
                                    type="text"
                                    value={unionLabel}
                                    onChange={(e) => setUnionLabel(e.target.value)}
                                    placeholder="Например: Брак (1070 г.)"
                                />
                            </div>
                        </>
                    )}

                    <div className="modal-buttons">
                        <button type="button" className="btn btn-secondary" onClick={onClose}>
                            Отмена
                        </button>
                        <button type="submit" className="btn btn-primary">
                            Добавить
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}

export default AddPersonModal;