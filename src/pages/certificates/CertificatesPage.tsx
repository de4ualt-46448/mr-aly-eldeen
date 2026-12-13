import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import type { Lang } from "@/lib/i18n"
import { t } from "@/lib/i18n"

export function CertificatesPage({ lang }: { lang: Lang }) {
  const label = (key: string) => t(key as any, lang)

  return (
    <div className="px-4 sm:px-6 lg:px-8 py-10">
      <div className="max-w-xl mx-auto">
        <Card className="border border-border rounded-xl p-6">
          <CardHeader>
            <CardTitle>Certificates Not Available</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-muted">
              Certificates are not offered for school courses. Course completion does not count as a certificate in this school setting.
            </p>
          </CardContent>
        </Card>
        <Button asChild className="mt-4">
          <button>{label("common.back")}</button>
        </Button>
      </div>
    </div>
  )
}
