"use client";

import { useRef } from "react";
import Link from "next/link";
import { Sun, Moon, Download, Upload, ArrowUpRight } from "lucide-react";
import PageHeader from "@/components/layout/PageHeader";
import { Card, CardHeader, CardContent } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Segmented } from "@/components/ui/Segmented";
import { useToast } from "@/components/ui/Toast";
import { useLanguage } from "@/contexts/LanguageContext";
import { useTheme, type Theme } from "@/contexts/ThemeContext";
import { useSavedJobs } from "@/hooks/useSavedJobs";
import type { Language } from "@/lib/i18n/translations";
import CompanyForm from "./CompanyForm";

const APP_VERSION = "0.1.0";

export default function SettingsView() {
    const { t, language, setLanguage } = useLanguage();
    const { theme, setTheme } = useTheme();
    const { toast } = useToast();
    const { jobs, exportAll, importFromFile } = useSavedJobs();
    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;
        try {
            const result = await importFromFile(file);
            toast(t('jobs.importDone', { n: result.imported }));
        } catch {
            toast(t('jobs.importFailed'), 'error');
        } finally {
            e.target.value = '';
        }
    };

    return (
        <div className="mx-auto max-w-3xl">
            <PageHeader title={t('settings.title')} description={t('settings.description')} />

            <div className="space-y-6">
                <Card>
                    <CardHeader title={t('settings.appearance')} description={t('settings.appearanceHint')} />
                    <CardContent>
                        <Segmented<Theme>
                            className="grid grid-cols-2 sm:max-w-sm"
                            label={t('settings.appearance')}
                            value={theme}
                            onChange={setTheme}
                            options={[
                                { value: 'light', label: <><Sun className="h-4 w-4" aria-hidden />{t('settings.themeLight')}</> },
                                { value: 'dark', label: <><Moon className="h-4 w-4" aria-hidden />{t('settings.themeDark')}</> },
                            ]}
                        />
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader title={t('settings.language')} />
                    <CardContent>
                        <Segmented<Language>
                            label={t('settings.language')}
                            value={language}
                            onChange={setLanguage}
                            className="sm:max-w-xs"
                            options={[
                                { value: 'de', label: t('settings.german') },
                                { value: 'en', label: t('settings.english') },
                            ]}
                        />
                    </CardContent>
                </Card>

                <Card id="company" className="scroll-mt-20">
                    <CardHeader title={t('companyProfile')} description={t('companyHint')} />
                    <CardContent>
                        <CompanyForm />
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader title={t('settings.data')} description={t('settings.dataHint')} />
                    <CardContent className="flex flex-wrap items-center gap-2">
                        <Button variant="outline" size="sm" onClick={exportAll} disabled={jobs.length === 0}>
                            <Download className="h-4 w-4" /> {t('jobs.exportAll')}
                        </Button>
                        <Button variant="outline" size="sm" onClick={() => fileInputRef.current?.click()}>
                            <Upload className="h-4 w-4" /> {t('jobs.importFile')}
                        </Button>
                        <input ref={fileInputRef} type="file" accept="application/json,.json" onChange={handleImport} className="hidden" />
                        <span className="tabular ml-auto text-sm text-muted-foreground">{t('jobs.count', { n: jobs.length })}</span>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader title={t('settings.about')} />
                    <CardContent className="space-y-3 text-sm">
                        <dl className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-1">
                            <dt className="text-muted-foreground">{t('settings.version')}</dt>
                            <dd className="tabular">{APP_VERSION}</dd>
                            <dt className="text-muted-foreground">{t('settings.legal')}</dt>
                            <dd className="flex flex-wrap gap-4">
                                <Link href="/legal/impressum" className="focus-ring inline-flex items-center gap-1 rounded-md hover:underline">
                                    {t('footer.impressum')} <ArrowUpRight className="h-3.5 w-3.5" aria-hidden />
                                </Link>
                                <Link href="/legal/privacy" className="focus-ring inline-flex items-center gap-1 rounded-md hover:underline">
                                    {t('footer.privacy')} <ArrowUpRight className="h-3.5 w-3.5" aria-hidden />
                                </Link>
                            </dd>
                        </dl>
                        <p className="text-xs text-muted-foreground">{t('madeBy')} · {t('footer.localOnly')}</p>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}
