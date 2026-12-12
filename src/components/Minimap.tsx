// src/components/Minimap.tsx

import { useMemo, useEffect, useState } from 'react';
import { Person, Edge, Position, ContainerSize } from '../types';

const MINIMAP_W = 240;
const MINIMAP_H = 160;
const MINIMAP_PADDING = 15;
const PERSON_W = 220;
const PERSON_H = 150;

interface MinimapProps {
    nodes: Person[];
    edges: Edge[];
    pan: Position;
    zoom: number;
    containerSize: ContainerSize;
    onNavigate: (newPan: Position) => void;
}

interface Bounds {
    minX: number;
    minY: number;
    maxX: number;
    maxY: number;
}

function Minimap({ nodes, edges, pan, zoom, containerSize, onNavigate }: MinimapProps) {
    const [actualContainerSize, setActualContainerSize] = useState(containerSize);

    // Обновляем размер при изменении
    useEffect(() => {
        setActualContainerSize(containerSize);
    }, [containerSize]);

    const { bounds, miniScale, offsetX, offsetY } = useMemo(() => {
        if (nodes.length === 0) {
            return {
                bounds: { minX: 0, minY: 0, maxX: 1000, maxY: 1000 },
                miniScale: 1, offsetX: 0, offsetY: 0
            };
        }
        let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
        nodes.forEach(n => {
            minX = Math.min(minX, n.x);
            minY = Math.min(minY, n.y);
            maxX = Math.max(maxX, n.x + PERSON_W);
            maxY = Math.max(maxY, n.y + PERSON_H);
        });
        const bounds: Bounds = { minX, minY, maxX, maxY };
        const totalW = maxX - minX;
        const totalH = maxY - minY;
        const scaleX = (MINIMAP_W - MINIMAP_PADDING * 2) / totalW;
        const scaleY = (MINIMAP_H - MINIMAP_PADDING * 2) / totalH;
        const miniScale = Math.min(scaleX, scaleY);
        const offsetX = (MINIMAP_W - totalW * miniScale) / 2;
        const offsetY = (MINIMAP_H - totalH * miniScale) / 2;
        return { bounds, miniScale, offsetX, offsetY };
    }, [nodes]);

    const toMini = (x: number, y: number) => ({
        x: (x - bounds.minX) * miniScale + offsetX,
        y: (y - bounds.minY) * miniScale + offsetY,
    });

    // Расчёт viewport на миникарте
    const vpLeft = -pan.x / zoom;
    const vpTop = -pan.y / zoom;
    const vpWidth = actualContainerSize.width / zoom;
    const vpHeight = actualContainerSize.height / zoom;
    
    const vp = toMini(vpLeft, vpTop);
    const vpW = vpWidth * miniScale;
    const vpH = vpHeight * miniScale;

    const handleViewportDrag = (e: React.MouseEvent) => {
        e.preventDefault();
        e.stopPropagation();
        const startX = e.clientX;
        const startY = e.clientY;
        const startPan = { ...pan };

        const onMove = (ev: MouseEvent) => {
            const dx = ev.clientX - startX;
            const dy = ev.clientY - startY;
            onNavigate({
                x: startPan.x - (dx / miniScale) * zoom,
                y: startPan.y - (dy / miniScale) * zoom,
            });
        };
        const onUp = () => {
            document.removeEventListener('mousemove', onMove);
            document.removeEventListener('mouseup', onUp);
        };
        document.addEventListener('mousemove', onMove);
        document.addEventListener('mouseup', onUp);
    };

    const handleClick = (e: React.MouseEvent<SVGSVGElement>) => {
        const target = e.target as SVGElement;
        if (target.tagName !== 'svg') return;
        const rect = e.currentTarget.getBoundingClientRect();
        const clickX = e.clientX - rect.left;
        const clickY = e.clientY - rect.top;
        const worldX = (clickX - offsetX) / miniScale + bounds.minX;
        const worldY = (clickY - offsetY) / miniScale + bounds.minY;
        onNavigate({
            x: actualContainerSize.width / 2 - worldX * zoom,
            y: actualContainerSize.height / 2 - worldY * zoom,
        });
    };

    return (
        <div className="minimap">
            <div className="minimap-header">Обзор древа</div>
            <svg
                className="minimap-svg"
                width={MINIMAP_W}
                height={MINIMAP_H}
                onClick={handleClick}
            >
                {edges.map((edge, idx) => {
                    const s = nodes.find(n => n.id === edge.source);
                    const t = nodes.find(n => n.id === edge.target);
                    if (!s || !t) return null;
                    const p1 = toMini(s.x + PERSON_W / 2, s.y + PERSON_H);
                    const p2 = toMini(t.x + PERSON_W / 2, t.y);
                    return (
                        <line
                            key={idx}
                            x1={p1.x} y1={p1.y}
                            x2={p2.x} y2={p2.y}
                            className="minimap-edge"
                        />
                    );
                })}
                {nodes.map(n => {
                    const c = toMini(n.x + PERSON_W / 2, n.y + PERSON_H / 2);
                    return (
                        <circle
                            key={n.id}
                            cx={c.x}
                            cy={c.y}
                            r={4}
                            className="minimap-node"
                            onClick={(e) => {
                                e.stopPropagation();
                                onNavigate({
                                    x: actualContainerSize.width / 2 - (n.x + PERSON_W / 2) * zoom,
                                    y: actualContainerSize.height / 2 - (n.y + PERSON_H / 2) * zoom,
                                });
                            }}
                        />
                    );
                })}
                <rect
                    x={vp.x}
                    y={vp.y}
                    width={vpW}
                    height={vpH}
                    className="minimap-viewport"
                    onMouseDown={handleViewportDrag}
                />
            </svg>
        </div>
    );
}

export default Minimap;