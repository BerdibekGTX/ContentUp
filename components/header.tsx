"use client"

import Link from "next/link"
import { useState, useEffect } from "react"
import { Menu, X } from "lucide-react"

export function Header() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [isScrolled, setIsScrolled] = useState(false)

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20)
    }
    window.addEventListener("scroll", handleScroll)
    // Run once initially
    handleScroll()
    return () => window.removeEventListener("scroll", handleScroll)
  }, [])

  return (
    <header
      className={`sticky z-50 left-0 right-0 mx-auto transition-all duration-300 ease-in-out ${
        isScrolled
          ? "top-4 w-[95%] max-w-[1216px] bg-card/90 backdrop-blur-md border border-border shadow-lg " +
            (mobileMenuOpen ? "rounded-2xl" : "rounded-2xl md:rounded-full")
          : "top-0 w-full bg-card/80 backdrop-blur-md border-b border-border"
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <Link href="/" className="text-xl font-bold tracking-tight text-foreground">
            ContentUp
          </Link>
          
          <nav className="hidden md:flex items-center gap-6">
            <Link href="#" className="text-sm font-semibold text-muted-foreground hover:text-foreground transition-colors">
              Брендам
            </Link>
            <Link href="#" className="text-sm font-semibold text-muted-foreground hover:text-foreground transition-colors">
              Креаторы
            </Link>
            <Link href="#" className="text-sm font-semibold text-muted-foreground hover:text-foreground transition-colors">
              Сообщество
            </Link>
            <Link href="/contacts" className="text-sm font-semibold text-muted-foreground hover:text-foreground transition-colors">
              Контакты
            </Link>
          </nav>

          <div className="hidden md:block">
            <Link
              href="/auth"
              className="bg-foreground text-background px-4 py-2 rounded-full font-semibold text-sm hover:opacity-90 transition-opacity"
            >
              Стать креатором
            </Link>
          </div>

          <div className="md:hidden">
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="text-muted-foreground hover:text-foreground p-2"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-border bg-card px-4 pt-2 pb-4 space-y-1">
          <Link
            href="#"
            className="block px-3 py-2 rounded-md text-base font-semibold text-muted-foreground hover:text-foreground hover:bg-muted"
            onClick={() => setMobileMenuOpen(false)}
          >
            Брендам
          </Link>
          <Link
            href="#"
            className="block px-3 py-2 rounded-md text-base font-semibold text-muted-foreground hover:text-foreground hover:bg-muted"
            onClick={() => setMobileMenuOpen(false)}
          >
            Креаторы
          </Link>
          <Link
            href="#"
            className="block px-3 py-2 rounded-md text-base font-semibold text-muted-foreground hover:text-foreground hover:bg-muted"
            onClick={() => setMobileMenuOpen(false)}
          >
            Сообщество
          </Link>
          <Link
            href="/contacts"
            className="block px-3 py-2 rounded-md text-base font-semibold text-muted-foreground hover:text-foreground hover:bg-muted"
            onClick={() => setMobileMenuOpen(false)}
          >
            Контакты
          </Link>
          <div className="pt-4 px-3">
            <Link
              href="/auth"
              className="block text-center bg-foreground text-background px-4 py-2 rounded-full font-semibold text-sm hover:opacity-90 transition-opacity"
              onClick={() => setMobileMenuOpen(false)}
            >
              Стать креатором
            </Link>
          </div>
        </div>
      )}
    </header>
  )
}
