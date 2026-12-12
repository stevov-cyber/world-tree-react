// src/components/UnionBlock.tsx

import { useState, useEffect } from 'react';
import { Union } from '../types';

interface UnionBlockProps {
    union: Union;
    animationDelay?: number; // ← НОВЫЙ ПРОП
}

function UnionBlock({ union, animationDelay = 0 }: UnionBlockProps) {
    const [hasAnimated, setHasAnimated] = useState(false);
    const icon = union.type === 'marriage' ? '💍' : '❤️';
    const className = `union-block ${union.type === 'mistress' ? 'mistress' : ''}`;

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

    return (
        <div
            className={`${className} ${hasAnimated ? 'animate-union' : ''}`}
            style={{
                animationDelay: hasAnimated ? `${animationDelay}ms` : '0ms',
            }}
        >
            <span className="union-icon">{icon}</span>
            {union.label}
        </div>
    );
}

export default UnionBlock;