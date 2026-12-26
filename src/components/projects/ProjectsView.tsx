"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { FolderOpen, Copy, Trash2, Download, Upload, Search, MoreHorizontal } from "lucide-react";
import PageHeader from "@/components/layout/PageHeader";
import { Button } from "@/components/ui/Button";
import { inputClass } from "@/components/ui/Input";
import { EmptyState } from "@/components/ui/EmptyState";
import { Dropdown } from "@/components/ui/Dropdown";
import { ConfirmDialog } from "@/components/ui/Dialog";
import { useToast } from "@/components/ui/Toast";
import { useLanguage } from "@/contexts/LanguageContext";
import { useSavedJobs } from "@/hooks/useSavedJobs";
import { formatMoney, formatNumber, localeOf } from "@/lib/format";
import type { SavedJob } from "@/lib/db/jobs";
import { cn } from "@/lib/utils";

export default function ProjectsView() {
    const { t, language } = useLanguage();
    const { toast } = useToast();
    const router = useRouter();
    const { jobs, loaded, loadError, currentJobId, open, duplicate, remove, exportAll, importFromFile } = useSavedJobs();

    const [query, setQuery] = useState("");
    const [pendingDelete, setPendingDelete] = useState<SavedJob | null>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const formatDate = (ts: number) =>
        new Date(ts).toLocaleDateString(localeOf(language), { day: '2-digit', month: 'short', year: 'numeric' });

    const handleOpen = (job: SavedJob) => {
        open(job);
        toast(t('jobs.opened'), 'info');
        router.push('/');
    };

    const handleDuplicate = async (job: SavedJob) => {
        await duplicate(job, t('jobs.copySuffix'));
        toast(t('jobs.duplicated'));
    };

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

    const needle = query.trim().toLowerCase();
    const visible = needle
        ? jobs.filter((j) => j.projectName.toLowerCase().includes(needle) || j.clientName.toLowerCase().includes(needle))
        : jobs;

    return (
        <>
            <PageHeader
                title={t('nav.projects')}
                description={t('jobs.description')}
                actions={
                    <>
                        <Button variant="outline" size="sm" onClick={exportAll} disabled={jobs.length === 0}>
                            <Download className="h-4 w-4" /> {t('jobs.exportAll')}
                        </Button>
                        <Button variant="outline" size="sm" onClick={() => fileInputRef.current?.click()}>
                            <Upload className="h-4 w-4" /> {t('jobs.importFile')}
                        </Button>
                        <input ref={fileInputRef} type="file" accept="application/json,.json" onChange={handleImport} className="hidden" />
                    </>
                }
            />

            {jobs.length > 0 && (
                <div className="mb-4 flex items-center gap-3">
                    <div className="relative flex-1 sm:max-w-sm">
                        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
                        <input
                            type="search"
                            value={query}
                            onChange={(e) => setQuery(e.target.value)}
                            placeholder={t('jobs.search')}
                            aria-label={t('jobs.search')}
                            className={cn(inputClass, "pl-9")}
                        />
                    </div>
                    <p className="tabular text-sm text-muted-foreground">{t('jobs.count', { n: visible.length })}</p>
                </div>
            )}

            {loaded && loadError ? (
                <EmptyState
                    icon={FolderOpen}
                    title={t('jobs.storageUnavailable')}
                    description={t('jobs.storageUnavailableHint')}
                />
            ) : loaded && visible.length === 0 ? (
                <EmptyState
                    icon={FolderOpen}
                    title={t('jobs.empty')}
                    description={t('jobs.emptyHint')}
                />
            ) : (
                <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
                    {visible.map((job) => {
                        const isCurrent = job.id === currentJobId;
                        return (
                            <li
                                key={job.id}
                                className={cn(
                                    "flex flex-col rounded-lg border bg-card p-4 transition-colors duration-150 hover:border-muted-foreground/40",
                                    isCurrent ? "border-primary/60" : "border-border"
                                )}
                            >
                                <div className="flex items-start justify-between gap-2">
                                    <button type="button" onClick={() => handleOpen(job)} className="focus-ring min-w-0 flex-1 rounded-md text-left">
                                        <p className="truncate text-sm font-semibold">{job.projectName || t('jobs.unnamed')}</p>
                                        <p className="truncate text-xs text-muted-foreground">{job.clientName || t('jobs.noClient')}</p>
                                    </button>
                                    <Dropdown
                                        align="end"
                                        items={[
                                            { id: 'open', label: t('jobs.open'), icon: FolderOpen, onSelect: () => handleOpen(job) },
                                            { id: 'dup', label: t('jobs.duplicate'), icon: Copy, onSelect: () => handleDuplicate(job) },
                                            { id: 'del', label: t('jobs.delete'), icon: Trash2, destructive: true, onSelect: () => setPendingDelete(job) },
                                        ]}
                                        trigger={(props) => (
                                            <Button variant="ghost" size="icon" className="-mr-2 -mt-1" aria-label={`${t('jobs.title')}: ${job.projectName}`} {...props}>
                                                <MoreHorizontal className="h-4 w-4" />
                                            </Button>
                                        )}
                                    />
                                </div>

                                <dl className="tabular mt-4 grid grid-cols-2 gap-x-4 gap-y-1 text-sm">
                                    <dt className="text-xs text-muted-foreground">{t('requiredTonnage')}</dt>
                                    <dd className="text-right font-medium">{formatNumber(job.tonnage, language)} {t('units.tonnage')}</dd>
                                    <dt className="text-xs text-muted-foreground">{t('totalEstimate')}</dt>
                                    <dd className="text-right font-medium">{job.totalCost > 0 ? formatMoney(job.totalCost, language, job.currency) : '–'}</dd>
                                </dl>

                                <div className="mt-4 flex items-center justify-between border-t border-border pt-3 text-xs text-muted-foreground">
                                    <span>{t('jobs.updated')} {formatDate(job.updatedAt)}</span>
                                    {isCurrent && <span className="rounded-md bg-primary/10 px-1.5 py-0.5 font-medium text-primary">{t('jobs.currentBadge')}</span>}
                                </div>
                            </li>
                        );
                    })}
                </ul>
            )}

            <ConfirmDialog
                open={pendingDelete !== null}
                onClose={() => setPendingDelete(null)}
                onConfirm={async () => {
                    if (pendingDelete) {
                        await remove(pendingDelete);
                        toast(t('jobs.deleted'));
                    }
                }}
                title={t('jobs.delete')}
                description={t('jobs.deleteConfirm')}
                confirmLabel={t('jobs.delete')}
                cancelLabel={t('cancel')}
                destructive
            />
        </>
    );
}
