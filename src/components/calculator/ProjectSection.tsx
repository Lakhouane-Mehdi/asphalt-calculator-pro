"use client";

import { useState } from "react";
import { Save, FolderOpen, ChevronDown, Check } from "lucide-react";
import { Section } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { Dropdown, type DropdownItem } from "@/components/ui/Dropdown";
import { useToast } from "@/components/ui/Toast";
import { useLanguage } from "@/contexts/LanguageContext";
import { useStore } from "@/lib/store";
import { useSavedJobs } from "@/hooks/useSavedJobs";
import { formatNumber, localeOf } from "@/lib/format";

const RECENT_LIMIT = 6;

export default function ProjectSection({ onProjectOpened }: { onProjectOpened?: () => void }) {
    const { t, language } = useLanguage();
    const { toast } = useToast();
    const { projectName, setProjectName, clientName, setClientName, siteName, setSiteName, isDirty } = useStore();
    const { jobs, currentJobId, saveCurrent, open } = useSavedJobs();
    const [saveAttempted, setSaveAttempted] = useState(false);
    const [saving, setSaving] = useState(false);

    const handleSave = async () => {
        if (saving) return;
        setSaving(true);
        setSaveAttempted(true);
        try {
        const result = await saveCurrent();
        if (result.ok) {
            setSaveAttempted(false);
            toast(t('jobs.saved'));
        }
        else toast(t('jobs.nameRequired'), 'error');
        } catch {
            toast(language === 'de' ? 'Speichern fehlgeschlagen. Bitte Gerätespeicher prüfen und erneut versuchen.' : 'Save failed. Check device storage and try again.', 'error');
        } finally {
            setSaving(false);
        }
    };

    const formatDate = (ts: number) =>
        new Date(ts).toLocaleDateString(localeOf(language), { day: '2-digit', month: 'short' });

    const recentItems: DropdownItem[] = jobs.slice(0, RECENT_LIMIT).map((job) => ({
        id: String(job.id),
        label: job.projectName || t('jobs.unnamed'),
        description: `${job.clientName || t('jobs.noClient')} · ${formatDate(job.updatedAt)} · ${formatNumber(job.tonnage, language)} ${t('units.tonnage')}`,
        selected: job.id === currentJobId,
        onSelect: () => { open(job); onProjectOpened?.(); toast(t('jobs.opened'), 'info'); },
    }));

    const items: DropdownItem[] = [
        ...recentItems,
        { id: 'all', label: t('jobs.viewAll'), icon: FolderOpen, href: '/projects' },
    ];

    return (
        <Section
            id="project"
            step="01"
            title={t('projectDetails')}
            actions={
                <span className="flex shrink-0 items-center gap-1.5 whitespace-nowrap text-xs text-muted-foreground" aria-live="polite">
                    <span className={`h-2 w-2 rounded-full ${isDirty ? 'bg-warning' : currentJobId ? 'bg-success' : 'bg-muted-foreground/50'}`} aria-hidden />
                    {isDirty ? t('jobs.unsaved') : currentJobId ? t('jobs.savedStatus') : t('jobs.notSaved')}
                </span>
            }
        >
            <div className="grid gap-4 sm:grid-cols-2">
                <Input
                    label={t('projectName')}
                    value={projectName}
                    onChange={(e) => setProjectName(e.target.value)}
                    placeholder={t('placeholders.project')}
                    autoComplete="off"
                    maxLength={100}
                    warning={saveAttempted && !projectName.trim() ? t('jobs.nameRequired') : undefined}
                />
                <Input
                    label={t('clientName')}
                    value={clientName}
                    onChange={(e) => setClientName(e.target.value)}
                    placeholder={t('placeholders.client')}
                    autoComplete="organization"
                    maxLength={100}
                />
                <div className="sm:col-span-2">
                    <Input
                        label={t('siteName')}
                        value={siteName}
                        onChange={(e) => setSiteName(e.target.value)}
                        placeholder={t('placeholders.site')}
                        autoComplete="off"
                        maxLength={100}
                    />
                </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
                <Button variant="secondary" size="sm" onClick={handleSave} disabled={saving} aria-busy={saving}>
                    {currentJobId ? <Check className="h-4 w-4" /> : <Save className="h-4 w-4" />}
                    {currentJobId ? t('jobs.update') : t('jobs.save')}
                </Button>
                <Dropdown
                    heading={t('jobs.recent')}
                    items={items}
                    trigger={(props) => (
                        <Button variant="ghost" size="sm" {...props}>
                            <FolderOpen className="h-4 w-4" />
                            {t('jobs.title')}
                            {jobs.length > 0 && (
                                <span className="tabular rounded-full bg-muted px-1.5 text-xs text-muted-foreground">{jobs.length}</span>
                            )}
                            <ChevronDown className="h-4 w-4" />
                        </Button>
                    )}
                />
            </div>
        </Section>
    );
}
