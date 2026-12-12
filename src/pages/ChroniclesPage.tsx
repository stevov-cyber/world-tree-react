// src/pages/ChroniclesPage.tsx

import { useState, useEffect } from 'react';
import { TreeData } from '../types';

function ChroniclesPage() {
    const [treeData, setTreeData] = useState<TreeData | null>(null);

    useEffect(() => {
        const saved = localStorage.getItem('worldTreeData');
        if (saved) {
            setTreeData(JSON.parse(saved));
        }
    }, []);

    if (!treeData) {
        return <div className="page chronicles-page"><p>Загрузка...</p></div>;
    }

    return (
        <div className="page chronicles-page">
            <h1>Хроники</h1>
            <p className="page-subtitle">Все персоны древа ({treeData.nodes.length})</p>
            
            <div className="chronicles-list">
                {treeData.nodes.map(node => (
                    <div key={node.id} className="chronicle-card">
                        <div className="chronicle-header">
                            <div className="chronicle-avatar">{node.name.charAt(0)}</div>
                            <div>
                                <h3>{node.name}</h3>
                                <p className="chronicle-role">{node.role}</p>
                            </div>
                        </div>
                        <div className="chronicle-dates">{node.dates}</div>
                        <div className="chronicle-bio">
                            {node.bio || 'Биография не заполнена.'}
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}

export default ChroniclesPage;