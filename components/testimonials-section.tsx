"use client"

import Link from "next/link"
import useEmblaCarousel from "embla-carousel-react"
import { ChevronLeft, ChevronRight } from "lucide-react"
import { useCallback } from "react"

const testimonials = [
  {
    name: "Alex",
    quote: "Я получил значительный доход просто выкладывая короткие видео. Платформа сделала это невероятно простым.",
    revenue: "11 000$ чистой прибыли",
    period: "за 30 дней",
  },
  {
    name: "Jordan",
    quote: "Одно короткое видео изменило для меня всё. Эта платформа — настоящий прорыв.",
    revenue: "30 500$ заработано",
    period: "с февраля 2025",
  },
  {
    name: "Taylor",
    quote: "Начал с нуля и теперь стабильно зарабатываю каждый месяц. Возможность, которая меняет жизнь.",
    revenue: "От 0 до 10 000$/мес",
    period: "за 2 месяца",
  },
  {
    name: "Morgan",
    quote: "Лучшее решение, которое я принял, — присоединиться к этой платформе. Теперь я занимаюсь контентом фулл-тайм.",
    revenue: "8 500$ заработано",
    period: "за первый месяц",
  },
  {
    name: "Casey",
    quote: "Простой процесс, реальные выплаты. Рекомендую всем, кто хочет монетизировать свой контент.",
    revenue: "Всего 15 000$",
    period: "за 6 недель",
  },
]

export function TestimonialsSection() {
  const [emblaRef, emblaApi] = useEmblaCarousel({
    align: "start",
    loop: true,
    slidesToScroll: 1,
  })

  const scrollPrev = useCallback(() => {
    if (emblaApi) emblaApi.scrollPrev()
  }, [emblaApi])

  const scrollNext = useCallback(() => {
    if (emblaApi) emblaApi.scrollNext()
  }, [emblaApi])

  return (
    <section className="py-16 sm:py-24 bg-card">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center mb-12">
          <span className="inline-block px-4 py-1.5 bg-muted rounded-full text-sm font-medium text-muted-foreground border border-border mb-4">
            Истории успеха
          </span>
          <h2 className="text-3xl sm:text-4xl font-bold text-foreground mb-4">
            Посмотри, как зарабатывают другие
          </h2>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            Узнай, как креаторы получают выплаты уже сегодня, и почему не стоит ждать.
          </p>
        </div>

        {/* Carousel */}
        <div className="relative">
          {/* Left/Right Fade & Blur Overlays */}
          <div className="absolute left-0 top-0 bottom-0 w-12 bg-gradient-to-r from-card to-transparent z-10 pointer-events-none backdrop-blur-[0.2px]" />
          <div className="absolute right-0 top-0 bottom-0 w-12 bg-gradient-to-l from-card to-transparent z-10 pointer-events-none backdrop-blur-[0.2px]" />

          <div className="overflow-hidden" ref={emblaRef}>
            <div className="flex gap-6">
              {testimonials.map((testimonial, index) => (
                <div
                  key={index}
                  className="flex-[0_0_100%] sm:flex-[0_0_50%] lg:flex-[0_0_33.333%] min-w-0"
                >
                  <div className="bg-gradient-to-br from-neutral-800 to-neutral-900 rounded-3xl p-6 h-full text-white">
                    {/* Avatar */}
                    <div className="flex items-center gap-3 mb-6">
                      <div className="w-12 h-12 rounded-full bg-gradient-to-br from-primary/40 to-primary/20" />
                      <span className="font-semibold text-lg">{testimonial.name}</span>
                    </div>

                    {/* Quote */}
                    <p className="text-white/80 mb-6 leading-relaxed">
                      &ldquo;{testimonial.quote}&rdquo;
                    </p>

                    {/* Revenue */}
                    <div className="pt-4 border-t border-white/10">
                      <p className="text-sm text-white/60 mb-1">Заработано:</p>
                      <p className="text-xl font-bold text-primary">
                        {testimonial.revenue} <span className="text-white/60 font-normal text-sm">{testimonial.period}</span>
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Navigation */}
          <div className="flex items-center justify-center gap-4 mt-8">
            <button
              onClick={scrollPrev}
              className="w-10 h-10 rounded-full border border-border flex items-center justify-center hover:bg-muted transition-colors"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <div className="flex gap-2">
              {testimonials.map((_, index) => (
                <button
                  key={index}
                  className="w-2 h-2 rounded-full bg-muted hover:bg-primary transition-colors"
                  onClick={() => emblaApi?.scrollTo(index)}
                />
              ))}
            </div>
            <button
              onClick={scrollNext}
              className="w-10 h-10 rounded-full border border-border flex items-center justify-center hover:bg-muted transition-colors"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>
        </div>


      </div>
    </section>
  )
}
