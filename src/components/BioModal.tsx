// src/components/BioModal.tsx

import { Person } from '../types';

interface BioModalProps {
    node: Person;
    onClose: () => void;
    onDelete: (nodeId: number) => void;
}

function BioModal({ node, onClose, onDelete }: BioModalProps) {
    const handleOverlayClick = (e: React.MouseEvent) => {
        if (e.target === e.currentTarget) onClose();
    };

    const handleDelete = () => {
        if (window.confirm(`Удалить ${node.name}? Все связи будут удалены.`)) {
            onDelete(node.id);
        }
    };

    return (
        <div className="modal-overlay" onClick={handleOverlayClick}>
            <div className="modal">
                <div className="bio-header">
                    <div className="bio-avatar">{node.name.charAt(0)}</div>
                    <div>
                        <div className="bio-name">{node.name}</div>
                        <div className="bio-role">{node.role}</div>
                    </div>
                </div>
                <div className="bio-dates">{node.dates}</div>
                <div className="bio-text">{node.bio || 'Биография не заполнена.'}</div>
                <div className="modal-buttons">
                    <button className="btn btn-secondary" onClick={onClose}>Закрыть</button>
                    <button className="btn btn-danger" onClick={handleDelete}>Удалить</button>
                </div>
            </div>
        </div>
    );
}

export default BioModal;