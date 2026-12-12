// src/App.tsx

import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Header from './components/Header';
import Footer from './components/Footer';
import ScrollToTopButton from './components/ScrollToTopButton'
import HomePage from './pages/HomePage';
import FamilyTree from './components/FamilyTree';
import ChroniclesPage from './pages/ChroniclesPage';
import AboutPage from './pages/AboutPage';
import './App.css';

function App() {
    return (
        <Router>
            <div className="app">
                <Header />
                <main className="app-main">
                    <Routes>
                        <Route path="/" element={<HomePage />} />
                        <Route path="/tree" element={<FamilyTree />} />
                        <Route path="/chronicles" element={<ChroniclesPage />} />
                        <Route path="/about" element={<AboutPage />} />
                    </Routes>
                </main>
                <Footer />
                <ScrollToTopButton />
            </div>
        </Router>
    );
}

export default App;