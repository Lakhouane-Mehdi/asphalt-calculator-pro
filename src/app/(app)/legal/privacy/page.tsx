import { PageContainer } from "@/components/layout/PageHeader";

export default function PrivacyPolicy() {
    return (
        <PageContainer>
            <article className="mx-auto max-w-2xl">
                <h1 className="text-2xl font-semibold tracking-tight">Datenschutzerklärung</h1>

                <div className="mt-8 space-y-8 text-sm leading-relaxed text-muted-foreground">
                    <section className="space-y-2">
                        <h2 className="text-base font-semibold text-foreground">1. Datenschutz auf einen Blick</h2>
                        <h3 className="font-medium text-foreground">Allgemeine Hinweise</h3>
                        <p>Die folgenden Hinweise geben einen einfachen Überblick darüber, was mit Ihren personenbezogenen Daten passiert, wenn Sie diese Website besuchen.</p>
                        <p>Projektdaten, Firmendaten und gespeicherte Projekte werden ausschließlich lokal auf Ihrem Gerät gespeichert und nicht an uns übertragen.</p>
                    </section>

                    <section className="space-y-2">
                        <h2 className="text-base font-semibold text-foreground">2. Datenerfassung auf dieser Website</h2>
                        <h3 className="font-medium text-foreground">Wer ist verantwortlich für die Datenerfassung auf dieser Website?</h3>
                        <p>Die Datenverarbeitung auf dieser Website erfolgt durch den Websitebetreiber. Dessen Kontaktdaten können Sie dem Impressum dieser Website entnehmen.</p>

                        <h3 className="pt-2 font-medium text-foreground">Wie erfassen wir Ihre Daten?</h3>
                        <p>Ihre Daten werden zum einen dadurch erhoben, dass Sie uns diese mitteilen. Hierbei kann es sich z. B. um Daten handeln, die Sie in ein Kontaktformular eingeben.</p>
                        <p>Andere Daten werden automatisch oder nach Ihrer Einwilligung beim Besuch der Website durch unsere IT-Systeme erfasst. Das sind vor allem technische Daten (z. B. Internetbrowser, Betriebssystem oder Uhrzeit des Seitenaufrufs).</p>
                    </section>

                    <section className="space-y-2">
                        <h2 className="text-base font-semibold text-foreground">3. Analyse-Tools und Tools von Drittanbietern</h2>
                        <p>Beim Besuch dieser Website kann Ihr Surf-Verhalten statistisch ausgewertet werden. Dies geschieht vor allem mit sogenannten Analyseprogrammen.</p>
                        <p><strong className="text-foreground">Wir nutzen Vercel Analytics:</strong> Zur Verbesserung unserer Dienste erfassen wir anonymisierte Standortdaten (Land). Diese Daten werden erst nach Ihrer ausdrücklichen Einwilligung im Cookie-Banner gespeichert.</p>
                    </section>

                    <section className="space-y-2">
                        <h2 className="text-base font-semibold text-foreground">4. Hosting</h2>
                        <p>Wir hosten unsere Website bei Vercel. Anbieter ist die Vercel Inc., 440 N Barranca Ave #4133 Covina, CA 91723, USA. Vercel ist ein Cloud-Plattform-Anbieter. Die Nutzung von Vercel erfolgt auf Grundlage von Art. 6 Abs. 1 lit. f DSGVO.</p>
                    </section>
                </div>
            </article>
        </PageContainer>
    );
}
