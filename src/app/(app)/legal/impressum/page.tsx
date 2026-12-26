"use client";

import Link from "next/link";
import { AlertTriangle } from "lucide-react";
import { PageContainer } from "@/components/layout/PageHeader";
import { useStore } from "@/lib/store";

export default function Impressum() {
    const { company } = useStore();
    const configured = Boolean(company.name && company.address && company.contact);

    return (
        <PageContainer>
            <article className="mx-auto max-w-2xl">
                <h1 className="text-2xl font-semibold tracking-tight">Impressum</h1>

                {!configured && (
                    <div role="alert" className="mt-6 flex gap-3 rounded-lg border border-warning/40 bg-warning/5 p-4 text-sm">
                        <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-warning" aria-hidden />
                        <div>
                            <p className="font-medium">Anbieterangaben fehlen</p>
                            <p className="mt-1 text-muted-foreground">
                                Firmennamen, vollständige Anschrift und Kontakt in den{' '}
                                <Link href="/settings#company" className="font-medium text-primary underline underline-offset-4">Einstellungen</Link>{' '}
                                ergänzen, bevor die App veröffentlicht wird.
                            </p>
                        </div>
                    </div>
                )}

                <div className="mt-8 space-y-8 text-sm leading-relaxed text-muted-foreground">
                    <section>
                        <h2 className="mb-2 text-base font-semibold text-foreground">Anbieter</h2>
                        <p className="whitespace-pre-line text-foreground">{company.name || 'Mehdi Lakhouane'}</p>
                        <p className="whitespace-pre-line">{company.address || 'Anschrift noch nicht konfiguriert'}</p>
                    </section>

                    <section>
                        <h2 className="mb-2 text-base font-semibold text-foreground">Kontakt</h2>
                        <p className="whitespace-pre-line">{company.contact || 'Kontaktdaten noch nicht konfiguriert'}</p>
                        {company.taxId && <p>Steuernr. / USt-IdNr.: {company.taxId}</p>}
                    </section>

                    <section>
                        <h2 className="mb-2 text-base font-semibold text-foreground">Verantwortlich für den Inhalt</h2>
                        <p>{company.name || 'Mehdi Lakhouane'}</p>
                        <p className="whitespace-pre-line">{company.address || 'Anschrift noch nicht konfiguriert'}</p>
                    </section>

                    <section className="border-t border-border pt-8">
                        <h2 className="mb-2 text-base font-semibold text-foreground">Verbraucherstreitbeilegung</h2>
                        <p>Wir sind nicht bereit oder verpflichtet, an Streitbeilegungsverfahren vor einer Verbraucherschlichtungsstelle teilzunehmen.</p>
                    </section>
                </div>
            </article>
        </PageContainer>
    );
}
