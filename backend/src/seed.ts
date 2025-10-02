import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function main() {
  const ideas = [
    'Добавить персональные треки обучения',
    'Игровые достижения и бейджи',
    'Оффлайн-режим мобильного приложения',
    'Рекомендации по слабым местам',
    'Еженедельные челленджи',
    'Родительская аналитика прогресса',
    'Геймифицированные уроки по математике',
    'Сложные логические квесты',
    'Соревнования между классами',
    'Интеграция с Google Classroom'
  ]
  for (const title of ideas) {
    await prisma.idea.upsert({
      where: { title },
      update: {},
      create: { title }
    })
  }
}

main().finally(async () => {
  await prisma.$disconnect()
})
