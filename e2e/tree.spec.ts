// e2e/tree.spec.ts
import { test, expect } from '@playwright/test';

test.describe('Мировое Древо - главная страница', () => {
    test('заголовок виден на странице', async ({ page }) => {
        // Открываем главную страницу
        await page.goto('http://localhost:5173/');
        
        // Проверяем, что заголовок "Мировое Древо" виден
        await expect(page.locator('.header-title')).toContainText('Мировое Древо');
    });

    test('навигация содержит ссылки', async ({ page }) => {
        await page.goto('http://localhost:5173/');
        
        // Проверяем, что есть ссылки навигации
        const navLinks = page.locator('nav a');
        await expect(navLinks).toHaveCount(4); // Главная, Древо, Хроники, О проекте
    });

    test('кнопка экспорта PNG видна на странице древа', async ({ page }) => {
        await page.goto('http://localhost:5173/tree');
        
        // Проверяем, что кнопка экспорта есть
        const exportBtn = page.getByRole('button', { name: /экспорт png/i });
        await expect(exportBtn).toBeVisible();
    });
});

test.describe('Таймлайн - фильтрация по годам', () => {
    test('drag на шкале времени фильтрует карточки', async ({ page }) => {
        // 1. Открываем страницу древа
        await page.goto('http://localhost:5173/tree');
        
        // 2. Ждём, что шкала времени появилась
        const timeline = page.locator('.timeline-wrapper svg');
        await expect(timeline).toBeVisible();
        
        // 3. Получаем координаты SVG-элемента
        const box = await timeline.boundingBox();
        if (!box) throw new Error('Timeline SVG not found');
        
        // Вычисляем точки для drag (30% и 50% ширины)
        const startX = box.x + box.width * 0.3;
        const endX = box.x + box.width * 0.5;
        const centerY = box.y + box.height / 2;
        
        // 4. Делаем drag: зажимаем мышь, тянем, отпускаем
        await page.mouse.move(startX, centerY);
        await page.mouse.down();
        await page.waitForTimeout(50); // Небольшая задержка для надёжности
        await page.mouse.move(endX, centerY);
        await page.waitForTimeout(50);
        await page.mouse.up();
        
        // 5. Проверяем, что появилась рамка выделения
        const selection = page.locator('[data-testid="timeline-selection"]');
        await expect(selection).toBeVisible();
        
        // 6. Проверяем, что есть затемнённые карточки (Playwright-стиль)
        const dimmedCards = page.locator('.king-card.gen-filtered');
        await expect(dimmedCards).not.toHaveCount(0);
        
        // 7. Нажимаем кнопку «× сбросить»
        const resetBtn = page.getByText('× сбросить');
        await expect(resetBtn).toBeVisible();
        await resetBtn.click();
        
        // 8. Проверяем, что выделение исчезло
        await expect(selection).not.toBeVisible();
        
        // 9. Проверяем, что карточки снова яркие (нет gen-filtered)
        await expect(dimmedCards).toHaveCount(0);
    });
});