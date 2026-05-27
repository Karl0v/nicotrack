# NicoTrack 🚬🔥🫧

Персональний трекер сигарет, стіків та нікотинових подушок.

## Локальний запуск

```bash
npm install
npm run dev
```

Відкрий http://localhost:5173/nicotrack/

## Збірка

```bash
npm run build
```

Готові файли будуть у папці `dist/`

## GitHub Pages — автодеплой

Після кожного `git push` на гілку `main` — сайт автоматично оновлюється.

### Перший раз:

1. Створи репозиторій з назвою `nicotrack` на github.com
2. Завантаж всі файли:
   ```bash
   git init
   git add .
   git commit -m "init"
   git remote add origin https://github.com/ТВІ_НІКНЕЙМ/nicotrack.git
   git push -u origin main
   ```
3. Зайди в Settings → Pages → Source: **GitHub Actions**
4. За ~1 хвилину сайт буде доступний на:
   `https://ТВІ_НІКНЕЙМ.github.io/nicotrack/`

### Додати на головний екран телефону:

**Android (Chrome):** три крапки → "Додати на головний екран"  
**iPhone (Safari):** кнопка "Поділитись" → "На початковий екран"
