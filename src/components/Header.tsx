// src/components/Header.tsx

import { useState, useEffect } from 'react';

function Header() {
    const [isVisible, setIsVisible] = useState(true);
    const [, setLastScrollY] = useState(0);

    useEffect(() => {
        const handleScroll = () => {
            const currentScrollY = window.scrollY;
            
            // Хедер исчезает, когда скролл больше 100px
            if (currentScrollY > 100) {
                setIsVisible(false);
            } else {
                setIsVisible(true);
            }
            
            setLastScrollY(currentScrollY);
        };

        window.addEventListener('scroll', handleScroll, { passive: true });
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    return (
        <header className={`site-header ${isVisible ? 'visible' : 'hidden'}`}>
            <div className="header-content">
                <h1 className="header-title">Мировое Древо</h1>
                <nav className="header-nav">
                    <a href="/" className="nav-link">Главная</a>
                    <a href="/tree" className="nav-link active">Древо</a>
                    <a href="/chronicles" className="nav-link">Хроники</a>
                    <a href="/about" className="nav-link">О проекте</a>
                </nav>
            </div>
        </header>
    );
}

export default Header;