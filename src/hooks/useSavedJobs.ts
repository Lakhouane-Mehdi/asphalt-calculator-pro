"use client";

import { useCallback, useEffect, useState } from "react";
import { useStore } from "@/lib/store";
import {
    listJobs, saveJob, deleteJob, duplicateJob, exportJobs, importJobs,
    type SavedJob, type ImportResult,
} from "@/lib/db/jobs";

export type SaveResult = { ok: true; id: number } | { ok: false; reason: 'nameRequired' };

/**
 * Everything the UI needs to work with saved jobs. Wraps the IndexedDB layer
 * and the calculator store so components never touch either directly.
 */
export function useSavedJobs() {
    const {
        projectName, clientName, siteName, length, width, layers, pricePerTon,
        wastePercent, currency, calculatorMode, documentType,
        tonnage, netTonnage, area, totalCost, currentJobId, invoiceNumber, invoiceDate, serviceDate,
        loadJob, setCurrentJobId, markProjectSaved,
    } = useStore();

    const [jobs, setJobs] = useState<SavedJob[]>([]);
    const [loaded, setLoaded] = useState(false);
    const [loadError, setLoadError] = useState(false);

    const refresh = useCallback(async () => {
        try {
            setJobs(await listJobs());
            setLoadError(false);
        } catch {
            setJobs([]);
            setLoadError(true);
        } finally {
            setLoaded(true);
        }
    }, []);

    useEffect(() => { refresh(); }, [refresh]);

    const saveCurrent = useCallback(async (): Promise<SaveResult> => {
        if (!projectName.trim()) return { ok: false, reason: 'nameRequired' };
        const id = await saveJob({
            projectName, clientName, siteName, length, width, layers,
            pricePerTon, wastePercent, currency, calculatorMode,
            tonnage, netTonnage, area, totalCost, documentType, invoiceNumber, invoiceDate, serviceDate,
        }, currentJobId ?? undefined);
        setCurrentJobId(id);
        markProjectSaved();
        await refresh();
        return { ok: true, id };
    }, [
        projectName, clientName, siteName, length, width, layers, pricePerTon, wastePercent,
        currency, calculatorMode, tonnage, netTonnage, area, totalCost, documentType,
        currentJobId, invoiceNumber, invoiceDate, serviceDate, setCurrentJobId, markProjectSaved, refresh,
    ]);

    const open = useCallback((job: SavedJob) => {
        loadJob({
            id: job.id,
            projectName: job.projectName,
            clientName: job.clientName,
            siteName: job.siteName,
            length: job.length,
            width: job.width,
            layers: job.layers,
            pricePerTon: job.pricePerTon,
            wastePercent: job.wastePercent,
            currency: job.currency,
            calculatorMode: job.calculatorMode,
            documentType: job.documentType,
            invoiceNumber: job.invoiceNumber,
            invoiceDate: job.invoiceDate,
            serviceDate: job.serviceDate,
        });
    }, [loadJob]);

    const duplicate = useCallback(async (job: SavedJob, copySuffix: string) => {
        if (job.id == null) return;
        await duplicateJob(job.id, `${job.projectName} ${copySuffix}`);
        await refresh();
    }, [refresh]);

    const remove = useCallback(async (job: SavedJob) => {
        if (job.id == null) return;
        await deleteJob(job.id);
        if (currentJobId === job.id) setCurrentJobId(null);
        await refresh();
    }, [currentJobId, setCurrentJobId, refresh]);

    const exportAll = useCallback(async () => {
        const json = await exportJobs();
        const blob = new Blob([json], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `smart-field-jobs-${new Date().toISOString().slice(0, 10)}.json`;
        a.click();
        URL.revokeObjectURL(url);
    }, []);

    const importFromFile = useCallback(async (file: File): Promise<ImportResult> => {
        const result = await importJobs(await file.text());
        await refresh();
        return result;
    }, [refresh]);

    return { jobs, loaded, loadError, currentJobId, refresh, saveCurrent, open, duplicate, remove, exportAll, importFromFile };
}
