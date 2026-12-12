// src/components/GenerationLegend.tsx

import { getGenerationColor } from '../utils/generations';

interface GenerationLegendProps {
    generations: number[];
    activeFilter: number | null;
    onFilterChange: (gen: number | null) => void;
}

function GenerationLegend({ generations, activeFilter, onFilterChange }: GenerationLegendProps) {
    // Сортируем поколения от древних к новым
    const sorted = [...generations].sort((a, b) => a - b);

    const handleClick = (gen: number) => {
        // Если кликнули по уже активному — снимаем фильтр
        if (activeFilter === gen) {
            onFilterChange(null);
        } else {
            onFilterChange(gen);
        }
    };

    return (
        <div className="generation-legend">
            <h4>🎨 Поколения</h4>
            {sorted.map(gen => {
                const color = getGenerationColor(gen);
                const isActive = activeFilter === gen;
                return (
                    <div
                        key={gen}
                        className={`legend-item ${isActive ? 'active' : ''}`}
                        onClick={() => handleClick(gen)}
                        title={`Кликни для фильтрации`}
                    >
                        <div
                            className="legend-color"
                            style={{ background: color.border }}
                        />
                        <span>{color.label}</span>
                    </div>
                );
            })}
            {activeFilter !== null && (
                <div
                    className="legend-item"
                    onClick={() => onFilterChange(null)}
                    style={{ marginTop: 8, borderTop: '1px solid rgba(212,175,55,0.3)', paddingTop: 8 }}
                >
                    <span style={{ color: '#d4af37' }}>✖ Сбросить фильтр</span>
                </div>
            )}
        </div>
    );
}

export default GenerationLegend;