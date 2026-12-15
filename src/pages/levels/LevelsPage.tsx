import { useEffect, useState } from "react"
import { Link } from "react-router-dom"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { GraduationCap } from "lucide-react"
import { supabase } from "@/lib/supabase"
import type { Lang } from "@/lib/i18n"
import { t } from "@/lib/i18n"
import type { Level } from "@/types"

export function LevelsPage({ lang }: { lang: Lang }) {
  const [levels, setLevels] = useState<Level[]>([])
  const [loading, setLoading] = useState(true)
  const label = (key: string) => t(key as any, lang)

  useEffect(() => {
    let mounted = true
    const loadLevels = async () => {
      try {
        const { data, error } = await supabase
          .from("levels")
          .select("*")
          .order("order_index", { ascending: true })
        if (error) throw error
        if (mounted) setLevels(data ?? [])
      } catch {
        if (mounted) setLevels([])
      } finally {
        if (mounted) setLoading(false)
      }
    }
    loadLevels()
    return () => {
      mounted = false
    }
  }, [lang])

  if (loading) {
    return (
      <div className="px-4 sm:px-6 lg:px-8 py-10">
        <div className="max-w-xl mx-auto">
          <h1 className="text-2xl font-bold text-text mb-2">{label("common.loading")}</h1>
          <p className="text-muted">Loading levels, please wait.</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background text-text">
      <div className="px-4 sm:px-6 lg:px-8 py-10">
        <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4 mb-10">
          <div>
            <h1 className="text-2xl font-bold text-text mb-1">{label("levels.title")}</h1>
            <p className="text-muted">{label("levels.subtitle")}</p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {levels.length > 0 ? (
            levels.map((level) => (
              <Card
                key={level.id}
                className="cursor-pointer hover:border-primary transition group"
                onClick={() => {
                  // noop; link handles navigation
                }}
              >
                <CardHeader className="pb-3">
                  <div className="flex items-center gap-2 mb-2">
                    <GraduationCap className="h-5 w-5 text-primary" />
                    <CardTitle className="text-xl">{level.name_en}</CardTitle>
                  </div>
                  <CardDescription className="text-sm">
                    {level.name_ar}
                  </CardDescription>
                </CardHeader>
                <CardContent className="pt-0">
                  <p className="text-muted text-sm">
                    {label("levels.choose_level")}
                  </p>
                </CardContent>
                <CardFooter className="pt-4">
                  <Button asChild className="w-full">
                    <Link to={`/courses/${level.id}`}>{label("courses.choose_course")}</Link>
                  </Button>
                </CardFooter>
              </Card>
            ))
          ) : (
            <div className="col-span-full py-20 text-center text-muted">
              No levels available. Please contact the administrator.
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
