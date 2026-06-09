"use client"

import { useState, useMemo } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import {
  Search,
  SlidersHorizontal,
  Home,
  BarChart3,
  User,
  LogOut,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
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

// Social Icons
const TikTokIcon = ({ className = "w-4 h-4" }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="currentColor">
    <path d="M12.525.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.02 1.76 4.05 1.13.97 2.61 1.43 4.1 1.51v3.76c-1.8-.02-3.58-.56-5.02-1.68-.15-.12-.3-.24-.43-.37v7.22c0 3.66-2.45 6.99-6 7.42-3.64.44-7.23-1.83-8.03-5.38C.05 13.01 2.21 9.07 6 8.35c.95-.18 1.93-.11 2.85.19v3.83c-1.12-.41-2.4-.2-3.32.54-.99.78-1.37 2.14-.94 3.32.4 1.1 1.55 1.83 2.72 1.76 1.34-.07 2.45-1.15 2.5-2.49.02-2.58.01-5.16.01-7.74.01-2.58 0-5.16.01-7.74z" />
  </svg>
)

const InstagramIcon = ({ className = "w-4 h-4" }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="2" y="2" width="20" height="20" rx="5" ry="5"></rect>
    <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"></path>
    <line x1="17.5" y1="6.5" x2="17.51" y2="6.5"></line>
  </svg>
)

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
    category: "ugc",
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
    category: "ugc",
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
    category: "ugc",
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
    category: "ugc",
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
    category: "ugc",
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
    category: "ugc",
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
    category: "ugc",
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
    category: "ugc",
    status: "completed",
    description: "Продвижение нового энергетического напитка Aonic Fuel. Креативные интеграции, дегустации, спортивные челленджи с банкой напитка.",
    requirements: ["Банка должна быть четко видна в кадре", "Позитивный настрой видео", "Ссылка на покупку в био"]
  }
]

export default function AppDashboard() {
  const router = useRouter()
  const [activeTab, setActiveTab] = useState<"home" | "stats" | "profile">("home")
  const [currentSlide, setCurrentSlide] = useState(0)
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
  const [profileName, setProfileName] = useState("Алишер")
  const [profileTelegram, setProfileTelegram] = useState("@alisher_ugc")
  const [profileEmail, setProfileEmail] = useState("alisher.creator@gmail.com")
  const [profileWallet, setProfileWallet] = useState("Kaspi: 8-707-123-45-67")
  const [profileSaved, setProfileSaved] = useState(false)

  // Active Submissions Track State (for statistics / dashboard feel)
  const [submissions, setSubmissions] = useState<Array<{ campaignId: string; url: string; status: string; date: string }>>([
    { campaignId: "3", url: "https://www.tiktok.com/@alisher_ugc/video/739102941", status: "В обработке", date: "Сегодня" },
    { campaignId: "7", url: "https://www.instagram.com/reel/C8a129kLp0/", status: "Одобрено", date: "Вчера" }
  ])

  // Dynamic header information based on active tab
  const headerInfo = useMemo(() => {
    switch (activeTab) {
      case "home":
        return {
          title: "Discover Campaigns",
          iconBg: "bg-orange-500",
          icon: <Eye className="w-4.5 h-4.5 text-white" />
        }
      case "stats":
        return {
          title: "Statistics Overview",
          iconBg: "bg-blue-600",
          icon: <BarChart3 className="w-4.5 h-4.5 text-white" />
        }
      case "profile":
        return {
          title: "Creator Profile",
          iconBg: "bg-purple-600",
          icon: <User className="w-4.5 h-4.5 text-white" />
        }
      default:
        return {
          title: "ContentUp",
          iconBg: "bg-neutral-800",
          icon: <Eye className="w-4.5 h-4.5 text-white" />
        }
    }
  }, [activeTab])

  // Featured campaigns for the homepage hero carousel
  const featuredCampaigns = useMemo(() => {
    return [
      {
        ...initialCampaigns[2], // Yomi Denzel
        watermark: "YOMI DENZEL",
        gradient: "from-orange-950/70 via-neutral-900 to-orange-900/30",
        avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&h=200&fit=crop"
      },
      {
        ...initialCampaigns[0], // TripRank
        watermark: "TRIP RANK",
        gradient: "from-purple-950/70 via-neutral-900 to-indigo-900/30",
        avatar: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=200&h=200&fit=crop"
      },
      {
        ...initialCampaigns[1], // Polymarket
        watermark: "POLY MARKET",
        gradient: "from-blue-950/70 via-neutral-900 to-cyan-900/30",
        avatar: "https://images.unsplash.com/photo-1639762681485-074b7f938ba0?w=200&h=200&fit=crop"
      }
    ]
  }, [])

  // Filtered campaigns list based on query, platform and dropdowns
  const filteredCampaigns = useMemo(() => {
    return initialCampaigns.filter((c) => {
      const matchesSearch =
        c.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        c.brand.toLowerCase().includes(searchQuery.toLowerCase())
      
      const matchesPlatform = selectedPlatform
        ? c.platforms.includes(selectedPlatform.toLowerCase())
        : true

      const matchesStatus =
        statusFilter === "all" ? true : c.status === statusFilter

      const matchesCategory =
        categoryFilter === "all" ? true : c.category === categoryFilter

      return matchesSearch && matchesPlatform && matchesStatus && matchesCategory
    })
  }, [searchQuery, selectedPlatform, statusFilter, categoryFilter])

  // Reset all filters
  const handleClearFilters = () => {
    setSearchQuery("")
    setSelectedPlatform(null)
    setStatusFilter("all")
    setCategoryFilter("all")
  }

  // Handle URL video submit
  const handleUrlSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!submitUrl.trim() || !selectedCampaign) return
    setIsSubmitting(true)
    setTimeout(() => {
      setIsSubmitting(false)
      setSubmitSuccess(true)
      // Add submission
      setSubmissions((prev) => [
        {
          campaignId: selectedCampaign.id,
          url: submitUrl,
          status: "В обработке",
          date: "Только что"
        },
        ...prev
      ])
      setSubmitUrl("")
      setTimeout(() => {
        setSubmitSuccess(false)
        setSelectedCampaign(null)
      }, 1500)
    }, 1200)
  }

  const handleProfileSave = (e: React.FormEvent) => {
    e.preventDefault()
    setProfileSaved(true)
    setTimeout(() => setProfileSaved(false), 2000)
  }

  return (
    <div className="h-screen overflow-hidden bg-neutral-950 text-white flex">
      {/* Sidebar - Desktop */}
      <aside className="hidden md:flex flex-col w-64 bg-neutral-900 border-r border-neutral-800 pl-4 pr-4 py-6 shrink-0 justify-between">
        <div className="space-y-8">
          {/* Logo */}
          <div className="flex items-center gap-2.5 px-4">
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
        <div className="pt-6">
          <button
            onClick={() => router.push("/")}
            className="w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-xs font-semibold bg-neutral-900 hover:bg-neutral-800 text-neutral-400 hover:text-white border border-neutral-800 hover:border-neutral-700 transition-all cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Выйти</span>
          </button>
        </div>
      </aside>

      {/* Sidebar - Mobile drawer */}
      {sidebarOpen && (
        <div className="fixed inset-0 bg-black/60 z-50 md:hidden flex">
          <aside className="w-64 bg-neutral-900 border-r border-neutral-800 pl-4 pr-4 py-6 flex flex-col justify-between h-full animate-in slide-in-from-left duration-200">
            <div className="space-y-8">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5 px-4">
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

            <div className="pt-6">
              <button
                onClick={() => router.push("/")}
                className="w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-xs font-semibold bg-neutral-900 hover:bg-neutral-800 text-neutral-400 hover:text-white border border-neutral-800 hover:border-neutral-700 transition-all cursor-pointer"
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

        {/* Desktop Header */}
        <header className="hidden md:flex items-center justify-between px-8 py-4.5 bg-neutral-900 border-b border-neutral-800 shrink-0">
          <div className="flex items-center gap-3">
            <h1 className="text-sm font-bold text-white tracking-tight">{headerInfo.title}</h1>
          </div>
        </header>

        {/* Dynamic Content Panel */}
        <main className="flex-1 overflow-y-auto p-4 md:p-8 space-y-8">
          {activeTab === "home" && (
            <>
              {/* Featured Carousel Banner */}
              <div className="relative -mx-4 -mt-4 md:-mx-8 md:-mt-8 rounded-none overflow-hidden bg-neutral-950 min-h-[380px] lg:h-[380px] flex flex-col lg:flex-row justify-between mb-8 transition-all duration-500">
                {/* Gradient background */}
                <div className={`absolute inset-0 bg-gradient-to-r ${featuredCampaigns[currentSlide].gradient} opacity-90 transition-all duration-500`} />
                
                {/* Left side content */}
                <div className="relative z-10 flex-1 pl-4 md:pl-8 pr-6 sm:pr-8 py-6 sm:py-8 lg:py-10 flex flex-col justify-between max-w-2xl">


                  {/* Watermark */}
                  <div className="absolute top-1/2 left-4 md:left-8 -translate-y-1/2 text-7xl sm:text-8xl font-black tracking-widest text-white/[0.02] select-none pointer-events-none uppercase font-sans break-all max-w-md leading-none">
                    {featuredCampaigns[currentSlide].watermark}
                  </div>

                  {/* Main info */}
                  <div>
                    <div className="flex items-center gap-1.5 text-xs text-neutral-350 font-bold mb-2">
                      <img src={featuredCampaigns[currentSlide].brandLogo} className="w-4.5 h-4.5 rounded-full object-cover border border-white/10" alt="" />
                      <span>{featuredCampaigns[currentSlide].brand}</span>
                      {featuredCampaigns[currentSlide].verified && (
                        <span className="w-3.5 h-3.5 rounded-full bg-amber-500 flex items-center justify-center text-[8px] text-black font-extrabold">✓</span>
                      )}
                    </div>
                    <h2 className="text-xl sm:text-2xl lg:text-3xl font-extrabold text-white tracking-tight leading-tight mb-3">
                      {featuredCampaigns[currentSlide].title}
                    </h2>
                    <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-neutral-400 mb-6">
                      <span>Personal brand</span>
                      <span className="text-neutral-650 font-bold">•</span>
                      <span className="text-white font-semibold">{featuredCampaigns[currentSlide].rate} views</span>
                      <span className="text-neutral-650 font-bold">•</span>
                      <span>Budget: ${featuredCampaigns[currentSlide].budgetLimit.toLocaleString()}</span>
                    </div>
                  </div>

                  {/* Join Campaign Button */}
                  <div>
                    <button
                      onClick={() => setSelectedCampaign(featuredCampaigns[currentSlide])}
                      className="bg-white hover:bg-neutral-100 text-black text-base font-bold px-9 py-3.5 rounded-full transition-all duration-200 shadow-lg cursor-pointer"
                    >
                      Join Campaign
                    </button>
                  </div>
                </div>

                {/* Right side image */}
                <div className="relative w-full lg:w-[45%] shrink-0 min-h-[220px] lg:min-h-0">
                  <img
                    src={featuredCampaigns[currentSlide].coverUrl}
                    className="absolute inset-0 w-full h-full object-cover object-center"
                    alt=""
                  />
                  {/* Blending gradients */}
                  <div className="absolute inset-0 bg-gradient-to-t from-neutral-950 via-transparent to-transparent lg:bg-gradient-to-r lg:from-neutral-950 lg:to-transparent" />
                  
                  {/* Carousel controls - positioned in the bottom right corner of the right container */}
                  <div className="absolute bottom-6 right-4 md:right-8 z-20 flex items-center gap-4">
                    {/* Indicators */}
                    <div className="flex items-center gap-1.5">
                      {featuredCampaigns.map((_, idx) => (
                        <button
                          key={idx}
                          onClick={() => setCurrentSlide(idx)}
                          className={`h-1 rounded-full transition-all duration-300 cursor-pointer ${
                            currentSlide === idx ? "w-6 bg-white" : "w-1.5 bg-neutral-600 hover:bg-neutral-400"
                          }`}
                        />
                      ))}
                    </div>

                    {/* Arrow Buttons */}
                    <div className="flex gap-1.5">
                      <button
                        onClick={() => setCurrentSlide((prev) => (prev === 0 ? featuredCampaigns.length - 1 : prev - 1))}
                        className="w-8 h-8 rounded-full border border-neutral-700 bg-neutral-900/60 backdrop-blur-md flex items-center justify-center hover:bg-neutral-850 hover:border-neutral-500 text-white transition-colors cursor-pointer"
                        title="Previous Slide"
                      >
                        <ChevronLeft className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => setCurrentSlide((prev) => (prev === featuredCampaigns.length - 1 ? 0 : prev + 1))}
                        className="w-8 h-8 rounded-full border border-neutral-700 bg-neutral-900/60 backdrop-blur-md flex items-center justify-center hover:bg-neutral-850 hover:border-neutral-500 text-white transition-colors cursor-pointer"
                        title="Next Slide"
                      >
                        <ChevronRight className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>

                {/* Bottom gradient fade to blend with page background */}
                <div className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-neutral-950 via-neutral-950/40 to-transparent pointer-events-none z-[5]" />
              </div>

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
                      { 
                        name: "TikTok", 
                        val: "tiktok", 
                        icon: <TikTokIcon className="w-3.5 h-3.5" />,
                        activeClass: "bg-white text-black border-white",
                        inactiveClass: "bg-neutral-900 text-neutral-400 border-neutral-850 hover:text-white hover:bg-neutral-800 hover:border-neutral-700"
                      },
                      { 
                        name: "Instagram", 
                        val: "instagram", 
                        icon: <InstagramIcon className="w-3.5 h-3.5" />,
                        activeClass: "bg-white text-black border-white",
                        inactiveClass: "bg-neutral-900 text-neutral-400 border-neutral-850 hover:text-white hover:bg-neutral-800 hover:border-neutral-700"
                      }
                    ].map((platform) => (
                      <button
                        key={platform.name}
                        onClick={() => setSelectedPlatform(selectedPlatform === platform.val ? null : platform.val)}
                        className={`w-9 h-9 rounded-full flex items-center justify-center text-sm font-semibold transition-all border cursor-pointer ${
                          selectedPlatform === platform.val
                            ? platform.activeClass
                            : platform.inactiveClass
                        }`}
                        title={platform.name}
                      >
                        {platform.icon}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Right Filter Buttons */}
                <div className="flex flex-wrap items-center gap-3">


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
                      className="appearance-none bg-neutral-900 border border-neutral-850 hover:border-neutral-750 text-neutral-200 py-2 pl-4 pr-9 rounded-full text-xs font-semibold focus:outline-none focus:ring-1 focus:ring-neutral-700 cursor-pointer transition-colors shadow-sm"
                    >
                      <option value="all">Category</option>
                      <option value="ugc">UGC</option>
                      <option value="clipping">Clipping</option>
                    </select>
                    <ChevronDown className="w-3.5 h-3.5 text-neutral-400 absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  </div>
                </div>
              </div>

              {/* Grid Header */}
              <div className="flex items-center justify-between pt-4">
                <h2 className="text-xl font-bold tracking-tight">Most Paid Out</h2>
              </div>

              {/* Campaigns Grid (matching 2nd photo style) */}
              <div className="grid sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                {filteredCampaigns.map((c) => {
                  const progressPercentage = Math.round((c.budgetCurrent / c.budgetLimit) * 100)
                  return (
                    <div
                      key={c.id}
                      onClick={() => {
                        setSelectedCampaign(c)
                        setSubmitUrl("")
                      }}
                      className="bg-neutral-900 border border-neutral-800 rounded-2xl overflow-hidden hover:border-neutral-700 hover:scale-[1.03] hover:shadow-[0_20px_35px_rgba(0,0,0,0.65)] hover:z-10 transition-all duration-300 ease-out cursor-pointer group flex flex-col justify-between h-[360px]"
                    >
                      {/* Image / Header aspect */}
                      <div className="h-44 bg-neutral-950 relative overflow-hidden shrink-0">
                        {/* Cover Image */}
                        <img
                          src={c.coverUrl}
                          alt={c.title}
                          className="w-full h-full object-cover opacity-80 group-hover:opacity-100 transition-all duration-300"
                        />
                        {/* Shadow Gradient inside */}
                        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-black/35" />

                        {/* Top corner brand label */}
                        <div className="absolute top-3 left-3 bg-black/60 backdrop-blur-md px-2.5 py-0.5 rounded-full text-[9px] font-bold uppercase tracking-wider text-neutral-350 border border-neutral-800/60">
                          {c.category}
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

                          {/* Join Campaign Button on Hover */}
                          <div className="h-0 opacity-0 overflow-hidden group-hover:h-9 group-hover:opacity-100 group-hover:mb-3.5 transition-all duration-300 ease-out">
                            <span className="w-full flex items-center justify-center bg-white text-black font-bold text-xs py-2.5 rounded-full hover:bg-neutral-200 transition-colors shadow-md">
                              Join Campaign
                            </span>
                          </div>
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

              {filteredCampaigns.length === 0 && (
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
                  <p className="text-2xl font-bold">$1,500.00</p>
                  <p className="text-[11px] text-neutral-500">За последние 30 дней</p>
                </div>

                <div className="bg-neutral-900 border border-neutral-800 p-5 rounded-2xl space-y-2">
                  <div className="flex items-center justify-between text-neutral-400">
                    <span className="text-xs font-semibold">В обработке</span>
                    <Play className="w-4 h-4 text-blue-500" />
                  </div>
                  <p className="text-2xl font-bold">$2,450.00</p>
                  <p className="text-[11px] text-neutral-500">Ожидает проверки брендом</p>
                </div>

                <div className="bg-neutral-900 border border-neutral-800 p-5 rounded-2xl space-y-2">
                  <div className="flex items-center justify-between text-neutral-400">
                    <span className="text-xs font-semibold">Просмотры</span>
                    <Eye className="w-4 h-4 text-purple-500" />
                  </div>
                  <p className="text-2xl font-bold">128.4K</p>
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
                    const campaign = initialCampaigns.find((c) => c.id === sub.campaignId)
                    return (
                      <div key={idx} className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-lg bg-neutral-800 border border-neutral-700 flex items-center justify-center text-xs font-bold text-neutral-300">
                            {campaign?.brand.substring(0, 1)}
                          </div>
                          <div>
                            <p className="text-sm font-semibold">{campaign?.title || "Неизвестное задание"}</p>
                            <a
                              href={sub.url}
                              target="_blank"
                              rel="noreferrer"
                              className="text-xs text-neutral-500 hover:text-white underline truncate block max-w-xs sm:max-w-md"
                            >
                              {sub.url}
                            </a>
                          </div>
                        </div>

                        <div className="flex items-center justify-between sm:justify-end gap-6">
                          <span className="text-xs text-neutral-500">{sub.date}</span>
                          <span
                            className={`px-3 py-1 rounded-full text-xs font-bold ${
                              sub.status === "Одобрено"
                                ? "bg-green-500/10 text-green-500 border border-green-500/20"
                                : "bg-blue-500/10 text-blue-500 border border-blue-500/20"
                            }`}
                          >
                            {sub.status}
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
