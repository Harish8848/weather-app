"use client"

import { useRouter, usePathname } from "next/navigation"
import { Toggle } from "@/components/ui/toggle"

export function LanguageToggle() {
  const router = useRouter()
  const pathname = usePathname()

  const toggleLanguage = () => {
    const currentLocale = pathname.startsWith('/ne') ? 'ne' : 'en'
    const newLocale = currentLocale === 'en' ? 'ne' : 'en'
    const newPath = pathname.replace(/^\/(en|ne)/, `/${newLocale}`)
    window.location.href = newPath
  }

  const currentLocale = pathname.startsWith('/ne') ? 'ne' : 'en'
  const displayText = currentLocale === 'en' ? 'ने' : 'EN'

  return (
    <Toggle
      onPressedChange={toggleLanguage}
      variant="outline"
      size="sm"
      className="font-semibold"
    >
      {displayText}
    </Toggle>
  )
}
