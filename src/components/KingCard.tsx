// src/components/KingCard.tsx

import { useState, useRef, useEffect } from 'react';
import { Person } from '../types';
import { getGeneration, getGenerationClass } from '../utils/generations';

interface KingCardProps {
    node: Person;
    onCardClick: (node: Person) => void;
    onCardDrag: (nodeId: number, x: number, y: number) => void;
    isFiltered?: boolean;
    animationDelay?: number; // ← НОВЫЙ ПРОП
    unionColor?: string;  // ← ДОБАВИТЬ
    isHighlighted?: boolean;
}

function KingCard({ node, onCardClick, onCardDrag, isFiltered, animationDelay = 0, unionColor, isHighlighted = false }: KingCardProps) {
    const [isDragging, setIsDragging] = useState(false);
    const [hasAnimated, setHasAnimated] = useState(false); // ← НОВОЕ
    const hasMoved = useRef(false);
    const startPos = useRef({ x: 0, y: 0 });
    const initialNodePos = useRef({ x: 0, y: 0 });
    const MOVE_THRESHOLD = 5;

    const generation = getGeneration(node);
    const genClass = getGenerationClass(generation);

    // Анимация появляется только один раз при загрузке
    useEffect(() => {
        if (animationDelay > 0 && !hasAnimated) {
            const timer = setTimeout(() => {
                setHasAnimated(true);
            }, animationDelay);
            return () => clearTimeout(timer);
        } else {
            setHasAnimated(true);
        }
    }, [animationDelay, hasAnimated]);

    const handleMouseDown = (e: React.MouseEvent) => {
        if (e.button === 2 || (e.button === 0 && e.shiftKey)) return;
        
        setIsDragging(true);
        hasMoved.current = false;
        startPos.current = { x: e.clientX, y: e.clientY };
        initialNodePos.current = { x: node.x, y: node.y };
        e.stopPropagation();
    };

    const handleMouseMove = (e: React.MouseEvent) => {
        if (!isDragging) return;

        const dx = e.clientX - startPos.current.x;
        const dy = e.clientY - startPos.current.y;

        if (Math.abs(dx) > MOVE_THRESHOLD || Math.abs(dy) > MOVE_THRESHOLD) {
            hasMoved.current = true;
        }

        if (!hasMoved.current) return;

        onCardDrag(node.id, initialNodePos.current.x + dx, initialNodePos.current.y + dy);
    };

    const handleMouseUp = () => {
        if (!isDragging) return;
        setIsDragging(false);

        if (!hasMoved.current) {
            onCardClick(node);
        }
    };

    return (
        <div
            className={`king-card ${genClass} ${isDragging ? 'dragging' : ''} ${isFiltered ? 'gen-filtered' : ''} ${hasAnimated ? 'animate-card' : ''} ${isHighlighted ? 'highlighted' : ''}`}
            style={{
                left: `${node.x}px`,
                top: `${node.y}px`,
                zIndex: isDragging ? 10 : 2,
                animationDelay: hasAnimated ? `${animationDelay}ms` : '0ms',
            }}
            onMouseDown={handleMouseDown}
            onMouseMove={handleMouseMove}
            onMouseUp={handleMouseUp}
            onMouseLeave={handleMouseUp}
        >
            {unionColor && <div className="union-dot" style={{ background: unionColor }} />}
            <div className="card-header">
                <div className="card-avatar">{node.name.charAt(0)}</div>
                <div>
                    <div className="card-role">{node.role}</div>
                    <div className="card-title">{node.name}</div>
                </div>
            </div>
            <div className="card-dates">{node.dates}</div>
        </div>
    );
}

export default KingCard;