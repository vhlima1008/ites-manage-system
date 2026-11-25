import * as React from "react"
import {
  defaultProjectTheme,
  parseProjectTheme,
  themeVariables,
  type ProjectTheme,
} from "@/pages/editor/lib/project-theme"

type Theme = "dark" | "light" | "system"
type ResolvedTheme = "dark" | "light"

type ThemeProviderProps = {
  children: React.ReactNode
  defaultTheme?: Theme
  storageKey?: string
  disableTransitionOnChange?: boolean
}

type ThemeProviderState = {
  theme: Theme
  setTheme: (theme: Theme) => void
  platformTheme: ProjectTheme | null
  setPlatformTheme: (theme: ProjectTheme | null) => void
}

const COLOR_SCHEME_QUERY = "(prefers-color-scheme: dark)"
const LEGACY_PLATFORM_THEME_KEY = "builder-platform-theme"
const PLATFORM_THEME_STORAGE_KEY = "ites-platform-theme:v1"
const LEGACY_PLATFORM_THEME_STORAGE_KEY = "ites-platform-theme"
const THEME_VALUES: Theme[] = ["dark", "light", "system"]
const PLATFORM_THEME_PROPERTIES = Object.keys(
  themeVariables(defaultProjectTheme())
).filter((property) => property.startsWith("--"))

const ThemeProviderContext = React.createContext<
  ThemeProviderState | undefined
>(undefined)

function isTheme(value: string | null): value is Theme {
  if (value === null) {
    return false
  }

  return THEME_VALUES.includes(value as Theme)
}

function getSystemTheme(): ResolvedTheme {
  if (window.matchMedia(COLOR_SCHEME_QUERY).matches) {
    return "dark"
  }

  return "light"
}

function readPlatformTheme(): ProjectTheme | null {
  try {
    const storedTheme = localStorage.getItem(PLATFORM_THEME_STORAGE_KEY)
    const legacyTheme = storedTheme
      ? null
      : localStorage.getItem(LEGACY_PLATFORM_THEME_STORAGE_KEY)
    const value = storedTheme ?? legacyTheme
    if (!value) return null

    const parsedTheme = parseProjectTheme(JSON.parse(value)) ?? null
    if (parsedTheme && legacyTheme) {
      localStorage.setItem(PLATFORM_THEME_STORAGE_KEY, JSON.stringify(parsedTheme))
      localStorage.removeItem(LEGACY_PLATFORM_THEME_STORAGE_KEY)
    } else if (!parsedTheme) {
      localStorage.removeItem(storedTheme ? PLATFORM_THEME_STORAGE_KEY : LEGACY_PLATFORM_THEME_STORAGE_KEY)
    }
    return parsedTheme
  } catch {
    return null
  }
}

function applyPlatformTheme(
  platformTheme: ProjectTheme | null,
  mode: ResolvedTheme
) {
  const root = document.documentElement

  if (!platformTheme) {
    for (const property of PLATFORM_THEME_PROPERTIES) {
      root.style.removeProperty(property)
    }
    root.style.removeProperty("color-scheme")
    return
  }

  const variables = themeVariables({ ...platformTheme, mode })
  for (const [property, value] of Object.entries(variables)) {
    if (property === "colorScheme") {
      root.style.colorScheme = String(value)
    } else if (property.startsWith("--")) {
      root.style.setProperty(property, String(value))
    }
  }
}

function disableTransitionsTemporarily() {
  const style = document.createElement("style")
  style.appendChild(
    document.createTextNode(
      "*,*::before,*::after{-webkit-transition:none!important;transition:none!important}"
    )
  )
  document.head.appendChild(style)

  return () => {
    window.getComputedStyle(document.body)
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        style.remove()
      })
    })
  }
}

export function ThemeProvider({
  children,
  defaultTheme = "system",
  storageKey = "theme",
  disableTransitionOnChange = true,
  ...props
}: ThemeProviderProps) {
  const [theme, setThemeState] = React.useState<Theme>(() => {
    const storedTheme = localStorage.getItem(storageKey)
    if (isTheme(storedTheme)) {
      if (storageKey === "theme") {
        localStorage.removeItem(LEGACY_PLATFORM_THEME_KEY)
      }
      return storedTheme
    }

    if (storageKey === "theme") {
      const legacyTheme = localStorage.getItem(LEGACY_PLATFORM_THEME_KEY)
      localStorage.removeItem(LEGACY_PLATFORM_THEME_KEY)
      if (legacyTheme === "dark" || legacyTheme === "light") {
        localStorage.setItem(storageKey, legacyTheme)
        return legacyTheme
      }
    }

    return defaultTheme
  })
  const [platformTheme, setPlatformThemeState] = React.useState<ProjectTheme | null>(
    readPlatformTheme
  )
  const setTheme = React.useCallback(
    (nextTheme: Theme) => {
      localStorage.setItem(storageKey, nextTheme)
      setThemeState(nextTheme)
    },
    [storageKey]
  )
  const setPlatformTheme = React.useCallback((nextTheme: ProjectTheme | null) => {
    const parsedTheme = nextTheme ? parseProjectTheme(nextTheme) ?? null : null
    if (nextTheme && !parsedTheme) return

    try {
      if (parsedTheme) {
        localStorage.setItem(PLATFORM_THEME_STORAGE_KEY, JSON.stringify(parsedTheme))
      } else {
        localStorage.removeItem(PLATFORM_THEME_STORAGE_KEY)
      }
      localStorage.removeItem(LEGACY_PLATFORM_THEME_STORAGE_KEY)
    } catch {
      // A theme remains active for this session if browser storage is unavailable.
    }
    setPlatformThemeState(parsedTheme)
  }, [])
  const applyTheme = React.useCallback(
    (nextTheme: Theme) => {
      const root = document.documentElement
      const resolvedTheme =
        nextTheme === "system" ? getSystemTheme() : nextTheme
      const restoreTransitions = disableTransitionOnChange
        ? disableTransitionsTemporarily()
        : null

      root.classList.remove("light", "dark")
      root.classList.add(resolvedTheme)
      applyPlatformTheme(platformTheme, resolvedTheme)

      if (restoreTransitions) {
        restoreTransitions()
      }
    },
    [disableTransitionOnChange, platformTheme]
  )

  React.useEffect(() => {
    applyTheme(theme)

    if (theme !== "system") {
      return undefined
    }

    const mediaQuery = window.matchMedia(COLOR_SCHEME_QUERY)
    const handleChange = () => {
      applyTheme("system")
    }

    mediaQuery.addEventListener("change", handleChange)

    return () => {
      mediaQuery.removeEventListener("change", handleChange)
    }
  }, [theme, applyTheme])

  React.useEffect(() => () => {
    const root = document.documentElement
    root.classList.remove("light", "dark")
    applyPlatformTheme(null, "light")
  }, [])

  React.useEffect(() => {
    const handleStorageChange = (event: StorageEvent) => {
      try {
        if (event.storageArea !== localStorage) return
      } catch {
        return
      }

      if (event.key === PLATFORM_THEME_STORAGE_KEY) {
        if (!event.newValue) {
          setPlatformThemeState(null)
          return
        }
        try {
          setPlatformThemeState(parseProjectTheme(JSON.parse(event.newValue)) ?? null)
        } catch {
          setPlatformThemeState(null)
        }
        return
      }

      if (event.key !== storageKey) return

      if (isTheme(event.newValue)) {
        setThemeState(event.newValue)
        return
      }

      setThemeState(defaultTheme)
    }

    window.addEventListener("storage", handleStorageChange)

    return () => {
      window.removeEventListener("storage", handleStorageChange)
    }
  }, [defaultTheme, storageKey])

  const value = React.useMemo(
    () => ({
      theme,
      setTheme,
      platformTheme,
      setPlatformTheme,
    }),
    [theme, setTheme, platformTheme, setPlatformTheme]
  )

  return (
    <ThemeProviderContext.Provider {...props} value={value}>
      {children}
    </ThemeProviderContext.Provider>
  )
}

export const useTheme = () => {
  const context = React.useContext(ThemeProviderContext)

  if (context === undefined) {
    throw new Error("useTheme must be used within a ThemeProvider")
  }

  return context
}
