"use client";

import { useEffect } from "react";
import { AlertTriangle, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/Button";

export default function Error({
    error,
    reset,
}: {
    error: Error & { digest?: string };
    reset: () => void;
}) {
    useEffect(() => {
        console.error("Application error:", error);
    }, [error]);

    return (
        <main className="flex min-h-screen items-center justify-center p-6">
            <div className="w-full max-w-md space-y-5 rounded-lg border border-border bg-card p-6">
                <div className="flex items-center gap-3">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-destructive/10 text-destructive">
                        <AlertTriangle className="h-4 w-4" />
                    </span>
                    <h1 className="text-base font-semibold">Etwas ist schiefgelaufen</h1>
                </div>
                <p className="text-sm text-muted-foreground">
                    Something went wrong. Your saved projects and settings are safe on this device.
                </p>
                <Button onClick={reset} className="w-full">
                    <RotateCcw className="h-4 w-4" />
                    Erneut versuchen / Try again
                </Button>
                {error.digest && <p className="text-xs text-muted-foreground/70">Ref: {error.digest}</p>}
            </div>
        </main>
    );
}
