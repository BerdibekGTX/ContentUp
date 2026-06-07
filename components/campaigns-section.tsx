import Link from "next/link"

const campaigns = [
  {
    title: "Игровые трейлеры",
    category: "Нарезки",
    type: "Развлечения",
    brand: "Game Studio",
    budget: "$69,900 / $150,000",
    rate: "$1.50 / 1k просмотров",
    approval: "68%",
    views: "60.5M",
    creators: "6,405",
    platforms: ["tiktok", "instagram", "youtube"],
    timeAgo: "1 неделю назад",
  },
  {
    title: "Умный дом",
    category: "Нарезки",
    type: "Развлечения",
    brand: "Housing Brand",
    budget: "$59,351 / $150,000",
    rate: "$1.50 / 1k просмотров",
    approval: "33%",
    views: "45.3M",
    creators: "2,682",
    platforms: ["youtube", "instagram", "tiktok"],
    timeAgo: "2 недели назад",
  },
  {
    title: "Финансовое приложение",
    category: "Нарезки",
    type: "Личный бренд",
    brand: "FinTech Co",
    budget: "$103,221 / $104,000",
    rate: "$1.00 / 1k просмотров",
    approval: "63%",
    views: "89.8M",
    creators: "2,499",
    platforms: ["instagram", "tiktok", "youtube"],
    timeAgo: "3 месяца назад",
  },
  {
    title: "Модный бренд",
    category: "Нарезки",
    type: "Продукт",
    brand: "Style Co",
    budget: "$33.57 / $30,000",
    rate: "$1.75 / 1k просмотров",
    approval: "21%",
    views: "20.2K",
    creators: "51",
    platforms: ["tiktok", "instagram"],
    timeAgo: "2 дня назад",
  },
  {
    title: "Мобильная игра",
    category: "Нарезки",
    type: "Развлечения",
    brand: "Game Dev",
    budget: "$695.11 / $28,000",
    rate: "$1.75 / 1k просмотров",
    approval: "53%",
    views: "423.7K",
    creators: "1,029",
    platforms: ["tiktok", "youtube", "instagram"],
    timeAgo: "1 неделю назад",
  },
  {
    title: "Обзор техники",
    category: "Нарезки",
    type: "Другое",
    brand: "Tech Brand",
    budget: "$4.91 / $30,100",
    rate: "$1.00 / 1k просмотров",
    approval: "73%",
    views: "47.5K",
    creators: "51",
    platforms: ["instagram", "tiktok"],
    timeAgo: "1 неделю назад",
  },
]

const platformIcons: Record<string, React.ReactNode> = {
  tiktok: (
    <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor">
      <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 0 0 5 20.1a6.34 6.34 0 0 0 10.86-4.43v-7a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1-.1z"/>
    </svg>
  ),
  instagram: (
    <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor">
      <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0 3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"/>
    </svg>
  ),
  youtube: (
    <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor">
      <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"/>
    </svg>
  ),
}

export function CampaignsSection() {
  return (
    <section className="py-16 sm:py-24 bg-muted/30">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center mb-12">
          <span className="inline-block px-4 py-1.5 bg-card rounded-full text-sm font-medium text-muted-foreground border border-border mb-4">
            Популярные задания
          </span>
          <h2 className="text-3xl sm:text-4xl font-bold text-foreground mb-4">
            Выбирай из лучших заданий
          </h2>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            Присоединяйся к кампаниям от проверенных брендов и начинай снимать прямо сейчас.
          </p>
        </div>

        {/* Campaigns Grid */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6 mb-12">
          {campaigns.map((campaign, index) => (
            <div
              key={index}
              className="bg-card rounded-2xl border border-border overflow-hidden hover:shadow-lg transition-shadow"
            >
              {/* Campaign Image */}
              <div className="h-32 bg-gradient-to-br from-muted to-muted-foreground/10 relative">
                <div className="absolute top-3 left-3 flex gap-2">
                  <span className="text-xs bg-card/90 backdrop-blur px-2 py-1 rounded-full">{campaign.category}</span>
                  <span className="text-xs bg-card/90 backdrop-blur px-2 py-1 rounded-full">{campaign.type}</span>
                </div>
                <span className="absolute top-3 right-3 text-xs text-muted-foreground bg-card/90 backdrop-blur px-2 py-1 rounded-full">
                  {campaign.timeAgo}
                </span>
              </div>

              {/* Content */}
              <div className="p-4">
                <h3 className="font-semibold text-foreground mb-1 truncate">{campaign.title}</h3>
                <div className="flex items-center gap-2 mb-3">
                  <span className="text-sm text-muted-foreground">{campaign.brand}</span>
                  <svg className="w-4 h-4 text-blue-500" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M6.267 3.455a3.066 3.066 0 001.745-.723 3.066 3.066 0 013.976 0 3.066 3.066 0 001.745.723 3.066 3.066 0 012.812 2.812c.051.643.304 1.254.723 1.745a3.066 3.066 0 010 3.976 3.066 3.066 0 00-.723 1.745 3.066 3.066 0 01-2.812 2.812 3.066 3.066 0 00-1.745.723 3.066 3.066 0 01-3.976 0 3.066 3.066 0 00-1.745-.723 3.066 3.066 0 01-2.812-2.812 3.066 3.066 0 00-.723-1.745 3.066 3.066 0 010-3.976 3.066 3.066 0 00.723-1.745 3.066 3.066 0 012.812-2.812zm7.44 5.252a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                  </svg>
                  <div className="flex gap-1 ml-auto">
                    {campaign.platforms.map((platform) => (
                      <span key={platform} className="text-muted-foreground">
                        {platformIcons[platform]}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Stats */}
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Бюджет</span>
                    <span className="font-medium text-foreground">{campaign.budget}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Ставка</span>
                    <span className="font-medium text-foreground">{campaign.rate}</span>
                  </div>
                  <div className="h-1.5 bg-muted rounded-full overflow-hidden">
                    <div
                      className="h-full bg-primary rounded-full"
                      style={{ width: campaign.approval }}
                    />
                  </div>
                </div>

                {/* Footer Stats */}
                <div className="flex justify-between mt-4 pt-4 border-t border-border text-xs text-muted-foreground">
                  <div>
                    <span className="block text-foreground font-medium">{campaign.approval}</span>
                    <span>Одобрение</span>
                  </div>
                  <div>
                    <span className="block text-foreground font-medium">{campaign.views}</span>
                    <span>Просмотры</span>
                  </div>
                  <div>
                    <span className="block text-foreground font-medium">{campaign.creators}</span>
                    <span>Креаторы</span>
                  </div>
                </div>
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
            Смотреть все задания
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
