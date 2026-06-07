"use client"

import Link from "next/link"
import { useEffect, useState } from "react"

const creatorTypes = ["UGC", "Clips"]

export function HeroSection() {
  const [currentType, setCurrentType] = useState(0)

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentType((prev) => (prev + 1) % creatorTypes.length)
    }, 2000)
    return () => clearInterval(interval)
  }, [])

  return (
    <section className="relative overflow-hidden bg-card">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 pb-24 sm:pt-20 sm:pb-36">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          {/* Left Column */}
          <div className="space-y-6">
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-foreground leading-tight">
              Зарабатывай на видео как{" "}
              <span className="inline-flex items-center gap-2 bg-primary/10 text-primary px-3 py-1 rounded-2xl text-xl sm:text-2xl lg:text-3xl font-bold align-middle">
                {creatorTypes[currentType]}
              </span>{" "}
              креатор
            </h1>
            <p className="text-lg text-muted-foreground">
              Создавай контент для брендов и получай реальный доход за каждое опубликованное видео.
            </p>
            <div className="flex flex-wrap gap-4">
              <Link
                href="/auth"
                className="bg-foreground text-background px-6 py-3 rounded-full font-semibold text-sm hover:opacity-90 transition-opacity"
              >
                Начать зарабатывать
              </Link>
              <Link
                href="/auth"
                className="bg-background text-foreground border border-border px-6 py-3 rounded-full font-semibold text-sm hover:bg-muted transition-colors"
              >
                Посмотреть задания
              </Link>
            </div>
          </div>

          {/* Right Column */}
          <div className="relative pl-6">
            <div className="bg-muted/30 rounded-3xl p-6 border border-border">
              <div className="flex items-center justify-between mb-6">
                <span className="text-sm font-semibold text-muted-foreground">Задания</span>
                <div className="flex -space-x-2">
                  <img src="/avatars/anime-1.png" alt="Avatar" className="w-8 h-8 rounded-full object-cover border-2 border-background" />
                  <img src="/avatars/kazakh-1.png" alt="Avatar" className="w-8 h-8 rounded-full object-cover border-2 border-background" />
                  <img src="/avatars/anime-2.png" alt="Avatar" className="w-8 h-8 rounded-full object-cover border-2 border-background" />
                  <img src="/avatars/kazakh-2.png" alt="Avatar" className="w-8 h-8 rounded-full object-cover border-2 border-background" />
                </div>
              </div>

              <div className="space-y-3">
                {/* Row 1 */}
                <div className="flex items-center justify-between p-4 bg-background rounded-2xl border border-border">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-blue-500" />
                    <span className="font-semibold text-foreground text-sm">Игровая кампания</span>
                  </div>
                  <span className="font-bold text-foreground text-sm">$2,450</span>
                </div>

                {/* Row 2 */}
                <div className="flex items-center justify-between p-4 bg-background rounded-2xl border border-border">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-green-500" />
                    <span className="font-semibold text-foreground text-sm">Технический обзор</span>
                  </div>
                  <span className="font-bold text-foreground text-sm">$1,890</span>
                </div>

                {/* Row 3 with overlapping badge */}
                <div className="flex items-center justify-between p-4 bg-background rounded-2xl border border-border relative h-[72px]">
                  <div className="absolute -left-6 top-1/2 -translate-y-1/2 bg-background border border-border rounded-full py-1.5 px-3 shadow-md flex items-center gap-2 z-10">
                    <div className="flex -space-x-1.5">
                      <img src="/avatars/kazakh-2.png" alt="Avatar" className="w-5 h-5 rounded-full object-cover border border-background" />
                      <img src="/avatars/anime-1.png" alt="Avatar" className="w-5 h-5 rounded-full object-cover border border-background" />
                      <img src="/avatars/kazakh-1.png" alt="Avatar" className="w-5 h-5 rounded-full object-cover border border-background" />
                    </div>
                    <span className="text-xs text-muted-foreground font-semibold">Новые креаторы</span>
                  </div>
                  <div className="w-10" />
                  <span className="font-bold text-foreground text-sm ml-auto">$3,200</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}