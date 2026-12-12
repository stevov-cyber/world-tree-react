// src/components/ScrollToTopButton.tsx

import { useState, useEffect } from 'react';

function ScrollToTopButton() {
    const [isVisible, setIsVisible] = useState(false);

    useEffect(() => {
        const handleScroll = () => {
            // Показываем кнопку, когда скролл больше 300px
            if (window.scrollY > 300) {
                setIsVisible(true);
            } else {
                setIsVisible(false);
            }
        };

        window.addEventListener('scroll', handleScroll, { passive: true });
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    const scrollToTop = () => {
        window.scrollTo({
            top: 0,
            behavior: 'smooth',
        });
    };

    return (
        <button
            className={`scroll-to-top ${isVisible ? 'visible' : 'hidden'}`}
            onClick={scrollToTop}
            title="Вернуться наверх"
            aria-label="Вернуться наверх"
        >
            ↑
        </button>
    );
}

export default ScrollToTopButton;