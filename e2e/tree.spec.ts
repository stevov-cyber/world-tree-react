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