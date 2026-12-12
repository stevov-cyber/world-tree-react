// src/vite-env.d.ts

/// <reference types="vite/client" />

// Объявление типов для CSS-импортов
declare module '*.css' {
    const content: string;
    export default content;
}

// Объявление типов для изображений (на будущее)
declare module '*.png' {
    const src: string;
    export default src;
}

declare module '*.jpg' {
    const src: string;
    export default src;
}

declare module '*.svg' {
    const src: string;
    export default src;
}