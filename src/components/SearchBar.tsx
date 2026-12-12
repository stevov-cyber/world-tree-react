// src/components/SearchBar.tsx

import { useMemo } from 'react';
import { Person } from '../types';

interface SearchBarProps {
    nodes: Person[];
    searchTerm: string;
    onSearchChange: (value: string) => void;
    epochFilter: string;
    onEpochChange: (value: string) => void;
}

function SearchBar({ nodes, searchTerm, onSearchChange, epochFilter, onEpochChange }: SearchBarProps) {
    const centuries = useMemo(() => {
        const set = new Set<number>();
        nodes.forEach(n => {
            if (!n.dates) return;
            const match = n.dates.match(/(\d{3,4})/);
            if (match) set.add(Math.ceil(parseInt(match[1]) / 100));
        });
        return Array.from(set).sort((a, b) => a - b);
    }, [nodes]);

    return (
        <div className="search-bar">
            <div className="search-box">
                <input
                    type="text"
                    value={searchTerm}
                    onChange={(e) => onSearchChange(e.target.value)}
                    placeholder="🔍 Поиск по имени..."
                />
            </div>
            <select value={epochFilter} onChange={(e) => onEpochChange(e.target.value)}>
                <option value="">Все эпохи</option>
                {centuries.map(c => (
                    <option key={c} value={c}>{c} век</option>
                ))}
            </select>
        </div>
    );
}

export default SearchBar;