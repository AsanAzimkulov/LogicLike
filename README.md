# LogicLike Ideas Voting

Приложение для голосования за идеи с лимитом 10 голосов с одного IP.

## Быстрый старт

Требования: Node.js 18+, Docker, Docker Compose.

1) Запустите БД:
```bash
docker compose up -d
```

2) Бэкенд:
```bash
cd backend
# создайте .env по примеру
# DATABASE_URL="postgresql://logiclike:logiclike@localhost:5432/logiclike?schema=public"
# PORT=4000
# CORS_ORIGIN=http://localhost:5173
# TRUST_PROXY=true
npm ci
npx prisma generate
npm run prisma:migrate
npm run prisma:seed
npm run dev
```
API: `http://localhost:4000`

3) Фронтенд:
```bash
cd ../frontend
npm ci
npm run dev
```
UI: `http://localhost:5173`

## Переменные окружения
`backend/.env` — см. пример выше.

## Архитектура
- Лимит: не более 10 разных идей на один IP.
- Повторное голосование за ту же идею запрещено.
- IP учитывает заголовок `X-Forwarded-For`.
