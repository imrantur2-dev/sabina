# Sabina Beauty Shop

Демо-витрина косметики: поиск, акции, подборки, быстрый просмотр, корзина и заказ в WhatsApp.

- `src/data/catalog.ts`: товары, акции и категории
- `src/config/store.ts`: телефон, номер для заказов, адреса, доставка, `sheetId`
- `data/catalog.csv`: тот же каталог таблицей, для импорта в Google Таблицы
- `src/assets/products`: фото товаров (имя файла указывается в каталоге)

**Google Таблица.** Каталог сайт берёт из [таблицы](https://docs.google.com/spreadsheets/d/1a0aHn-boo3cGRy-OeYng0n7hCy7-d6_SQ_SYlJkOPPA/edit), слайды карусели на листе «Акции», инструкция на листе «Как пользоваться». Если она недоступна, показывается каталог из `src/data/catalog.ts`.

`npm run dev` запускает сайт, `npm run build` собирает его в `docs`, `npm run build:single` в один файл.

**Cloudflare Pages.** Подключите репозиторий, команду сборки оставьте пустой, папка сборки `docs`. Каждый push в `main` обновляет сайт. `functions/sheet.js` отдаёт таблицу через кэш.

**Запуск для покупателей.** В `src/config/store.ts`: `demo: false`, номер магазина в `orderWhatsapp`, адрес сайта в `site`. Затем `npm run build` и push.
