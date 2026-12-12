// src/pages/AboutPage.tsx

function AboutPage() {
    return (
        <div className="page about-page">
            <h1>О проекте</h1>
            
            <div className="about-content">
                <section className="about-section">
                    <h2>Мировое Древо Всех Королей</h2>
                    <p>
                        Это интерактивное приложение для визуализации генеалогических связей 
                        между монархами разных эпох и стран. Проект создан с использованием 
                        React и TypeScript.
                    </p>
                </section>

                <section className="about-section">
                    <h2>Возможности</h2>
                    <ul>
                        <li>🗺️ Интерактивное древо с перетаскиванием карточек</li>
                        <li>🔍 Поиск и фильтрация по эпохам</li>
                        <li>💍 Отображение браков и связей</li>
                        <li>📖 Биографии каждой персоны</li>
                        <li>➕ Добавление новых персон и связей</li>
                        <li>📥 Экспорт и импорт данных в JSON</li>
                        <li>🧭 Поиск кратчайшего пути между персонами (BFS)</li>
                        <li>⚖️ Автоматическое выравнивание древа</li>
                    </ul>
                </section>

                <section className="about-section">
                    <h2>Технологии</h2>
                    <div className="tech-stack">
                        <span className="tech-badge">React</span>
                        <span className="tech-badge">TypeScript</span>
                        <span className="tech-badge">Vite</span>
                        <span className="tech-badge">SVG</span>
                        <span className="tech-badge">LocalStorage</span>
                    </div>
                </section>

                <section className="about-section">
                    <h2>Автор</h2>
                    <p>
                        Проект разработан в рамках изучения React, TypeScript и алгоритмов. 
                        Все данные исторических персон взяты из открытых источников.
                    </p>
                </section>
            </div>
        </div>
    );
}

export default AboutPage;