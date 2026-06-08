"use client"

import { useState } from "react"
import { Header } from "@/components/header"
import { Footer } from "@/components/footer"
import { 
  Send, 
  CheckCircle2, 
  Loader2, 
  Mail, 
  Phone as PhoneIcon, 
  User, 
  MessageSquare
} from "lucide-react"

export default function ContactsPage() {
  const [firstName, setFirstName] = useState("")
  const [lastName, setLastName] = useState("")
  const [phone, setPhone] = useState("")
  const [email, setEmail] = useState("")
  const [about, setAbout] = useState("")
  
  const [isLoading, setIsLoading] = useState(false)
  const [isSuccess, setIsSuccess] = useState(false)

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!firstName.trim() || !email.trim() || !about.trim()) return

    setIsLoading(true)

    // Simulate sending data to the server
    setTimeout(() => {
      setIsLoading(false)
      setIsSuccess(true)

      // Reset form fields
      setFirstName("")
      setLastName("")
      setPhone("")
      setEmail("")
      setAbout("")

      setTimeout(() => {
        setIsSuccess(false)
      }, 3000)
    }, 1200)
  }

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col font-sans relative overflow-hidden">
      
      {/* Background Decorative Blurs */}
      <div className="absolute top-0 left-1/4 w-96 h-96 bg-muted/20 rounded-full filter blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-muted/20 rounded-full filter blur-3xl pointer-events-none" />

      <Header />

      <main className="flex-1 pt-28 pb-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto w-full flex flex-col justify-center items-center z-10">
        
        {/* Title Section */}
        <div className="text-center max-w-2xl mx-auto space-y-3 mb-8">
          <h1 className="text-4xl font-extrabold tracking-tight text-foreground sm:text-5xl">
            Контакты
          </h1>
          <p className="text-base text-muted-foreground">
            Есть вопросы или хотите сотрудничать? Отправьте обращение через форму обратной связи, и мы ответим вам в ближайшее время.
          </p>
        </div>

        {/* Contact Form Card (Centered, matching auth card width) */}
        <section className="w-full max-w-lg bg-card border border-border rounded-3xl shadow-xl p-6 sm:p-8 space-y-6">
          <div className="flex items-center gap-3 border-b border-border pb-4">
            <div className="w-10 h-10 rounded-xl bg-muted flex items-center justify-center text-foreground">
              <MessageSquare className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-bold text-lg">Напишите нам</h2>
              <p className="text-xs text-muted-foreground">Заполните поля ниже</p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-1.5">
                  Имя *
                </label>
                <div className="relative">
                  <User className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground/60" />
                  <input
                    type="text"
                    required
                    value={firstName}
                    onChange={(e) => setFirstName(e.target.value)}
                    placeholder="Алишер"
                    className="w-full pl-10 pr-4 py-3 bg-muted/50 border border-border rounded-2xl text-sm focus:outline-none focus:ring-2 focus:ring-ring/50 focus:border-border transition-all"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-1.5">
                  Фамилия
                </label>
                <div className="relative">
                  <User className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground/60" />
                  <input
                    type="text"
                    value={lastName}
                    onChange={(e) => setLastName(e.target.value)}
                    placeholder="Каримов"
                    className="w-full pl-10 pr-4 py-3 bg-muted/50 border border-border rounded-2xl text-sm focus:outline-none focus:ring-2 focus:ring-ring/50 focus:border-border transition-all"
                  />
                </div>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-1.5">
                Номер телефона
              </label>
              <div className="relative">
                <PhoneIcon className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground/60" />
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+7 (707) 123-4567"
                  className="w-full pl-10 pr-4 py-3 bg-muted/50 border border-border rounded-2xl text-sm focus:outline-none focus:ring-2 focus:ring-ring/50 focus:border-border transition-all"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-1.5">
                Электронная почта *
              </label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground/60" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="alisher@example.com"
                  className="w-full pl-10 pr-4 py-3 bg-muted/50 border border-border rounded-2xl text-sm focus:outline-none focus:ring-2 focus:ring-ring/50 focus:border-border transition-all"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-1.5">
                О чем обращение *
              </label>
              <textarea
                required
                rows={4}
                value={about}
                onChange={(e) => setAbout(e.target.value)}
                placeholder="Опишите ваш вопрос или предложение о сотрудничестве..."
                className="w-full px-4 py-3 bg-muted/50 border border-border rounded-2xl text-sm focus:outline-none focus:ring-2 focus:ring-ring/50 focus:border-border transition-all resize-none"
              />
            </div>

            <button
              type="submit"
              disabled={isLoading || isSuccess}
              className="w-full flex items-center justify-center gap-2 bg-foreground text-background py-3.5 px-4 rounded-full font-semibold text-sm hover:opacity-90 transition-all disabled:opacity-75 cursor-pointer mt-2"
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Отправка...</span>
                </>
              ) : isSuccess ? (
                <>
                  <CheckCircle2 className="w-4 h-4 text-green-500" />
                  <span>Обращение отправлено!</span>
                </>
              ) : (
                <>
                  <Send className="w-4 h-4" />
                  <span>Отправить обращение</span>
                </>
              )}
            </button>
          </form>
        </section>

      </main>

      <Footer />
    </div>
  )
}
