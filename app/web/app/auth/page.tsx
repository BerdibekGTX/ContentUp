"use client"

import Link from "next/link"
import { useRouter } from "next/navigation"
import { useState } from "react"
import { ArrowLeft, Loader2, Sparkles } from "lucide-react"
import { api } from "@/lib/api"

export default function AuthPage() {
  const router = useRouter()
  const [isLogin, setIsLogin] = useState(true)
  const [isLoading, setIsLoading] = useState(false)
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [name, setName] = useState("")
  const [telegram, setTelegram] = useState("")

  const [errorMsg, setErrorMsg] = useState("")

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    setErrorMsg("")
    
    try {
      if (isLogin) {
        const response = await api.login({ email, password })
        localStorage.setItem("token", response.token)
        localStorage.setItem("user", JSON.stringify(response.user))
        router.push("/app")
      } else {
        const response = await api.signup({
          name,
          telegram,
          email,
          password,
          role: "creator"
        })
        localStorage.setItem("token", response.token)
        localStorage.setItem("user", JSON.stringify(response.user))
        localStorage.setItem("temp_register_name", name)
        router.push("/registration")
      }
    } catch (err: any) {
      setErrorMsg(err.message || "Произошла ошибка при авторизации")
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <main className="min-h-screen bg-background flex flex-col justify-center py-12 sm:px-6 lg:px-8 relative overflow-hidden">
      {/* Background Decorative Blur (Minimal) */}
      <div className="absolute top-0 left-1/4 w-96 h-96 bg-muted/20 rounded-full filter blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-muted/20 rounded-full filter blur-3xl pointer-events-none" />

      {/* Back button */}
      <div className="absolute top-6 left-6 z-10">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-sm font-semibold text-muted-foreground hover:text-foreground transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>На главную</span>
        </Link>
      </div>

      <div className="sm:mx-auto sm:w-full sm:max-w-md z-10 px-4">
        {/* Logo */}
        <div className="text-center mb-8">
          <Link href="/" className="text-2xl font-bold tracking-tight text-foreground">
            ContentUp
          </Link>
          <p className="mt-2 text-sm text-muted-foreground">
            {isLogin ? "Войдите, чтобы продолжить работу" : "Создайте аккаунт и начните зарабатывать"}
          </p>
        </div>

        {/* Card */}
        <div className="bg-card border border-border rounded-3xl shadow-xl p-8 sm:p-10">
          {/* Tab Switcher */}
          <div className="flex bg-muted p-1 rounded-full mb-8">
            <button
              onClick={() => setIsLogin(true)}
              className={`flex-1 text-center py-2 rounded-full text-sm font-semibold transition-all ${
                isLogin
                  ? "bg-background text-foreground shadow-sm"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              Вход
            </button>
            <button
              onClick={() => setIsLogin(false)}
              className={`flex-1 text-center py-2 rounded-full text-sm font-semibold transition-all ${
                !isLogin
                  ? "bg-background text-foreground shadow-sm"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              Регистрация
            </button>
          </div>
          
          {errorMsg && (
            <div className="mb-6 p-4 bg-red-500/10 border border-red-500/20 rounded-2xl text-xs text-red-500 font-semibold text-center">
              {errorMsg}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            {!isLogin && (
              <>
                <div>
                  <label className="block text-sm font-semibold text-foreground mb-1.5">
                    Имя / Псевдоним
                  </label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Например, Алишер"
                    className="w-full px-4 py-3 bg-muted/50 border border-border rounded-2xl text-sm text-foreground placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring/50 focus:border-border transition-all"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-foreground mb-1.5">
                    Telegram
                  </label>
                  <input
                    type="text"
                    required
                    value={telegram}
                    onChange={(e) => setTelegram(e.target.value)}
                    placeholder="@username"
                    className="w-full px-4 py-3 bg-muted/50 border border-border rounded-2xl text-sm text-foreground placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring/50 focus:border-border transition-all"
                  />
                </div>
              </>
            )}

            <div>
              <label className="block text-sm font-semibold text-foreground mb-1.5">
                Электронная почта
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full px-4 py-3 bg-muted/50 border border-border rounded-2xl text-sm text-foreground placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring/50 focus:border-border transition-all"
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-sm font-semibold text-foreground">
                  Пароль
                </label>
                {isLogin && (
                  <Link
                    href="#"
                    className="text-xs text-muted-foreground hover:text-foreground transition-colors"
                  >
                    Забыли пароль?
                  </Link>
                )}
              </div>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full px-4 py-3 bg-muted/50 border border-border rounded-2xl text-sm text-foreground placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring/50 focus:border-border transition-all"
              />
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full flex items-center justify-center gap-2 bg-foreground text-background py-3.5 px-4 rounded-full font-semibold text-sm hover:opacity-90 transition-opacity disabled:opacity-50 mt-6"
            >
              {isLoading ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : isLogin ? (
                "Войти"
              ) : (
                "Создать аккаунт"
              )}
            </button>
          </form>

          {/* Social login divider */}
          <div className="relative my-8">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-border" />
            </div>
            <div className="relative flex justify-center text-xs uppercase">
              <span className="bg-card px-3 text-muted-foreground font-semibold">Или войти через</span>
            </div>
          </div>

          <button
            onClick={() => {
              setIsLoading(true);
              setTimeout(() => {
                setIsLoading(false);
                router.push("/app");
              }, 800);
            }}
            className="w-full flex items-center justify-center gap-2.5 bg-background text-foreground border border-border py-3 px-4 rounded-full font-semibold text-sm hover:bg-muted transition-colors"
          >
            <Sparkles className="w-4 h-4 text-amber-500" />
            <span>Войти как гость</span>
          </button>
        </div>
      </div>
    </main>
  )
}
