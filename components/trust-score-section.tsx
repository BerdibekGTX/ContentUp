"use client"

import Link from "next/link"
import { useEffect, useState } from "react"
import { Shield, BadgeCheck, FileCheck } from "lucide-react"

export function TrustScoreSection() {
  const [count, setCount] = useState(0)
  const [reviewStatus, setReviewStatus] = useState("reviewing")

  useEffect(() => {
    // Verified creator rating counter (counts up from 0 to 10)
    let current = 0
    const counterTimer = setInterval(() => {
      current += 1
      if (current > 10) {
        clearInterval(counterTimer)
      } else {
        setCount(current)
      }
    }, 120)

    // Submission review status simulation loop
    const statusTimer = setInterval(() => {
      setReviewStatus((prev) => (prev === "reviewing" ? "approved" : "reviewing"))
    }, 3000)

    return () => {
      clearInterval(counterTimer)
      clearInterval(statusTimer)
    }
  }, [])

  return (
    <section className="py-16 sm:py-24 bg-card">
      <style>{`
        /* Gauge drawing animations */
        @keyframes draw-gauge-red {
          from { stroke-dashoffset: 252; }
          to { stroke-dashoffset: 189; }
        }
        @keyframes draw-gauge-green {
          from { stroke-dashoffset: 189; }
          to { stroke-dashoffset: 0; }
        }
        .animate-gauge-red {
          stroke-dasharray: 252;
          stroke-dashoffset: 252;
          animation: draw-gauge-red 1.5s cubic-bezier(0.34, 1.56, 0.64, 1) forwards;
        }
        .animate-gauge-green {
          stroke-dasharray: 189;
          stroke-dashoffset: 189;
          animation: draw-gauge-green 1.8s cubic-bezier(0.34, 1.56, 0.64, 1) 0.2s forwards;
        }

        /* Float effects */
        @keyframes bounce-float-dog {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-5px); }
        }
        .animate-float-dog {
          animation: bounce-float-dog 3s ease-in-out infinite;
        }

        @keyframes float-avatar {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-4px); }
        }
        .animate-float-avatar {
          animation: float-avatar 3.5s ease-in-out infinite;
        }

        /* Badge popups */
        @keyframes scale-up-badge {
          0% { transform: scale(0); opacity: 0; }
          100% { transform: scale(1); opacity: 1; }
        }
        .animate-scale-badge {
          animation: scale-up-badge 0.4s cubic-bezier(0.34, 1.56, 0.64, 1) forwards;
        }
        @keyframes pop-badgecheck {
          0% { transform: translateX(-50%) scale(0); opacity: 0; }
          100% { transform: translateX(-50%) scale(1); opacity: 1; }
        }
        .animate-pop-badgecheck {
          animation: pop-badgecheck 0.6s cubic-bezier(0.34, 1.56, 0.64, 1) 0.8s forwards;
          opacity: 0;
        }

        /* Secure shield animations */
        @keyframes pulse-shield {
          0%, 100% { transform: scale(1); opacity: 0.25; }
          50% { transform: scale(1.06); opacity: 0.45; }
        }
        .animate-pulse-shield {
          animation: pulse-shield 2s ease-in-out infinite;
        }
        @keyframes scan-line {
          0% { top: 0%; opacity: 0; }
          15% { opacity: 1; }
          85% { opacity: 1; }
          100% { top: 100%; opacity: 0; }
        }
        .animate-scan-line {
          animation: scan-line 3s cubic-bezier(0.4, 0, 0.2, 1) infinite;
        }
      `}</style>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center mb-12">
          <span className="inline-block px-4 py-1.5 bg-muted rounded-full text-sm font-medium text-muted-foreground border border-border mb-4">
            Проверено и надежно
          </span>
          <h2 className="text-3xl sm:text-4xl font-bold text-foreground mb-4">
            Зарабатывай доверие брендов
          </h2>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            Повышай рейтинг, выполняй задания и открывай доступ к более дорогим кампаниям.
          </p>
        </div>

        {/* Bento Grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {/* Trust Score Card - Large */}
          <div className="md:col-span-2 lg:col-span-2 bg-muted/30 rounded-3xl p-6 border border-border">
            <div className="grid sm:grid-cols-2 gap-6 h-full">
              {/* Left - Gauge */}
              <div className="flex flex-col justify-between">
                <div className="relative flex-1 flex items-center justify-center min-h-[160px]">
                  {/* Trust Gauge */}
                  <div className="relative">
                    <svg className="w-48 h-32" viewBox="0 0 200 120">
                      <path
                        d="M 20 100 A 80 80 0 0 1 180 100"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="12"
                        className="text-muted/40"
                        strokeLinecap="round"
                      />
                      <path
                        d="M 20 100 A 80 80 0 0 1 60 35"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="12"
                        className="text-red-500 animate-gauge-red"
                        strokeLinecap="round"
                      />
                    </svg>
                    {/* Dog avatar on gauge */}
                    <div className="absolute top-6 left-1/4 w-10 h-10 rounded-full bg-gradient-to-br from-yellow-400 to-orange-400 border-2 border-card flex items-center justify-center animate-float-dog">
                      <span className="text-lg">🐕</span>
                    </div>
                    {/* Badge */}
                    <div className="absolute top-4 left-1/3 ml-8 bg-card rounded-lg px-3 py-1 shadow-sm border border-border animate-scale-badge">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-foreground">2</span>
                        <span className="text-xs bg-red-100 text-red-600 px-1.5 py-0.5 rounded">Без рейтинга</span>
                      </div>
                    </div>
                  </div>
                </div>
                <div className="mt-4">
                  <h3 className="text-xl font-bold text-foreground mb-2">Рейтинг креатора</h3>
                  <p className="text-muted-foreground text-sm">
                    С каждой выполненной кампанией твой рейтинг растёт.
                  </p>
                </div>
              </div>
              
              {/* Right - Trustworthy Badge */}
              <div className="flex flex-col items-center justify-center bg-card rounded-2xl p-6 border border-border">
                <h3 className="text-xl font-bold text-foreground mb-2">Проверенный креатор</h3>
                <p className="text-muted-foreground text-sm text-center mb-6">
                  Получи статус проверенного креатора и выделяйся среди других участников.
                </p>
                <div className="relative">
                  <svg className="w-32 h-20" viewBox="0 0 140 90">
                    <path
                      d="M 10 80 A 60 60 0 0 1 130 80"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="8"
                      className="text-muted/40"
                      strokeLinecap="round"
                    />
                    <path
                      d="M 10 80 A 60 60 0 0 1 130 80"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="8"
                      className="text-green-500 animate-gauge-green"
                      strokeLinecap="round"
                    />
                  </svg>
                  <div className="absolute top-0 left-1/2 -translate-x-1/2 w-10 h-10 rounded-full bg-green-500 flex items-center justify-center animate-pop-badgecheck">
                    <BadgeCheck className="w-6 h-6 text-white" />
                  </div>
                  <span className="absolute bottom-0 left-1/2 -translate-x-1/2 text-4xl font-bold text-muted-foreground/30 select-none">{count}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Payout Protection Card */}
          <div className="bg-muted/30 rounded-3xl p-6 border border-border flex flex-col justify-between">
            <div>
              <h3 className="text-xl font-bold text-foreground mb-2">Безопасные выплаты</h3>
              <p className="text-muted-foreground text-sm mb-4">
                Все выплаты защищены и гарантированы после выполнения условий задания.
              </p>
            </div>
            <div className="flex items-center justify-center py-4">
              <div className="relative w-28 h-28 rounded-2xl flex items-center justify-center overflow-hidden">
                <Shield className="w-24 h-24 text-primary absolute inset-2 animate-pulse-shield" />
                <Shield className="w-24 h-24 text-primary/10 absolute inset-2" />
                <div className="absolute inset-0 flex items-center justify-center z-10 select-none">
                  <span className="text-xs font-bold text-primary bg-card/80 border border-primary/20 px-2 py-0.5 rounded shadow-sm uppercase tracking-wider">Защищено</span>
                </div>
                {/* Scan line */}
                <div className="absolute left-2 right-2 h-0.5 bg-primary/40 shadow-[0_0_8px_rgba(59,130,246,0.6)] animate-scan-line pointer-events-none" />
              </div>
            </div>
          </div>

          {/* Submission Card */}
          <div className="md:col-span-2 lg:col-span-2 bg-gradient-to-br from-neutral-800 to-neutral-950 rounded-3xl p-6 text-white border border-border relative overflow-hidden group">
            {/* Ambient glow */}
            <div className="absolute top-0 right-0 w-64 h-64 bg-primary/10 rounded-full blur-[80px] pointer-events-none group-hover:bg-primary/20 transition-colors duration-500" />
            
            <div className="grid sm:grid-cols-2 gap-6 relative z-10">
              <div className="flex flex-col justify-center">
                <div className="w-12 h-12 rounded-xl bg-white/10 flex items-center justify-center mb-4">
                  <FileCheck className="w-6 h-6 text-white" />
                </div>
                <h3 className="text-xl font-bold mb-2">Отправляй работы на проверку</h3>
                <p className="text-white/80 text-sm">
                  Публикуй контент, отправляй ссылки и получай подтверждение от бренда.
                </p>
              </div>
              <div className="flex items-center justify-center">
                <div className="bg-white/10 border border-white/5 rounded-2xl p-4 w-full backdrop-blur-sm shadow-xl">
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-white/20" />
                      <div className="h-2.5 bg-white/20 rounded-full w-24" />
                    </div>
                    {/* Status Badge */}
                    {reviewStatus === "reviewing" ? (
                      <span className="text-xs bg-yellow-500/20 text-yellow-300 border border-yellow-500/30 px-2.5 py-0.5 rounded-full flex items-center gap-1.5 select-none">
                        <span className="w-1.5 h-1.5 rounded-full bg-yellow-400 animate-pulse" />
                        На проверке
                      </span>
                    ) : (
                      <span className="text-xs bg-green-500/20 text-green-300 border border-green-500/30 px-2.5 py-0.5 rounded-full flex items-center gap-1.5 animate-scale-badge select-none">
                        <span className="w-1.5 h-1.5 rounded-full bg-green-400" />
                        Принято
                      </span>
                    )}
                  </div>
                  <div className="h-2 bg-white/20 rounded-full w-full mb-2" />
                  <div className="h-2 bg-white/20 rounded-full w-2/3" />
                </div>
              </div>
            </div>
          </div>

          {/* Active Creators */}
          <div className="bg-muted/30 rounded-3xl p-6 border border-border flex flex-col justify-between">
            <div>
              <h3 className="text-xl font-bold text-foreground mb-2">Активное сообщество</h3>
              <p className="text-muted-foreground text-sm mb-4">
                Присоединяйся к растущему сообществу креаторов ContentUp.
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              {[
                "/avatars/anime-1.png",
                "/avatars/kazakh-1.png",
                "/avatars/anime-2.png",
                "/avatars/kazakh-2.png",
                "/avatars/anime-3.png",
                "/avatars/kazakh-3.png",
                "/avatars/anime-4.png",
                "/avatars/kazakh-4.png"
              ].map((src, i) => (
                <img
                  key={i}
                  src={src}
                  alt="Avatar"
                  className="w-10 h-10 rounded-full object-cover border-2 border-card hover:scale-115 hover:-translate-y-1 hover:shadow-md transition-all duration-300 cursor-pointer animate-float-avatar"
                  style={{ animationDelay: `${i * 0.25}s` }}
                />
              ))}
            </div>
          </div>
        </div>

        {/* CTA */}
        <div className="text-center mt-12">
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
