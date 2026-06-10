"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { 
  ArrowLeft, 
  Sparkles, 
  Video, 
  Scissors, 
  Calendar, 
  User, 
  Phone, 
  Check,
  ChevronRight,
  Loader2
} from "lucide-react"
import { api } from "@/lib/api"

const InstagramIcon = ({ className }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="2" y="2" width="20" height="20" rx="5" ry="5"></rect>
    <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"></path>
    <line x1="17.5" y1="6.5" x2="17.51" y2="6.5"></line>
  </svg>
)

export default function RegistrationPage() {
  const router = useRouter()
  const [step, setStep] = useState(1)
  
  // Form States
  const [name, setName] = useState("")
  const [telegram, setTelegram] = useState("")
  const [role, setRole] = useState<"ugc" | "clipper" | null>(null)
  const [dob, setDob] = useState("")
  const [gender, setGender] = useState<"male" | "female" | "other" | null>(null)
  const [phone, setPhone] = useState("")
  const [tiktok, setTiktok] = useState("")
  const [instagram, setInstagram] = useState("")

  // Load name from previous screen if available in local storage
  useEffect(() => {
    const savedName = localStorage.getItem("temp_register_name")
    if (savedName) {
      setName(savedName)
    }
  }, [])

  const nextStep = () => {
    if (step < 5) {
      setStep(step + 1)
    } else {
      completeRegistration()
    }
  }

  const prevStep = () => {
    if (step > 1) {
      setStep(step - 1)
    }
  }

  const [isLoading, setIsLoading] = useState(false)
  const [errorMsg, setErrorMsg] = useState("")

  const completeRegistration = async () => {
    setIsLoading(true)
    setErrorMsg("")

    const socials = [];
    if (tiktok.trim()) {
      socials.push({ platform: "tiktok", username: tiktok.trim() });
    }
    if (instagram.trim()) {
      socials.push({ platform: "instagram", username: instagram.trim() });
    }

    let formattedTelegram = telegram.trim();
    if (formattedTelegram && !formattedTelegram.startsWith("@")) {
      formattedTelegram = "@" + formattedTelegram;
    }

    const payload = {
      name,
      telegram: formattedTelegram,
      specialization: role,
      dob,
      gender,
      phone,
      socials
    };

    try {
      const updatedUser = await api.completeProfile(payload)
      localStorage.setItem("user", JSON.stringify(updatedUser))
      router.push("/app")
    } catch (err: any) {
      setErrorMsg(err.message || "Произошла ошибка при сохранении профиля")
    } finally {
      setIsLoading(false)
    }
  }

  const progressPercentage = (step / 5) * 100

  return (
    <main className="min-h-screen bg-background flex flex-col justify-between py-12 px-4 sm:px-6 relative overflow-hidden font-sans">
      
      {/* Background Decorative Blur (Minimal, matching /auth) */}
      <div className="absolute top-0 left-1/4 w-96 h-96 bg-muted/20 rounded-full filter blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-muted/20 rounded-full filter blur-3xl pointer-events-none" />

      {/* Top Header */}
      <div className="max-w-md mx-auto w-full z-10">
        <div className="flex items-center justify-between mb-8">
          <button
            onClick={prevStep}
            disabled={step === 1}
            className={`inline-flex items-center gap-1.5 text-sm font-semibold text-muted-foreground hover:text-foreground transition-colors disabled:opacity-0 disabled:pointer-events-none`}
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Назад</span>
          </button>
          <div className="flex items-center gap-2">
            <Link href="/" className="text-2xl font-bold tracking-tight text-foreground">
              ContentUp
            </Link>
          </div>
          <div className="w-12" /> {/* spacer */}
        </div>

        {/* Progress Bar Container */}
        <div className="w-full h-1.5 bg-muted rounded-full overflow-hidden mb-8">
          <div 
            className="h-full bg-foreground rounded-full transition-all duration-500 ease-out" 
            style={{ width: `${progressPercentage}%` }}
          />
        </div>
      </div>

      {/* Main Content Card (Matching /auth styles) */}
      <div className="max-w-md mx-auto w-full flex-1 flex items-center justify-center z-10 my-4">
        <div className="w-full bg-card border border-border rounded-3xl shadow-xl p-8 sm:p-10 transition-all duration-300 min-h-[420px] flex flex-col justify-between">
          
          {/* STEP 1: Name & Telegram */}
          {step === 1 && (
            <div className="space-y-4 animate-scale-badge flex-1 flex flex-col justify-center">
              <div className="text-center space-y-2">
                <div className="w-12 h-12 rounded-2xl bg-muted flex items-center justify-center mx-auto text-foreground">
                  <Sparkles className="w-6 h-6" />
                </div>
                <h2 className="text-2xl font-bold text-foreground">Давайте познакомимся</h2>
                <p className="text-muted-foreground text-sm">Пожалуйста, укажите ваши данные</p>
              </div>
              <div className="space-y-3 pt-2">
                <div>
                  <label className="block text-xs font-semibold text-muted-foreground mb-1">Ваше имя / псевдоним</label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Имя или никнейм"
                    className="w-full px-4 py-3 bg-muted/50 border border-border rounded-2xl text-sm text-foreground placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring/50 focus:border-border transition-all"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-muted-foreground mb-1">Telegram username</label>
                  <input
                    type="text"
                    value={telegram}
                    onChange={(e) => setTelegram(e.target.value)}
                    placeholder="@username"
                    className="w-full px-4 py-3 bg-muted/50 border border-border rounded-2xl text-sm text-foreground placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring/50 focus:border-border transition-all"
                  />
                </div>
              </div>
            </div>
          )}

          {/* STEP 2: Role Selection */}
          {step === 2 && (
            <div className="space-y-5 animate-scale-badge flex-1 flex flex-col justify-center">
              <div className="text-center space-y-2">
                <h2 className="text-2xl font-bold text-foreground">Кто вы?</h2>
                <p className="text-muted-foreground text-sm">Выберите вашу основную специализацию</p>
              </div>
              <div className="grid grid-cols-1 gap-3 pt-2">
                <button
                  onClick={() => setRole("ugc")}
                  className={`p-5 rounded-2xl border text-left transition-all duration-200 flex items-center gap-4 group relative overflow-hidden ${
                    role === "ugc"
                      ? "bg-foreground text-background border-foreground shadow-md"
                      : "bg-muted/30 border-border hover:border-foreground/50 hover:bg-muted/50"
                  }`}
                >
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                    role === "ugc" ? "bg-background text-foreground" : "bg-muted text-foreground"
                  }`}>
                    <Video className="w-5 h-5" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-bold text-sm">UGC Креатор</h3>
                    <p className={`text-xs mt-0.5 truncate ${role === "ugc" ? "text-background/70" : "text-muted-foreground"}`}>
                      Создаю рекламные и обзорные ролики
                    </p>
                  </div>
                  {role === "ugc" && (
                    <div className="w-5 h-5 rounded-full bg-background flex items-center justify-center text-foreground">
                      <Check className="w-3.5 h-3.5 stroke-[3]" />
                    </div>
                  )}
                </button>

                <button
                  onClick={() => setRole("clipper")}
                  className={`p-5 rounded-2xl border text-left transition-all duration-200 flex items-center gap-4 group relative overflow-hidden ${
                    role === "clipper"
                      ? "bg-foreground text-background border-foreground shadow-md"
                      : "bg-muted/30 border-border hover:border-foreground/50 hover:bg-muted/50"
                  }`}
                >
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                    role === "clipper" ? "bg-background text-foreground" : "bg-muted text-foreground"
                  }`}>
                    <Scissors className="w-5 h-5" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-bold text-sm">Клиппер</h3>
                    <p className={`text-xs mt-0.5 truncate ${role === "clipper" ? "text-background/70" : "text-muted-foreground"}`}>
                      Монтирую динамичные клипы, нарезки и рилсы
                    </p>
                  </div>
                  {role === "clipper" && (
                    <div className="w-5 h-5 rounded-full bg-background flex items-center justify-center text-foreground">
                      <Check className="w-3.5 h-3.5 stroke-[3]" />
                    </div>
                  )}
                </button>
              </div>
            </div>
          )}

          {/* STEP 3: Birthday & Gender */}
          {step === 3 && (
            <div className="space-y-5 animate-scale-badge flex-1 flex flex-col justify-center">
              <div className="text-center space-y-2">
                <h2 className="text-2xl font-bold text-foreground">Детали профиля</h2>
                <p className="text-muted-foreground text-sm">Укажите вашу дату рождения и пол</p>
              </div>
              <div className="space-y-3 pt-2">
                {/* Date Input */}
                <div>
                  <label className="block text-xs font-bold text-muted-foreground uppercase tracking-wider mb-1.5 flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5 text-muted-foreground" />
                    Дата рождения
                  </label>
                  <input
                    type="date"
                    value={dob}
                    onChange={(e) => setDob(e.target.value)}
                    className="w-full px-4 py-3 bg-muted/50 border border-border rounded-2xl text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring/50 focus:border-border transition-all"
                  />
                </div>

                {/* Gender Selector */}
                <div>
                  <label className="block text-xs font-bold text-muted-foreground uppercase tracking-wider mb-1.5 flex items-center gap-1.5">
                    <User className="w-3.5 h-3.5 text-muted-foreground" />
                    Пол
                  </label>
                  <div className="grid grid-cols-3 gap-2">
                    {[
                      { id: "male", label: "Мужской" },
                      { id: "female", label: "Женский" },
                      { id: "other", label: "Другой" }
                    ].map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setGender(item.id as any)}
                        className={`py-3 px-4 rounded-xl border text-xs font-semibold transition-all ${
                          gender === item.id
                            ? "bg-foreground border-foreground text-background shadow-sm"
                            : "bg-muted/30 border-border text-foreground hover:bg-muted/50"
                        }`}
                      >
                        {item.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* STEP 4: Phone Number */}
          {step === 4 && (
            <div className="space-y-5 animate-scale-badge flex-1 flex flex-col justify-center">
              <div className="text-center space-y-2">
                <div className="w-12 h-12 rounded-2xl bg-muted flex items-center justify-center mx-auto text-foreground">
                  <Phone className="w-6 h-6" />
                </div>
                <h2 className="text-2xl font-bold text-foreground">Номер телефона</h2>
                <p className="text-muted-foreground text-sm">Он нужен для оперативной связи и выплат</p>
              </div>
              <div className="pt-2">
                <input
                  type="tel"
                  autoFocus
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+7 (___) ___-__-__"
                  className="w-full px-4 py-3.5 bg-muted/50 border border-border rounded-2xl text-sm text-foreground placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring/50 focus:border-border transition-all text-center tracking-wide"
                />
              </div>
            </div>
          )}

          {/* STEP 5: Social Media (Optional) */}
          {step === 5 && (
            <div className="space-y-5 animate-scale-badge flex-1 flex flex-col justify-center">
              <div className="text-center space-y-2">
                <div className="w-12 h-12 rounded-2xl bg-muted flex items-center justify-center mx-auto text-foreground">
                  <InstagramIcon className="w-6 h-6" />
                </div>
                <h2 className="text-2xl font-bold text-foreground">Социальные сети</h2>
                <p className="text-muted-foreground text-sm">Укажите ники в соцсетях (этот шаг можно пропустить)</p>
              </div>
              <div className="space-y-3 pt-2">
                <div>
                  <label className="block text-xs font-semibold text-muted-foreground mb-1">TikTok Username</label>
                  <input
                    type="text"
                    value={tiktok}
                    onChange={(e) => setTiktok(e.target.value)}
                    placeholder="@username"
                    className="w-full px-4 py-3 bg-muted/50 border border-border rounded-2xl text-sm text-foreground placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring/50 focus:border-border transition-all"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-muted-foreground mb-1">Instagram Username</label>
                  <input
                    type="text"
                    value={instagram}
                    onChange={(e) => setInstagram(e.target.value)}
                    placeholder="@username"
                    className="w-full px-4 py-3 bg-muted/50 border border-border rounded-2xl text-sm text-foreground placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring/50 focus:border-border transition-all"
                  />
                </div>
              </div>
            </div>
          )}

          {errorMsg && (
            <div className="mt-4 p-3 bg-red-500/10 border border-red-500/20 rounded-2xl text-xs text-red-500 font-semibold text-center">
              {errorMsg}
            </div>
          )}

          {/* Footer Navigation Buttons inside the Card */}
          <div className="mt-6 pt-5 border-t border-border flex flex-col gap-2.5">
            <button
              onClick={nextStep}
              disabled={
                isLoading ||
                (step === 1 && (!name.trim() || !telegram.trim())) ||
                (step === 2 && !role) ||
                (step === 3 && (!dob || !gender)) ||
                (step === 4 && !phone.trim())
              }
              className="w-full bg-foreground text-background py-3.5 px-4 rounded-full font-semibold text-sm hover:opacity-90 transition-opacity disabled:opacity-50 flex items-center justify-center gap-1.5 cursor-pointer"
            >
              {isLoading && step === 5 ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <>
                  <span>{step === 5 ? "Завершить" : "Продолжить"}</span>
                  <ChevronRight className="w-4 h-4" />
                </>
              )}
            </button>
            
            {step === 5 && (
              <button
                onClick={completeRegistration}
                disabled={isLoading}
                className="w-full bg-transparent hover:bg-muted text-muted-foreground hover:text-foreground py-2.5 px-4 rounded-full font-semibold text-sm transition-colors text-center cursor-pointer disabled:opacity-50"
              >
                Пропустить этот шаг
              </button>
            )}
          </div>

        </div>
      </div>

      {/* Bottom Footer Credits */}
      <div className="max-w-md mx-auto w-full text-center z-10 pt-6">
        <span className="text-xs text-muted-foreground font-semibold select-none">
          Шаг {step} из 5 • Защищено шифрованием SSL
        </span>
      </div>

    </main>
  )
}
