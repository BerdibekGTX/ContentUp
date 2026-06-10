"use client"

import { useState, useMemo, useEffect } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { api } from "@/lib/api"
import {
  Search,
  SlidersHorizontal,
  Home,
  BarChart3,
  User,
  LogOut,
  ChevronDown,
  X,
  CheckCircle2,
  TrendingUp,
  DollarSign,
  Play,
  Eye,
  Send,
  AlertCircle,
  Menu,
  Check
} from "lucide-react"

// Types
interface Campaign {
  id: string
  brand: string
  brandLogo: string
  verified: boolean
  timeAgo: string
  title: string
  budgetCurrent: number
  budgetLimit: number
  creators: string
  rate: string
  platforms: string[]
  coverUrl: string
  category: string
  status: "active" | "completed"
  description: string
  requirements: string[]
}

// Data matching the second photo
const initialCampaigns: Campaign[] = [
  {
    id: "1",
    brand: "TripRank",
    brandLogo: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=80&h=80&fit=crop",
    verified: false,
    timeAgo: "3mo",
    title: "TripRank",
    budgetCurrent: 222118,
    budgetLimit: 222752,
    creators: "3K",
    rate: "$0.50/1K",
    platforms: ["youtube", "tiktok", "instagram"],
    coverUrl: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=600&h=400&fit=crop",
    category: "gaming",
    status: "active",
    description: "Создавайте захватывающие видеоролики о путешествиях и приключениях с помощью платформы TripRank. Фокусируйтесь на интересных фактах и красивых локациях.",
    requirements: ["Минимум 15 секунд", "Использовать официальный звук", "Добавить ссылку на TripRank в описании"]
  },
  {
    id: "2",
    brand: "Polymarket Official Clipping",
    brandLogo: "https://images.unsplash.com/photo-1639762681485-074b7f938ba0?w=80&h=80&fit=crop",
    verified: true,
    timeAgo: "3mo",
    title: "Polymarket Official Clipping",
    budgetCurrent: 208975,
    budgetLimit: 240100,
    creators: "3K",
    rate: "$1.50/1K",
    platforms: ["tiktok", "youtube"],
    coverUrl: "https://images.unsplash.com/photo-1639762681485-074b7f938ba0?w=600&h=400&fit=crop",
    category: "finance",
    status: "active",
    description: "Делайте нарезки лучших моментов и прогнозов с платформы ставок Polymarket. Акцент на крупных выигрышах и неожиданных исходах.",
    requirements: ["Высокое разрешение (1080p)", "Субтитры обязательны", "Хэштег #polymarket"]
  },
  {
    id: "3",
    brand: "Yomi Denzel Clipping",
    brandLogo: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=80&h=80&fit=crop",
    verified: true,
    timeAgo: "6mo",
    title: "Yomi Denzel Clipping - 1$ par 1000 vues",
    budgetCurrent: 137223,
    budgetLimit: 143000,
    creators: "169",
    rate: "$1/1K",
    platforms: ["tiktok", "youtube"],
    coverUrl: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=600&h=400&fit=crop",
    category: "clipping",
    status: "active",
    description: "Нарезка лучших моментов из выступлений и интервью известного предпринимателя Yomi Denzel. Темы: дропшиппинг, мотивация, бизнес.",
    requirements: ["Качественный монтаж", "Динамичная музыка на фоне", "Ссылка на курс в био"]
  },
  {
    id: "4",
    brand: "Clip Farm",
    brandLogo: "https://images.unsplash.com/photo-1582268611958-ebfd161ef9cf?w=80&h=80&fit=crop",
    verified: true,
    timeAgo: "14d",
    title: "Boxabl Official Clipping",
    budgetCurrent: 77868,
    budgetLimit: 150000,
    creators: "3K",
    rate: "$1.50/1K",
    platforms: ["youtube", "tiktok", "instagram", "twitter", "facebook"],
    coverUrl: "https://images.unsplash.com/photo-1582268611958-ebfd161ef9cf?w=600&h=400&fit=crop",
    category: "product",
    status: "active",
    description: "Создавайте контент о модульных домах Boxabl. Показывайте процесс сборки, обзоры интерьера и преимущества складных домов.",
    requirements: ["Использовать оригинальные кадры Boxabl", "Фокус на скорости сборки (1 час)", "Упоминание цены"]
  },
  {
    id: "5",
    brand: "Clipping Culture",
    brandLogo: "https://images.unsplash.com/photo-1538481199705-c710c4e965fc?w=80&h=80&fit=crop",
    verified: true,
    timeAgo: "9d",
    title: "Call of Duty - Modern Warfare 4 Reveal...",
    budgetCurrent: 74180,
    budgetLimit: 150000,
    creators: "7K",
    rate: "$1.50/1K",
    platforms: ["youtube", "tiktok", "instagram"],
    coverUrl: "https://images.unsplash.com/photo-1538481199705-c710c4e965fc?w=600&h=400&fit=crop",
    category: "gaming",
    status: "active",
    description: "Создавайте нарезки и хайлайты из официального трейлера Call of Duty: Modern Warfare 4. Добавляйте свои комментарии или музыкальные вставки.",
    requirements: ["Высокий темп нарезки", "Без спойлеров сюжета", "Разрешение 9:16"]
  },
  {
    id: "6",
    brand: "RobTheBank Clips 2.0",
    brandLogo: "https://images.unsplash.com/photo-1614680376593-902f74fa0d41?w=80&h=80&fit=crop",
    verified: false,
    timeAgo: "4mo",
    title: "ROBTHEBANK CLIPS $10/10,000",
    budgetCurrent: 30548,
    budgetLimit: 31000,
    creators: "316",
    rate: "$1/1K",
    platforms: ["tiktok"],
    coverUrl: "https://images.unsplash.com/photo-1614680376593-902f74fa0d41?w=600&h=400&fit=crop",
    category: "gaming",
    status: "active",
    description: "Записывайте и монтируйте самые смешные или эпичные моменты со стримов RobTheBank. Высокие выплаты за просмотры.",
    requirements: ["Использовать логотип RobTheBank в углу", "Только вертикальный формат", "Субтитры на русском языке"]
  },
  {
    id: "7",
    brand: "Virality",
    brandLogo: "https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=80&h=80&fit=crop",
    verified: true,
    timeAgo: "1mo",
    title: "Lovable [Official Clipping]",
    budgetCurrent: 19998,
    budgetLimit: 20000,
    creators: "3K",
    rate: "$1/1K",
    platforms: ["youtube", "tiktok", "instagram"],
    coverUrl: "https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=600&h=400&fit=crop",
    category: "product",
    status: "active",
    description: "Обзоры и демонстрации возможностей AI-платформы Lovable для создания веб-приложений без кода за считанные минуты.",
    requirements: ["Показать процесс создания приложения", "Акцент на быстродействии", "Ссылка на регистрацию в профиле"]
  },
  {
    id: "8",
    brand: "Virality",
    brandLogo: "https://images.unsplash.com/photo-1542751371-adc38448a05e?w=80&h=80&fit=crop",
    verified: true,
    timeAgo: "22d",
    title: "WarHamster [VIRAL STREAMER CLIPPING 2]",
    budgetCurrent: 15755,
    budgetLimit: 18000,
    creators: "1K",
    rate: "$0.75/1K",
    platforms: ["instagram"],
    coverUrl: "https://images.unsplash.com/photo-1542751371-adc38448a05e?w=600&h=400&fit=crop",
    category: "gaming",
    status: "active",
    description: "Создавайте вирусные ролики про игру WarHamster. Смешные нарезки, гайды по прохождению или обзоры персонажей.",
    requirements: ["Минимум 30 секунд", "Качественный звук игры", "Хэштег #warhamster"]
  },
  {
    id: "9",
    brand: "Propaganda",
    brandLogo: "https://images.unsplash.com/photo-1478760329108-5c3ed9d495a0?w=80&h=80&fit=crop",
    verified: true,
    timeAgo: "1mo",
    title: "Tanay Kothari Clipping | $20.5k Budget | $...",
    budgetCurrent: 15224,
    budgetLimit: 20500,
    creators: "841",
    rate: "$1.50/1K",
    platforms: ["youtube", "tiktok", "instagram"],
    coverUrl: "https://images.unsplash.com/photo-1478760329108-5c3ed9d495a0?w=600&h=400&fit=crop",
    category: "clipping",
    status: "active",
    description: "Вирусные клипы с участием инвестора Tanay Kothari. Темы: стартапы, привлечение инвестиций, карьера в Кремниевой долине.",
    requirements: ["Использовать яркие шрифты", "Слайд-шоу или динамичный монтаж", "Добавить призыв к действию в конце"]
  },
  {
    id: "10",
    brand: "ClipHaus",
    brandLogo: "https://images.unsplash.com/photo-1511512578047-dfb367046420?w=80&h=80&fit=crop",
    verified: true,
    timeAgo: "1mo",
    title: "AONIC FUEL",
    budgetCurrent: 11406,
    budgetLimit: 25000,
    creators: "3K",
    rate: "$5/1K",
    platforms: ["youtube", "tiktok", "instagram"],
    coverUrl: "https://images.unsplash.com/photo-1511512578047-dfb367046420?w=600&h=400&fit=crop",
    category: "product",
    status: "completed",
    description: "Продвижение нового энергетического напитка Aonic Fuel. Креативные интеграции, дегустации, спортивные челленджи с банкой напитка.",
    requirements: ["Банка должна быть четко видна в кадре", "Позитивный настрой видео", "Ссылка на покупку в био"]
  }
]

export default function AppDashboard() {
  const router = useRouter()
  const [activeTab, setActiveTab] = useState<"home" | "stats" | "profile">("home")
  const [searchQuery, setSearchQuery] = useState("")
  const [selectedPlatform, setSelectedPlatform] = useState<string | null>(null)
  
  // Filters dropdown
  const [statusFilter, setStatusFilter] = useState<"all" | "active" | "completed">("all")
  const [categoryFilter, setCategoryFilter] = useState<string>("all")
  
  // Active Sidebar Mobile
  const [sidebarOpen, setSidebarOpen] = useState(false)
  
  // Detail Drawer Modal
  const [selectedCampaign, setSelectedCampaign] = useState<Campaign | null>(null)
  const [submitUrl, setSubmitUrl] = useState("")
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submitSuccess, setSubmitSuccess] = useState(false)

  // Creator Profile State
  const [profileName, setProfileName] = useState("")
  const [profileTelegram, setProfileTelegram] = useState("")
  const [profileEmail, setProfileEmail] = useState("")
  const [profileWallet, setProfileWallet] = useState("")
  const [profileBalance, setProfileBalance] = useState(0.0)
  const [profileGender, setProfileGender] = useState("")
  const [profileDob, setProfileDob] = useState("")
  const [profileSpecialization, setProfileSpecialization] = useState("")
  const [profilePhone, setProfilePhone] = useState("")
  const [profileSocials, setProfileSocials] = useState<any[]>([])
  const [profileTikTok, setProfileTikTok] = useState("")
  const [profileInstagram, setProfileInstagram] = useState("")
  const [profileSaved, setProfileSaved] = useState(false)

  // Active Submissions Track State
  const [submissions, setSubmissions] = useState<any[]>([])
  const [campaigns, setCampaigns] = useState<Campaign[]>([])

  const fetchProfile = async () => {
    try {
      const u = await api.getProfile()
      
      if (!u.telegram) {
        localStorage.setItem("temp_register_name", u.name || "")
        router.push("/registration")
        return
      }

      setProfileName(u.name || "")
      setProfileTelegram(u.telegram || "")
      setProfileEmail(u.email || "")
      setProfileWallet(u.wallet_info || "")
      setProfileBalance(u.balance || 0.0)
      setProfileGender(u.gender || "")
      setProfileDob(u.dob || "")
      setProfileSpecialization(u.specialization || "")
      setProfilePhone(u.phone || "")
      setProfileSocials(u.socials || [])

      const tiktokNet = (u.socials || []).find((s: any) => s.platform === "tiktok")
      const instagramNet = (u.socials || []).find((s: any) => s.platform === "instagram")
      setProfileTikTok(tiktokNet ? tiktokNet.username : "")
      setProfileInstagram(instagramNet ? instagramNet.username : "")
    } catch (err: any) {
      console.error("Failed to load profile:", err)
      if (err.message && err.message.includes("401")) {
        router.push("/auth")
      }
    }
  }

  const fetchCampaigns = async () => {
    try {
      const data = await api.listCampaigns({
        platform: selectedPlatform || undefined,
        category: categoryFilter !== "all" ? categoryFilter : undefined,
        status: statusFilter !== "all" ? statusFilter : undefined,
        query: searchQuery || undefined
      })

      const formatTimeAgo = (dateStr: string) => {
        if (!dateStr) return "недавно"
        try {
          const date = new Date(dateStr)
          const now = new Date()
          const diffMs = now.getTime() - date.getTime()
          const diffMins = Math.floor(diffMs / 60000)
          const diffHours = Math.floor(diffMins / 60)
          const diffDays = Math.floor(diffHours / 24)
          
          if (diffMins < 1) return "только что"
          if (diffMins < 60) {
            return `${diffMins} мин. назад`
          } else if (diffHours < 24) {
            return `${diffHours} ч. назад`
          } else {
            return `${diffDays} дн. назад`
          }
        } catch (e) {
          return "недавно"
        }
      }

      const mapped = (data || []).map((c: any) => ({
        ...c,
        brand: c.brand_name || "ContentUp Brand",
        brandLogo: c.brand_logo || "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=80&h=80&fit=crop",
        verified: c.brand_verified || false,
        budgetCurrent: Number(c.budget_current) || 0,
        budgetLimit: Number(c.budget_limit) || 0,
        creators: String(c.creators_count || 0),
        coverUrl: c.cover_url || "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=600&h=400&fit=crop",
        timeAgo: formatTimeAgo(c.created_at)
      }))

      setCampaigns(mapped)
    } catch (err) {
      console.error("Failed to load campaigns:", err)
    }
  }

  const fetchSubmissions = async () => {
    try {
      const data = await api.getMySubmissions()
      setSubmissions(data || [])
    } catch (err) {
      console.error("Failed to load submissions:", err)
    }
  }

  useEffect(() => {
    const token = localStorage.getItem("token")
    if (!token) {
      router.push("/auth")
      return
    }
    fetchProfile()
    fetchSubmissions()
  }, [])

  useEffect(() => {
    fetchCampaigns()
  }, [searchQuery, selectedPlatform, statusFilter, categoryFilter])

  // Reset all filters
  const handleClearFilters = () => {
    setSearchQuery("")
    setSelectedPlatform(null)
    setStatusFilter("all")
    setCategoryFilter("all")
  }

  const handleUrlSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!submitUrl.trim() || !selectedCampaign) return
    setIsSubmitting(true)
    try {
      const sub = await api.submitLink({
        campaign_id: selectedCampaign.id,
        video_url: submitUrl
      })
      setSubmitSuccess(true)
      setSubmissions((prev) => [sub, ...prev])
      setSubmitUrl("")
      setTimeout(() => {
        setSubmitSuccess(false)
        setSelectedCampaign(null)
      }, 1500)
    } catch (err) {
      console.error("Failed to submit link:", err)
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleProfileSave = async (e: React.FormEvent) => {
    e.preventDefault()
    setProfileSaved(false)
    
    const socials = []
    if (profileTikTok.trim()) {
      socials.push({ platform: "tiktok", username: profileTikTok.trim() })
    }
    if (profileInstagram.trim()) {
      socials.push({ platform: "instagram", username: profileInstagram.trim() })
    }

    try {
      const updatedUser = await api.updateProfile({
        name: profileName,
        telegram: profileTelegram,
        email: profileEmail,
        wallet_info: profileWallet,
        gender: profileGender,
        dob: profileDob,
        phone: profilePhone,
        specialization: profileSpecialization,
        socials
      })
      localStorage.setItem("user", JSON.stringify(updatedUser))
      setProfileSaved(true)
      setTimeout(() => setProfileSaved(false), 2000)
    } catch (err) {
      console.error("Failed to save profile:", err)
    }
  }

  return (
    <div className="min-h-screen bg-neutral-950 text-white flex">
      {/* Sidebar - Desktop */}
      <aside className="hidden md:flex flex-col w-64 bg-neutral-900 border-r border-neutral-800 p-6 shrink-0 justify-between">
        <div className="space-y-8">
          {/* Logo */}
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-white flex items-center justify-center text-black font-bold">
              CU
            </div>
            <span className="text-xl font-bold tracking-tight">ContentUp</span>
          </div>

          {/* Nav Links */}
          <nav className="space-y-1.5">
            <button
              onClick={() => {
                setActiveTab("home")
                setSidebarOpen(false)
              }}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-2xl text-sm font-semibold transition-colors ${
                activeTab === "home"
                  ? "bg-white text-black"
                  : "text-neutral-400 hover:text-white hover:bg-neutral-800"
              }`}
            >
              <Home className="w-4 h-4" />
              <span>Главная</span>
            </button>
            <button
              onClick={() => {
                setActiveTab("stats")
                setSidebarOpen(false)
              }}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-2xl text-sm font-semibold transition-colors ${
                activeTab === "stats"
                  ? "bg-white text-black"
                  : "text-neutral-400 hover:text-white hover:bg-neutral-800"
              }`}
            >
              <BarChart3 className="w-4 h-4" />
              <span>Статистика</span>
            </button>
            <button
              onClick={() => {
                setActiveTab("profile")
                setSidebarOpen(false)
              }}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-2xl text-sm font-semibold transition-colors ${
                activeTab === "profile"
                  ? "bg-white text-black"
                  : "text-neutral-400 hover:text-white hover:bg-neutral-800"
              }`}
            >
              <User className="w-4 h-4" />
              <span>Профиль</span>
            </button>
          </nav>
        </div>

        {/* Sidebar Bottom Profile */}
        <div className="pt-6 border-t border-neutral-800">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 rounded-full bg-neutral-800 border border-neutral-700 flex items-center justify-center font-bold text-white text-sm">
              {profileName.substring(0, 2).toUpperCase()}
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-bold truncate">{profileName}</p>
              <p className="text-xs text-neutral-500 truncate">{profileTelegram}</p>
            </div>
          </div>
          <button
            onClick={() => router.push("/")}
            className="w-full flex items-center justify-center gap-2 bg-neutral-800 hover:bg-neutral-700/80 text-white py-2.5 px-4 rounded-xl font-semibold text-xs transition-colors"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Выйти</span>
          </button>
        </div>
      </aside>

      {/* Sidebar - Mobile drawer */}
      {sidebarOpen && (
        <div className="fixed inset-0 bg-black/60 z-50 md:hidden flex">
          <aside className="w-64 bg-neutral-900 border-r border-neutral-800 p-6 flex flex-col justify-between h-full animate-in slide-in-from-left duration-200">
            <div className="space-y-8">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-lg bg-white flex items-center justify-center text-black font-bold">
                    CU
                  </div>
                  <span className="text-xl font-bold tracking-tight">ContentUp</span>
                </div>
                <button onClick={() => setSidebarOpen(false)} className="text-neutral-400 hover:text-white">
                  <X className="w-5 h-5" />
                </button>
              </div>

              <nav className="space-y-1.5">
                <button
                  onClick={() => {
                    setActiveTab("home")
                    setSidebarOpen(false)
                  }}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-2xl text-sm font-semibold transition-colors ${
                    activeTab === "home"
                      ? "bg-white text-black"
                      : "text-neutral-400 hover:text-white hover:bg-neutral-800"
                  }`}
                >
                  <Home className="w-4 h-4" />
                  <span>Главная</span>
                </button>
                <button
                  onClick={() => {
                    setActiveTab("stats")
                    setSidebarOpen(false)
                  }}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-2xl text-sm font-semibold transition-colors ${
                    activeTab === "stats"
                      ? "bg-white text-black"
                      : "text-neutral-400 hover:text-white hover:bg-neutral-800"
                  }`}
                >
                  <BarChart3 className="w-4 h-4" />
                  <span>Статистика</span>
                </button>
                <button
                  onClick={() => {
                    setActiveTab("profile")
                    setSidebarOpen(false)
                  }}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-2xl text-sm font-semibold transition-colors ${
                    activeTab === "profile"
                      ? "bg-white text-black"
                      : "text-neutral-400 hover:text-white hover:bg-neutral-800"
                  }`}
                >
                  <User className="w-4 h-4" />
                  <span>Профиль</span>
                </button>
              </nav>
            </div>

            <div className="pt-6 border-t border-neutral-800">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 rounded-full bg-neutral-800 border border-neutral-700 flex items-center justify-center font-bold text-white text-sm">
                  {profileName.substring(0, 2).toUpperCase()}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-bold truncate">{profileName}</p>
                  <p className="text-xs text-neutral-500 truncate">{profileTelegram}</p>
                </div>
              </div>
              <button
                onClick={() => router.push("/")}
                className="w-full flex items-center justify-center gap-2 bg-neutral-800 hover:bg-neutral-700/80 text-white py-2.5 px-4 rounded-xl font-semibold text-xs transition-colors"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Выйти</span>
              </button>
            </div>
          </aside>
          <div className="flex-1" onClick={() => setSidebarOpen(false)} />
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 bg-neutral-950">
        {/* Mobile Header */}
        <header className="md:hidden flex items-center justify-between p-4 bg-neutral-900 border-b border-neutral-800">
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 rounded-lg bg-white flex items-center justify-center text-black font-bold text-sm">
              CU
            </div>
            <span className="text-lg font-bold tracking-tight">ContentUp</span>
          </div>
          <button
            onClick={() => setSidebarOpen(true)}
            className="p-2 bg-neutral-800 text-white rounded-xl"
          >
            <Menu className="w-5 h-5" />
          </button>
        </header>

        {/* Dynamic Content Panel */}
        <main className="flex-1 overflow-y-auto p-4 md:p-8 space-y-8">
          {activeTab === "home" && (
            <>
              {/* Top Filters & Search bar (Direct copy of the 2nd photo layout) */}
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                {/* Search & Social filter Row */}
                <div className="flex flex-wrap items-center gap-3">
                  {/* Search Input */}
                  <div className="relative flex-1 min-w-[260px] max-w-sm">
                    <Search className="w-4 h-4 text-neutral-500 absolute left-4.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      placeholder="Campaigns and creators"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="w-full pl-11 pr-12 py-2.5 bg-neutral-900 border border-neutral-800 rounded-full text-sm text-white placeholder-neutral-500 focus:outline-none focus:ring-1 focus:ring-neutral-700"
                    />
                    <kbd className="absolute right-4 top-1/2 -translate-y-1/2 hidden sm:inline-flex items-center gap-0.5 text-[10px] font-mono text-neutral-500 bg-neutral-850 px-1.5 py-0.5 rounded border border-neutral-800">
                      <span>⌘</span>
                      <span>K</span>
                    </kbd>
                  </div>

                  {/* Hamburger menu filter icon */}
                  <button className="p-2.5 bg-neutral-900 border border-neutral-800 rounded-full text-white hover:bg-neutral-800 transition-colors">
                    <SlidersHorizontal className="w-4 h-4" />
                  </button>

                  {/* Social Buttons */}
                  <div className="flex items-center gap-1.5">
                    {[
                      { name: "Youtube", val: "youtube", icon: "▶" },
                      { name: "TikTok", val: "tiktok", icon: "🎵" },
                      { name: "Instagram", val: "instagram", icon: "📸" },
                      { name: "Twitter", val: "twitter", icon: "𝕏" },
                      { name: "Facebook", val: "facebook", icon: "ⓕ" }
                    ].map((platform) => (
                      <button
                        key={platform.name}
                        onClick={() => setSelectedPlatform(selectedPlatform === platform.val ? null : platform.val)}
                        className={`w-9 h-9 rounded-full flex items-center justify-center text-sm font-semibold transition-all border ${
                          selectedPlatform === platform.val
                            ? "bg-white text-black border-white"
                            : "bg-neutral-900 text-neutral-400 border-neutral-800 hover:text-white hover:bg-neutral-800"
                        }`}
                        title={platform.name}
                      >
                        <span>{platform.icon}</span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Right Filter Buttons */}
                <div className="flex flex-wrap items-center gap-3">
                  {/* Clear filter */}
                  {(searchQuery || selectedPlatform || statusFilter !== "all" || categoryFilter !== "all") && (
                    <button
                      onClick={handleClearFilters}
                      className="text-xs text-neutral-400 hover:text-white flex items-center gap-1 py-2 px-3 hover:bg-neutral-900 rounded-full transition-colors"
                    >
                      <X className="w-3.5 h-3.5 text-neutral-500" />
                      <span>Clear</span>
                    </button>
                  )}

                  {/* Dropdowns */}
                  <div className="relative">
                    <select
                      value={statusFilter}
                      onChange={(e) => setStatusFilter(e.target.value as any)}
                      className="appearance-none bg-neutral-900 border border-neutral-800 text-white py-2 pl-4 pr-9 rounded-full text-xs font-semibold focus:outline-none focus:ring-1 focus:ring-neutral-700 cursor-pointer"
                    >
                      <option value="all">Status</option>
                      <option value="active">Active</option>
                      <option value="completed">Completed</option>
                    </select>
                    <ChevronDown className="w-3.5 h-3.5 text-neutral-400 absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  </div>

                  <div className="relative">
                    <select
                      value={categoryFilter}
                      onChange={(e) => setCategoryFilter(e.target.value)}
                      className="appearance-none bg-neutral-900 border border-neutral-800 text-white py-2 pl-4 pr-9 rounded-full text-xs font-semibold focus:outline-none focus:ring-1 focus:ring-neutral-700 cursor-pointer"
                    >
                      <option value="all">Category</option>
                      <option value="gaming">Gaming</option>
                      <option value="finance">Finance</option>
                      <option value="clipping">Clipping</option>
                      <option value="product">Product</option>
                    </select>
                    <ChevronDown className="w-3.5 h-3.5 text-neutral-400 absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  </div>
                </div>
              </div>

              {/* Grid Header */}
              <div className="flex items-center justify-between pt-4">
                <h2 className="text-xl font-bold tracking-tight">Most Paid Out</h2>
                <span className="text-xs text-neutral-500 font-semibold">
                  Показано: {campaigns.length}
                </span>
              </div>

              {/* Campaigns Grid (matching 2nd photo style) */}
              <div className="grid sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
                {campaigns.map((c) => {
                  const progressPercentage = Math.round((c.budgetCurrent / c.budgetLimit) * 100)
                  return (
                    <div
                      key={c.id}
                      onClick={() => {
                        setSelectedCampaign(c)
                        setSubmitUrl("")
                      }}
                      className="bg-neutral-900 border border-neutral-800 rounded-2xl overflow-hidden hover:border-neutral-700 hover:shadow-xl transition-all cursor-pointer group flex flex-col justify-between"
                    >
                      {/* Image / Header aspect */}
                      <div className="aspect-[4/3] bg-neutral-950 relative overflow-hidden shrink-0">
                        {/* Cover Image */}
                        <img
                          src={c.coverUrl}
                          alt={c.title}
                          className="w-full h-full object-cover opacity-80 group-hover:scale-105 group-hover:opacity-100 transition-all duration-300"
                        />
                        {/* Shadow Gradient inside */}
                        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-black/35" />

                        {/* Top corner brand label */}
                        <div className="absolute top-3 left-3 bg-black/60 backdrop-blur-md px-2 py-0.5 rounded text-[10px] font-semibold text-neutral-400 uppercase tracking-widest border border-neutral-800/50">
                          powered by VIRALITY
                        </div>

                        {/* Platform indicators at bottom right of thumbnail */}
                        <div className="absolute bottom-2.5 right-2.5 flex gap-1 z-10">
                          {c.platforms.map((p) => (
                            <span
                              key={p}
                              className="w-5 h-5 rounded-full bg-black/70 backdrop-blur border border-neutral-800 flex items-center justify-center text-[9px] font-bold text-neutral-300"
                            >
                              {p === "youtube" ? "▶" : p === "tiktok" ? "🎵" : p === "instagram" ? "📸" : "𝕏"}
                            </span>
                          ))}
                        </div>
                      </div>

                      {/* Info body */}
                      <div className="p-3.5 flex flex-col justify-between flex-1">
                        <div>
                          {/* Row 1: Brand details */}
                          <div className="flex items-center gap-1.5 mb-1.5 text-[11px] text-neutral-400">
                            <img
                              src={c.brandLogo}
                              alt={c.brand}
                              className="w-4.5 h-4.5 rounded-full object-cover border border-neutral-800"
                            />
                            <span className="font-bold text-white truncate max-w-[80px]">
                              {c.brand}
                            </span>
                            {c.verified && (
                              <span
                                className="w-3.5 h-3.5 rounded-full bg-amber-500 flex items-center justify-center text-[8px] text-black font-extrabold"
                                title="Verified"
                              >
                                ✓
                              </span>
                            )}
                            <span className="text-neutral-600 font-extrabold">•</span>
                            <span className="font-semibold text-neutral-500">{c.timeAgo}</span>
                          </div>

                          {/* Row 2: Title */}
                          <h3 className="font-bold text-sm text-neutral-100 leading-snug mb-3.5 group-hover:text-white transition-colors line-clamp-2 min-h-[40px]">
                            {c.title}
                          </h3>
                        </div>

                        {/* Row 3: Budget progress bar & values */}
                        <div className="space-y-2.5">
                          {/* Budget values */}
                          <div className="flex justify-between items-center text-xs">
                            <span className="font-bold text-neutral-300">
                              ${c.budgetCurrent.toLocaleString()}
                              <span className="text-[10px] text-neutral-600 font-normal">
                                /${c.budgetLimit.toLocaleString()}
                              </span>
                            </span>
                            {/* Blue badge */}
                            <span className="bg-neutral-800/80 border border-neutral-750 px-2 py-0.5 rounded text-[10px] font-bold text-blue-400 flex items-center gap-1 select-none">
                              <span>👤 {c.creators}</span>
                              <span className="text-neutral-500">|</span>
                              <span>{c.rate}</span>
                            </span>
                          </div>

                          {/* Progress bar */}
                          <div className="h-1 bg-neutral-800 rounded-full overflow-hidden">
                            <div
                              className="h-full bg-white rounded-full transition-all duration-300"
                              style={{ width: `${progressPercentage}%` }}
                            />
                          </div>
                        </div>
                      </div>
                    </div>
                  )
                })}
              </div>

              {campaigns.length === 0 && (
                <div className="text-center py-20 bg-neutral-900/30 border border-neutral-850 rounded-2xl">
                  <AlertCircle className="w-8 h-8 text-neutral-600 mx-auto mb-3" />
                  <p className="text-sm text-neutral-400">Кампании не найдены по выбранным фильтрам</p>
                </div>
              )}
            </>
          )}

          {activeTab === "stats" && (
            <div className="space-y-6 max-w-5xl">
              <h2 className="text-2xl font-bold tracking-tight">Статистика доходов</h2>

              {/* Stats overview cards */}
              <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="bg-neutral-900 border border-neutral-800 p-5 rounded-2xl space-y-2">
                  <div className="flex items-center justify-between text-neutral-400">
                    <span className="text-xs font-semibold">Всего заработано</span>
                    <DollarSign className="w-4 h-4 text-green-500" />
                  </div>
                  <p className="text-2xl font-bold">
                    ${profileBalance.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                  </p>
                  <p className="text-[11px] text-neutral-500">За все время</p>
                </div>

                <div className="bg-neutral-900 border border-neutral-800 p-5 rounded-2xl space-y-2">
                  <div className="flex items-center justify-between text-neutral-400">
                    <span className="text-xs font-semibold">В обработке</span>
                    <Play className="w-4 h-4 text-blue-500" />
                  </div>
                  <p className="text-2xl font-bold">
                    ${submissions.filter((s: any) => s.status === "pending").reduce((sum: number, s: any) => sum + s.payout_amount, 0).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                  </p>
                  <p className="text-[11px] text-neutral-500">Ожидает проверки брендами</p>
                </div>

                <div className="bg-neutral-900 border border-neutral-800 p-5 rounded-2xl space-y-2">
                  <div className="flex items-center justify-between text-neutral-400">
                    <span className="text-xs font-semibold">Просмотры</span>
                    <Eye className="w-4 h-4 text-purple-500" />
                  </div>
                  <p className="text-2xl font-bold">
                    {submissions.reduce((sum: number, s: any) => sum + s.views_count, 0).toLocaleString()}
                  </p>
                  <p className="text-[11px] text-neutral-500">По отправленным роликам</p>
                </div>

                <div className="bg-neutral-900 border border-neutral-800 p-5 rounded-2xl space-y-2">
                  <div className="flex items-center justify-between text-neutral-400">
                    <span className="text-xs font-semibold">Средний CTR</span>
                    <TrendingUp className="w-4 h-4 text-amber-500" />
                  </div>
                  <p className="text-2xl font-bold">+8.4%</p>
                  <p className="text-[11px] text-neutral-500">Соответствует топ-креаторам</p>
                </div>
              </div>

              {/* Submissions Table / list */}
              <div className="bg-neutral-900 border border-neutral-800 rounded-2xl overflow-hidden">
                <div className="p-5 border-b border-neutral-850 flex items-center justify-between">
                  <h3 className="font-bold">Мои отправленные работы</h3>
                  <span className="text-xs text-neutral-500">Всего: {submissions.length}</span>
                </div>
                <div className="divide-y divide-neutral-850">
                  {submissions.map((sub, idx) => {
                    const formattedDate = new Date(sub.submitted_at).toLocaleDateString("ru-RU", {
                      day: "numeric",
                      month: "short"
                    });
                    const statusText = sub.status === "approved" ? "Одобрено" : sub.status === "rejected" ? "Отклонено" : "В обработке";
                    const statusClass = sub.status === "approved"
                      ? "bg-green-500/10 text-green-500 border border-green-500/20"
                      : sub.status === "rejected"
                      ? "bg-red-500/10 text-red-500 border border-red-500/20"
                      : "bg-blue-500/10 text-blue-500 border border-blue-500/20";
                    return (
                      <div key={sub.id || idx} className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-lg bg-neutral-800 border border-neutral-700 flex items-center justify-center text-xs font-bold text-neutral-300">
                            {(sub.campaign_title || "C").substring(0, 1).toUpperCase()}
                          </div>
                          <div>
                            <p className="text-sm font-semibold">{sub.campaign_title || "Неизвестное задание"}</p>
                            <a
                              href={sub.video_url}
                              target="_blank"
                              rel="noreferrer"
                              className="text-xs text-neutral-500 hover:text-white underline truncate block max-w-xs sm:max-w-md"
                            >
                              {sub.video_url}
                            </a>
                          </div>
                        </div>

                        <div className="flex items-center justify-between sm:justify-end gap-6">
                          <span className="text-xs text-neutral-500">{formattedDate}</span>
                          <span className={`px-3 py-1 rounded-full text-xs font-bold ${statusClass}`}>
                            {statusText}
                          </span>
                        </div>
                      </div>
                    )
                  })}
                </div>
              </div>
            </div>
          )}

          {activeTab === "profile" && (
            <div className="max-w-xl space-y-6">
              <div>
                <h2 className="text-2xl font-bold tracking-tight">Редактирование профиля</h2>
                <p className="text-sm text-neutral-500 mt-1">
                  Настройте ваши данные для получения предложений от брендов и вывода средств.
                </p>
              </div>

              <form onSubmit={handleProfileSave} className="bg-neutral-900 border border-neutral-800 rounded-2xl p-6 space-y-5">
                <div>
                  <label className="block text-sm font-semibold text-neutral-300 mb-1.5">
                    ФИО / Псевдоним
                  </label>
                  <input
                    type="text"
                    required
                    value={profileName}
                    onChange={(e) => setProfileName(e.target.value)}
                    className="w-full px-4 py-3 bg-neutral-850 border border-neutral-800 rounded-xl text-sm text-white focus:outline-none focus:ring-1 focus:ring-neutral-700"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-neutral-300 mb-1.5">
                    Telegram ник
                  </label>
                  <input
                    type="text"
                    required
                    value={profileTelegram}
                    onChange={(e) => setProfileTelegram(e.target.value)}
                    className="w-full px-4 py-3 bg-neutral-850 border border-neutral-800 rounded-xl text-sm text-white focus:outline-none focus:ring-1 focus:ring-neutral-700"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-neutral-300 mb-1.5">
                    Email
                  </label>
                  <input
                    type="email"
                    required
                    value={profileEmail}
                    onChange={(e) => setProfileEmail(e.target.value)}
                    className="w-full px-4 py-3 bg-neutral-850 border border-neutral-800 rounded-xl text-sm text-white focus:outline-none focus:ring-1 focus:ring-neutral-700"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-neutral-300 mb-1.5">
                    Реквизиты для выплат
                  </label>
                  <input
                    type="text"
                    required
                    value={profileWallet}
                    onChange={(e) => setProfileWallet(e.target.value)}
                    placeholder="Например, Номер телефона для перевода Kaspi"
                    className="w-full px-4 py-3 bg-neutral-850 border border-neutral-800 rounded-xl text-sm text-white focus:outline-none focus:ring-1 focus:ring-neutral-700"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-semibold text-neutral-300 mb-1.5">
                      Специализация
                    </label>
                    <select
                      value={profileSpecialization}
                      onChange={(e) => setProfileSpecialization(e.target.value)}
                      className="w-full px-4 py-3 bg-neutral-850 border border-neutral-800 rounded-xl text-sm text-white focus:outline-none focus:ring-1 focus:ring-neutral-700"
                    >
                      <option value="">Не указано</option>
                      <option value="ugc">UGC Креатор</option>
                      <option value="clipper">Клиппер</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-neutral-300 mb-1.5">
                      Номер телефона
                    </label>
                    <input
                      type="tel"
                      value={profilePhone}
                      onChange={(e) => setProfilePhone(e.target.value)}
                      placeholder="+7 (___) ___-__-__"
                      className="w-full px-4 py-3 bg-neutral-850 border border-neutral-800 rounded-xl text-sm text-white focus:outline-none focus:ring-1 focus:ring-neutral-700"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-semibold text-neutral-300 mb-1.5">
                      Пол
                    </label>
                    <select
                      value={profileGender}
                      onChange={(e) => setProfileGender(e.target.value)}
                      className="w-full px-4 py-3 bg-neutral-850 border border-neutral-800 rounded-xl text-sm text-white focus:outline-none focus:ring-1 focus:ring-neutral-700"
                    >
                      <option value="">Не указано</option>
                      <option value="male">Мужской</option>
                      <option value="female">Женский</option>
                      <option value="other">Другой</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-neutral-300 mb-1.5">
                      Дата рождения
                    </label>
                    <input
                      type="date"
                      value={profileDob}
                      onChange={(e) => setProfileDob(e.target.value)}
                      className="w-full px-4 py-3 bg-neutral-850 border border-neutral-800 rounded-xl text-sm text-white focus:outline-none focus:ring-1 focus:ring-neutral-700"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-semibold text-neutral-300 mb-1.5">
                      TikTok Handle
                    </label>
                    <input
                      type="text"
                      value={profileTikTok}
                      onChange={(e) => setProfileTikTok(e.target.value)}
                      placeholder="@username"
                      className="w-full px-4 py-3 bg-neutral-850 border border-neutral-800 rounded-xl text-sm text-white focus:outline-none focus:ring-1 focus:ring-neutral-700"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-neutral-300 mb-1.5">
                      Instagram Handle
                    </label>
                    <input
                      type="text"
                      value={profileInstagram}
                      onChange={(e) => setProfileInstagram(e.target.value)}
                      placeholder="@username"
                      className="w-full px-4 py-3 bg-neutral-850 border border-neutral-800 rounded-xl text-sm text-white focus:outline-none focus:ring-1 focus:ring-neutral-700"
                    />
                  </div>
                </div>

                <div className="flex items-center justify-between pt-4">
                  <button
                    type="submit"
                    className="bg-white text-black py-3 px-6 rounded-full font-semibold text-sm hover:opacity-90 transition-opacity"
                  >
                    Сохранить изменения
                  </button>
                  {profileSaved && (
                    <span className="text-xs text-green-500 font-bold flex items-center gap-1.5">
                      <CheckCircle2 className="w-4 h-4" />
                      <span>Сохранено!</span>
                    </span>
                  )}
                </div>
              </form>
            </div>
          )}
        </main>
      </div>

      {/* Campaign Detail Drawer/Modal */}
      {selectedCampaign && (
        <div className="fixed inset-0 z-50 flex items-center justify-end bg-black/70 animate-in fade-in duration-200">
          <div className="w-full max-w-xl h-full bg-neutral-900 border-l border-neutral-800 p-6 sm:p-8 flex flex-col justify-between overflow-y-auto animate-in slide-in-from-right duration-300">
            <div className="space-y-6">
              {/* Drawer Header */}
              <div className="flex items-center justify-between">
                <button
                  onClick={() => setSelectedCampaign(null)}
                  className="p-2 bg-neutral-800 text-neutral-400 hover:text-white rounded-full transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
                <span className={`px-2.5 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider ${
                  selectedCampaign.status === "active"
                    ? "bg-green-500/10 text-green-400 border border-green-500/20"
                    : "bg-neutral-800 text-neutral-500 border border-neutral-750"
                }`}>
                  {selectedCampaign.status === "active" ? "Активно" : "Завершено"}
                </span>
              </div>

              {/* Campaign main metadata */}
              <div className="flex gap-4 items-center">
                <img
                  src={selectedCampaign.brandLogo}
                  alt={selectedCampaign.brand}
                  className="w-16 h-16 rounded-2xl object-cover border border-neutral-800"
                />
                <div>
                  <div className="flex items-center gap-1.5">
                    <h3 className="font-bold text-lg text-white">{selectedCampaign.brand}</h3>
                    {selectedCampaign.verified && (
                      <span className="w-4 h-4 rounded-full bg-amber-500 flex items-center justify-center text-[9px] text-black font-extrabold">
                        ✓
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-neutral-500">Добавлено {selectedCampaign.timeAgo}</p>
                </div>
              </div>

              <h4 className="text-xl font-bold leading-snug">{selectedCampaign.title}</h4>

              {/* Budget rates info panel */}
              <div className="grid grid-cols-2 gap-4 bg-neutral-950 p-4 rounded-2xl border border-neutral-850">
                <div>
                  <span className="block text-xs text-neutral-500 font-semibold mb-1">Оплата за просмотры</span>
                  <span className="text-lg font-bold text-white">{selectedCampaign.rate}</span>
                </div>
                <div>
                  <span className="block text-xs text-neutral-500 font-semibold mb-1">Осталось в бюджете</span>
                  <span className="text-lg font-bold text-white">
                    ${(selectedCampaign.budgetLimit - selectedCampaign.budgetCurrent).toLocaleString()}
                  </span>
                </div>
              </div>

              {/* Description */}
              <div className="space-y-2">
                <h5 className="font-bold text-sm text-neutral-300">Описание задачи</h5>
                <p className="text-sm text-neutral-400 leading-relaxed">
                  {selectedCampaign.description}
                </p>
              </div>

              {/* Requirements list */}
              <div className="space-y-2">
                <h5 className="font-bold text-sm text-neutral-300">Требования к видео</h5>
                <ul className="space-y-2">
                  {selectedCampaign.requirements.map((req, idx) => (
                    <li key={idx} className="flex gap-2.5 items-start text-sm text-neutral-400">
                      <Check className="w-4.5 h-4.5 text-green-500 shrink-0 mt-0.5" />
                      <span>{req}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* URL Submission Form */}
            <div className="pt-6 border-t border-neutral-800 mt-8">
              {submitSuccess ? (
                <div className="bg-green-500/10 border border-green-500/20 text-green-400 p-4 rounded-2xl flex items-center gap-3">
                  <CheckCircle2 className="w-5 h-5" />
                  <span className="text-sm font-semibold">Ссылка успешно отправлена на проверку!</span>
                </div>
              ) : selectedCampaign.status === "completed" ? (
                <div className="bg-neutral-950 p-4 rounded-2xl text-center text-sm text-neutral-500">
                  Прием заявок завершен
                </div>
              ) : (
                <form onSubmit={handleUrlSubmit} className="space-y-3">
                  <label className="block text-xs font-semibold text-neutral-400">
                    Отправить опубликованную ссылку на видео
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="url"
                      required
                      value={submitUrl}
                      onChange={(e) => setSubmitUrl(e.target.value)}
                      placeholder="https://www.tiktok.com/@username/video/..."
                      className="flex-1 px-4 py-3 bg-neutral-950 border border-neutral-800 rounded-xl text-sm text-white placeholder-neutral-600 focus:outline-none focus:ring-1 focus:ring-neutral-700"
                    />
                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className="bg-white text-black px-4.5 rounded-xl font-bold flex items-center justify-center hover:opacity-90 disabled:opacity-50"
                    >
                      <Send className="w-4 h-4" />
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
