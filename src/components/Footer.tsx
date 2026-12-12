// src/components/Footer.tsx

function Footer() {
    return (
        <footer className="site-footer">
            <div className="footer-content">
                <div className="footer-section">
                    <h5>О проекте</h5>
                    <p>Мировое Древо — интерактивная визуализация королевских династий.</p>
                </div>
                <div className="footer-section">
                    <h5>Навигация</h5>
                    <p><a href="/tree">Древо</a></p>
                    <p><a href="/chronicles">Хроники</a></p>
                    <p><a href="/about">О проекте</a></p>
                </div>
            </div>
            <div className="footer-bottom">
                <p>&copy; 2026 Мировое Древо. Все права защищены.</p>
            </div>
        </footer>
    );
}

export default Footer;