"use client"

import Link from "next/link"
import { useEffect, useState } from "react"
import { CreditCard, TrendingUp, Wallet } from "lucide-react"

const steps = [
  {
    step: "Шаг 1",
    title: "Зарегистрируйся",
    description: "Создай профиль креатора за несколько минут.",
    icon: CreditCard,
    color: "bg-blue-500",
  },
  {
    step: "Шаг 2",
    title: "Выполняй задания",
    description: "Выбирай кампании и публикуй контент.",
    icon: TrendingUp,
    color: "bg-green-500",
  },
  {
    step: "Шаг 3",
    title: "Получи оплату",
    description: "Выводи заработанные средства удобным способом.",
    icon: Wallet,
    color: "bg-primary",
  },
]

export function HowItWorks() {
  const [time, setTime] = useState(0)

  useEffect(() => {
    let lastTime = performance.now()
    let frameId: number

    const update = (now: number) => {
      const delta = now - lastTime
      lastTime = now
      setTime((prev) => (prev + delta) % 6000)
      frameId = requestAnimationFrame(update)
    }

    frameId = requestAnimationFrame(update)
    return () => cancelAnimationFrame(frameId)
  }, [])

  const progress = time < 2000 ? (time / 2000) * 100 : 100
  const balance = time < 2000 ? 0 : time < 4000 ? ((time - 2000) / 2000) * 1000 : 1000
  const showCheck = time >= 4000

  return (
    <section className="py-16 sm:py-24 bg-muted/30">
      <style>{`
        @keyframes draw-check {
          to {
            stroke-dashoffset: 0;
          }
        }
        @keyframes circle-scale {
          0% { transform: scale(0); opacity: 0; }
          100% { transform: scale(1); opacity: 1; }
        }
        .animate-draw-check {
          stroke-dasharray: 30;
          stroke-dashoffset: 30;
          animation: draw-check 0.4s ease-out 0.2s forwards;
        }
        .animate-circle-scale {
          transform-origin: center;
          animation: circle-scale 0.3s cubic-bezier(0.34, 1.56, 0.64, 1) forwards;
        }
      `}</style>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center mb-12">
          <h2 className="text-3xl sm:text-4xl font-bold text-foreground mb-4">
            Зарабатывай на контенте в 3 шага
          </h2>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            ContentUp помогает креаторам находить задания от брендов и получать оплату за результат.
          </p>
        </div>

        {/* Steps Grid */}
        <div className="grid md:grid-cols-3 gap-6 mb-12">
          {steps.map((item, index) => (
            <div
              key={index}
              className="relative bg-card rounded-3xl p-6 border border-border hover:shadow-lg transition-shadow"
            >
              {/* Step Badge */}
              <div className="flex items-center gap-2 mb-6">
                <span className={`w-8 h-8 rounded-full ${item.color} flex items-center justify-center`}>
                  <item.icon className="w-4 h-4 text-white" />
                </span>
                <span className="text-sm font-medium text-muted-foreground">{item.step}</span>
              </div>

              {/* Content */}
              <h3 className="text-xl font-bold text-foreground mb-2">{item.title}</h3>
              <p className="text-muted-foreground">{item.description}</p>

              {/* Preview Card */}
              <div className="mt-6 p-4 bg-muted/50 rounded-2xl">
                {index === 0 && (
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-muted-foreground">Интеграция</span>
                      <span className="text-xs bg-primary/10 text-primary px-2 py-0.5 rounded-full">Работает на Kaspi.kz</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 rounded-full bg-muted" />
                      <div className="flex-1 h-2 bg-muted rounded-full overflow-hidden">
                        <div 
                          className="h-full bg-primary rounded-full" 
                          style={{ width: `${progress}%` }}
                        />
                      </div>
                      <div className="w-8 h-8 rounded-full bg-muted" />
                    </div>
                  </div>
                )}
                {index === 1 && (
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-muted-foreground">Доступно к выводу</span>
                    </div>
                    <span className="text-2xl font-bold text-foreground inline-block min-w-[150px]">
                      ${balance.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </span>
                  </div>
                )}
                {index === 2 && (
                  <div className="flex items-center gap-4 h-[56px]">
                    <div className="w-12 h-12 rounded-full bg-green-500/10 flex items-center justify-center overflow-hidden">
                      {showCheck ? (
                        <div className="animate-circle-scale flex items-center justify-center w-full h-full">
                          <svg className="w-6 h-6 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" className="animate-draw-check" />
                          </svg>
                        </div>
                      ) : (
                        <div className="w-6 h-6" />
                      )}
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Выплата отправлена</p>
                      <p className="font-semibold text-foreground">$1,500.00</p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>

        {/* CTA */}
        <div className="text-center">
          <Link
            href="/auth"
            className="inline-flex items-center gap-2 bg-primary text-primary-foreground px-6 py-3 rounded-full font-semibold hover:opacity-90 transition-opacity shadow-lg shadow-primary/25"
          >
            Начать зарабатывать
          </Link>
          <div className="flex items-center justify-center gap-2 mt-4">
            <div className="flex -space-x-2">
              {[
                "/avatars/anime-1.png",
                "/avatars/kazakh-1.png",
                "/avatars/anime-2.png",
                "/avatars/kazakh-2.png",
                "/avatars/anime-3.png"
              ].map((src, i) => (
                <img
                  key={i}
                  src={src}
                  alt="Avatar"
                  className="w-6 h-6 rounded-full object-cover border-2 border-background"
                />
              ))}
            </div>
            <span className="text-sm text-muted-foreground">Нам доверяют многие креаторы</span>
          </div>
        </div>
      </div>
    </section>
  )
}
