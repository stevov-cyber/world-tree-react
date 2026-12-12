// src/pages/HomePage.tsx

import { Link } from 'react-router-dom';

function HomePage() {
    return (
        <div className="page home-page">
            <div className="hero">
                <h1>Мировое Древо Всех Королей</h1>
                <p className="subtitle">Интерактивная визуализация королевских династий</p>
                <div className="hero-buttons">
                    <Link to="/tree" className="btn btn-primary btn-large">
                        Открыть Древо
                    </Link>
                    <Link to="/chronicles" className="btn btn-secondary btn-large">
                        Хроники
                    </Link>
                </div>
            </div>
            
            <div className="features">
                <div className="feature-card">
                    <div className="feature-icon">👑</div>
                    <h3>Королевские династии</h3>
                    <p>Исследуйте связи между монархами разных эпох и стран</p>
                </div>
                <div className="feature-card">
                    <div className="feature-icon">🗺️</div>
                    <h3>Интерактивная карта</h3>
                    <p>Перемещайтесь по древу, масштабируйте, ищите персонажей</p>
                </div>
                <div className="feature-card">
                    <div className="feature-icon">📖</div>
                    <h3>Биографии</h3>
                    <p>Читайте истории жизни каждого монарха</p>
                </div>
            </div>
        </div>
    );
}

export default HomePage;