"use client";

import { QRCodeSVG } from "qrcode.react";

export function PaymentQRCode({ value }: { value: string }) {
  if (!value) return null;

  return (
    <div className="inline-block rounded-2xl border border-border bg-white p-4 shadow-sm">
      <QRCodeSVG value={value} size={184} level="H" />
    </div>
  );
}
