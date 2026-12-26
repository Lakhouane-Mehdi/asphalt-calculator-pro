"use client";

import { useRef } from "react";
import SignatureCanvas from "react-signature-canvas";
import { Section } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { useLanguage } from "@/contexts/LanguageContext";

interface SignaturePadProps {
    onSave: (signatureDataUrl: string | null) => void;
}

export default function SignaturePad({ onSave }: SignaturePadProps) {
    const { t } = useLanguage();
    const sigCanvas = useRef<SignatureCanvas>(null);

    const handleEnd = () => {
        if (sigCanvas.current && !sigCanvas.current.isEmpty()) {
            // Export directly: the library's trim-canvas interop fails in the browser bundle.
            onSave(sigCanvas.current.getCanvas().toDataURL('image/png'));
        } else {
            onSave(null);
        }
    };

    const clearSignature = () => {
        sigCanvas.current?.clear();
        onSave(null);
    };

    return (
        <Section
            title={t('signature')}
            description={t('signatureHint')}
            actions={
                <Button variant="ghost" size="sm" onClick={clearSignature}>
                    {t('clear')}
                </Button>
            }
        >
            {/* CSS softens the pad; exported PNG remains transparent for white PDF pages. */}
            <div className="signature-surface overflow-hidden rounded-lg border border-input">
                <SignatureCanvas
                    ref={sigCanvas}
                    onEnd={handleEnd}
                    penColor="#111827"
                    canvasProps={{
                        className: 'w-full h-32 cursor-crosshair touch-none',
                        'aria-label': t('signature'),
                    }}
                />
            </div>
        </Section>
    );
}
