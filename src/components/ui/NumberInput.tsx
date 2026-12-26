"use client";

import { forwardRef } from "react";
import { Input, type InputProps } from "./Input";

type NumberInputProps = Omit<InputProps, "type" | "inputMode" | "onChange" | "value"> & {
    value: string;
    onChange: (value: string) => void;
};

/**
 * Decimal entry for measurements and prices. Uses a text field with a decimal
 * keyboard so both "2,5" and "2.5" are accepted; parsing lives in
 * parseLocaleNumber, never in the UI.
 */
export const NumberInput = forwardRef<HTMLInputElement, NumberInputProps>(function NumberInput(
    { value, onChange, ...props },
    ref
) {
    return (
        <Input
            ref={ref}
            type="text"
            inputMode="decimal"
            autoComplete="off"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            {...props}
        />
    );
});
