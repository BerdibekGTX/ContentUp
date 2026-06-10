"use client"

import Link from "next/link"
import { useRouter } from "next/navigation"
import { useState, useEffect, useMemo } from "react"
import { ArrowLeft, Loader2, Sparkles } from "lucide-react"
import { api, APIError } from "@/lib/api"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"

const loginSchema = z.object({
  email: z.string()
    .min(1, "Электронная почта обязательна")
    .email("Некорректный формат почты"),
  password: z.string()
    .min(1, "Пароль обязателен")
    .min(6, "Пароль должен содержать не менее 6 символов"),
})

const signupSchema = z.object({
  name: z.string()
    .min(1, "Имя обязательно"),
  telegram: z.string()
    .min(1, "Telegram username обязателен")
    .refine((val) => val.trim().startsWith("@"), {
      message: "Telegram username должен начинаться с @",
    }),
  email: z.string()
    .min(1, "Электронная почта обязательна")
    .email("Некорректный формат почты"),
  password: z.string()
    .min(1, "Пароль обязателен")
    .min(6, "Пароль должен содержать не менее 6 символов"),
})

type FormData = {
  name?: string;
  telegram?: string;
  email: string;
  password?: string;
}

export default function AuthPage() {
  const router = useRouter()
  const [isLogin, setIsLogin] = useState(true)
  const [isLoading, setIsLoading] = useState(false)
  const [errorMsg, setErrorMsg] = useState("")

  const schema = useMemo(() => {
    return isLogin ? loginSchema : signupSchema;
  }, [isLogin])

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
    setError,
  } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      name: "",
      telegram: "",
      email: "",
      password: "",
    }
  })

  // Reset form errors and values when switching modes (login / signup)
  useEffect(() => {
    reset({
      name: "",
      telegram: "",
      email: "",
      password: "",
    })
    setErrorMsg("")
  }, [isLogin, reset])

  const clientId = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID;

  const handleCredentialResponse = async (response: any) => {
    setIsLoading(true);
    setErrorMsg("");
    try {
      const res = await api.googleLogin(response.credential);
      localStorage.setItem("token", res.token);
      localStorage.setItem("user", JSON.stringify(res.user));
      
      if (!res.user.telegram) {
        localStorage.setItem("temp_register_name", res.user.name || "");
        router.push("/registration");
      } else {
        router.push("/app");
      }
    } catch (err: any) {
      setErrorMsg(err.message || "Ошибка при входе через Google");
    } finally {
      setIsLoading(false);
    }
  };

  const handleMockGoogleLogin = async () => {
    setIsLoading(true);
    setErrorMsg("");
    try {
      const res = await api.googleLogin("mock-developer@gmail.com");
      localStorage.setItem("token", res.token);
      localStorage.setItem("user", JSON.stringify(res.user));
      
      if (!res.user.telegram) {
        localStorage.setItem("temp_register_name", res.user.name || "");
        router.push("/registration");
      } else {
        router.push("/app");
      }
    } catch (err: any) {
      setErrorMsg(err.message || "Ошибка при входе через Google (Mock)");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (clientId && typeof window !== "undefined") {
      const script = document.createElement("script");
      script.src = "https://accounts.google.com/gsi/client";
      script.async = true;
      script.defer = true;
      script.onload = () => {
        if ((window as any).google) {
          (window as any).google.accounts.id.initialize({
            client_id: clientId,
            callback: handleCredentialResponse,
          });
          (window as any).google.accounts.id.renderButton(
            document.getElementById("google-signin-btn"),
            { theme: "outline", size: "large", width: 320, shape: "pill" }
          );
        }
      };
      document.body.appendChild(script);
      return () => {
        document.body.removeChild(script);
      };
    }
  }, [clientId]);

  const onSubmit = async (data: FormData) => {
    setIsLoading(true)
    setErrorMsg("")
    
    try {
      if (isLogin) {
        const response = await api.login({ email: data.email, password: data.password })
        localStorage.setItem("token", response.token)
        localStorage.setItem("user", JSON.stringify(response.user))
        router.push("/app")
      } else {
        const response = await api.signup({
          name: data.name,
          telegram: data.telegram,
          email: data.email,
          password: data.password,
          role: "creator"
        })
        localStorage.setItem("token", response.token)
        localStorage.setItem("user", JSON.stringify(response.user))
        localStorage.setItem("temp_register_name", data.name)
        router.push("/registration")
      }
    } catch (err: any) {
      if (err instanceof APIError && err.fields) {
        Object.entries(err.fields).forEach(([key, val]) => {
          setError(key as any, {
            type: "server",
            message: val
          })
        })
      } else {
        setErrorMsg(err.message || "Произошла ошибка при авторизации")
      }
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
              type="button"
              onClick={() => {
                setIsLogin(true)
              }}
              className={`flex-1 text-center py-2 rounded-full text-sm font-semibold transition-all ${
                isLogin
                  ? "bg-background text-foreground shadow-sm"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              Вход
            </button>
            <button
              type="button"
              onClick={() => {
                setIsLogin(false)
              }}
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

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
            {!isLogin && (
              <>
                <div>
                  <label className="block text-sm font-semibold text-foreground mb-1.5">
                    Имя / Псевдоним
                  </label>
                  <input
                    type="text"
                    {...register("name")}
                    placeholder="Например, Алишер"
                    className={`w-full px-4 py-3 bg-muted/50 border rounded-2xl text-sm text-foreground placeholder-muted-foreground focus:outline-none focus:ring-2 transition-all ${
                      errors.name 
                        ? 'border-red-500/50 focus:ring-red-500/20 focus:border-red-500' 
                        : 'border-border focus:ring-ring/50 focus:border-border'
                    }`}
                  />
                  {errors.name && (
                    <p className="mt-1.5 text-xs text-red-500 font-medium">{errors.name.message}</p>
                  )}
                </div>
                <div>
                  <label className="block text-sm font-semibold text-foreground mb-1.5">
                    Telegram
                  </label>
                  <input
                    type="text"
                    {...register("telegram")}
                    placeholder="@username"
                    className={`w-full px-4 py-3 bg-muted/50 border rounded-2xl text-sm text-foreground placeholder-muted-foreground focus:outline-none focus:ring-2 transition-all ${
                      errors.telegram 
                        ? 'border-red-500/50 focus:ring-red-500/20 focus:border-red-500' 
                        : 'border-border focus:ring-ring/50 focus:border-border'
                    }`}
                  />
                  {errors.telegram && (
                    <p className="mt-1.5 text-xs text-red-500 font-medium">{errors.telegram.message}</p>
                  )}
                </div>
              </>
            )}

            <div>
              <label className="block text-sm font-semibold text-foreground mb-1.5">
                Электронная почта
              </label>
              <input
                type="email"
                {...register("email")}
                placeholder="you@example.com"
                className={`w-full px-4 py-3 bg-muted/50 border rounded-2xl text-sm text-foreground placeholder-muted-foreground focus:outline-none focus:ring-2 transition-all ${
                  errors.email 
                    ? 'border-red-500/50 focus:ring-red-500/20 focus:border-red-500' 
                    : 'border-border focus:ring-ring/50 focus:border-border'
                }`}
              />
              {errors.email && (
                <p className="mt-1.5 text-xs text-red-500 font-medium">{errors.email.message}</p>
              )}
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
                {...register("password")}
                placeholder="••••••••"
                className={`w-full px-4 py-3 bg-muted/50 border rounded-2xl text-sm text-foreground placeholder-muted-foreground focus:outline-none focus:ring-2 transition-all ${
                  errors.password 
                    ? 'border-red-500/50 focus:ring-red-500/20 focus:border-red-500' 
                    : 'border-border focus:ring-ring/50 focus:border-border'
                }`}
              />
              {errors.password && (
                <p className="mt-1.5 text-xs text-red-500 font-medium">{errors.password.message}</p>
              )}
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

          {clientId ? (
            <div id="google-signin-btn" className="w-full flex justify-center mb-3"></div>
          ) : (
            <button
              type="button"
              onClick={handleMockGoogleLogin}
              className="w-full flex items-center justify-center gap-2.5 bg-background text-foreground border border-border py-3 px-4 rounded-full font-semibold text-sm hover:bg-muted transition-colors mb-3"
            >
              <svg className="w-4 h-4" viewBox="0 0 24 24">
                <path
                  fill="#4285F4"
                  d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                />
                <path
                  fill="#34A853"
                  d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                />
                <path
                  fill="#EA4335"
                  d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                />
              </svg>
              <span>Войти с Google (Mock)</span>
            </button>
          )}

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
