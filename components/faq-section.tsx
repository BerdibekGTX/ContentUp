"use client"

import { useState } from "react"
import { ChevronDown } from "lucide-react"
import Link from "next/link"

const faqs = [
  {
    question: "Что такое ContentUp?",
    answer: "ContentUp — это маркетплейс, где бренды публикуют задания, а креаторы получают оплату за контент.",
  },
  {
    question: "Кто может стать креатором?",
    answer: "Любой пользователь, который создает контент для TikTok, Instagram.",
  },
  {
    question: "Нужны ли тысячи подписчиков?",
    answer: "Нет. Многие задания оценивают качество контента, а не количество подписчиков.",
  },
  {
    question: "Как начать зарабатывать?",
    answer: "Создай профиль, выбери подходящее задание, выполни условия кампании и отправь результат на проверку.",
  },
  {
    question: "Когда я получу оплату?",
    answer: "После проверки выполнения задания средства будут зачислены на твой баланс.",
  },
  {
    question: "Что влияет на мой рейтинг?",
    answer: "Качество контента, соблюдение требований бренда и успешное выполнение кампаний.",
  },
  {
    question: "Что делать, если работу не приняли?",
    answer: "Ты получишь причину отклонения и сможешь исправить замечания, если это предусмотрено условиями кампании.",
  },
  {
    question: "Сколько можно заработать?",
    answer: "Доход зависит от количества выполненных заданий, качества контента и активности на платформе.",
  },
]

export function FAQSection() {
  const [openIndex, setOpenIndex] = useState<number | null>(null)

  return (
    <section className="py-16 sm:py-24 bg-muted/30">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center mb-12">
          <span className="inline-block px-4 py-1.5 bg-card rounded-full text-sm font-medium text-muted-foreground border border-border mb-4">
            Вопросы и ответы
          </span>
          <h2 className="text-3xl sm:text-4xl font-bold text-foreground mb-4">
            Ответы на частые вопросы
          </h2>
          <p className="text-muted-foreground">
            Всё, что нужно знать о работе платформы, в одном месте.
          </p>
        </div>

        {/* FAQ List */}
        <div className="bg-card rounded-3xl border border-border overflow-hidden">
          {faqs.map((faq, index) => (
            <div key={index} className={index !== 0 ? "border-t border-border" : ""}>
              <button
                onClick={() => setOpenIndex(openIndex === index ? null : index)}
                className="w-full flex items-center justify-between p-5 text-left hover:bg-muted/50 transition-colors"
              >
                <span className="font-medium text-foreground pr-4">{faq.question}</span>
                <ChevronDown
                  className={`w-5 h-5 text-muted-foreground flex-shrink-0 transition-transform ${
                    openIndex === index ? "rotate-180" : ""
                  }`}
                />
              </button>
              {openIndex === index && (
                <div className="px-5 pb-5">
                  <p className="text-muted-foreground">{faq.answer}</p>
                </div>
              )}
            </div>
          ))}
        </div>

      </div>
    </section>
  )
}
