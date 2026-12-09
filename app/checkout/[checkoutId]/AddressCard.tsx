"use client";

import { createAddress } from "@/services/address.service";
import { updateAddressCheckoutSessionData } from "@/services/order.service";
import { AddressType, CreateAddressPayload } from "@/types";
import {
  CheckCircle2,
  ChevronLeft,
  Loader2,
  MapPin,
  Plus,
  X,
} from "lucide-react";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { toast } from "sonner";

export default function AddressCard({
  selectedAddress,
  addressList,
  status,
}: {
  status: string;
  selectedAddress?: AddressType;
  totalAddress: number;
  addressList: AddressType[];
}) {
  const [open, setOpen] = useState(false);
  const router = useRouter();
  const params = useParams<{ checkoutId: string }>();
  if (!params?.checkoutId) return null;

  const handleSelect = async (address: AddressType) => {
    try {
      await updateAddressCheckoutSessionData({
        addressId: address.id,
        externalId: params.checkoutId,
      });

      setOpen(false);
      toast.success("Alamat pengiriman diperbarui");
      router.refresh();
    } catch (err) {
      console.error(err);
      toast.error("Gagal mengubah alamat. Silakan coba lagi.");
    }
  };

  const handleSuccessAdd = () => {
    toast.success("Alamat baru berhasil ditambahkan");
    router.refresh();
  };

  return (
    <section className="rounded-3xl border border-border/80 bg-card p-6 shadow-[0_1px_3px_rgba(20,33,26,0.04)]">
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-start gap-4">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-accent text-primary">
            <MapPin size={20} aria-hidden="true" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold uppercase tracking-wider text-primary">
                Alamat Pengiriman
              </span>
              {selectedAddress && (
                <CheckCircle2
                  size={14}
                  className="text-primary"
                  aria-hidden="true"
                />
              )}
            </div>

            {!selectedAddress ? (
              <p className="mt-1.5 text-sm text-muted-foreground">
                Belum ada alamat dipilih. Pilih atau tambahkan alamat
                pengiriman.
              </p>
            ) : (
              <div className="mt-1.5 space-y-0.5">
                <p className="text-base font-bold text-foreground">
                  {selectedAddress.name}
                  {selectedAddress.receiverName
                    ? ` • ${selectedAddress.receiverName}`
                    : ""}
                </p>
                <p className="font-mono text-xs text-muted-foreground">
                  {selectedAddress.phone}
                </p>
                <p className="pt-1 text-sm leading-relaxed text-muted-foreground">
                  {selectedAddress.addressLine1}
                </p>
              </div>
            )}
          </div>
        </div>

        <button
          type="button"
          disabled={status !== "PENDING"}
          onClick={() => setOpen(true)}
          className="shrink-0 rounded-xl border border-border bg-surface-subtle px-3.5 py-2 text-xs font-bold text-foreground transition-colors hover:border-primary/40 hover:bg-accent hover:text-accent-foreground disabled:cursor-not-allowed disabled:opacity-45"
        >
          {addressList.length === 0 ? "Tambah" : "Ganti"}
        </button>
      </div>

      {open && (
        <AddressModal
          addressList={addressList}
          selectedId={selectedAddress?.id}
          onClose={() => setOpen(false)}
          onSelect={handleSelect}
          onSuccessAdd={handleSuccessAdd}
        />
      )}
    </section>
  );
}

interface AddressModalProps {
  addressList: AddressType[];
  selectedId?: string | number;
  onClose: () => void;
  onSelect: (address: AddressType) => void;
  onSuccessAdd: () => void;
}

function AddressModal({
  addressList,
  selectedId,
  onClose,
  onSelect,
  onSuccessAdd,
}: AddressModalProps) {
  const [view, setView] = useState<"list" | "add">("list");

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onClose]);

  if (view === "add") {
    return (
      <AddAddressForm
        onCancel={() => setView("list")}
        onSuccess={() => {
          setView("list");
          onSuccessAdd();
        }}
      />
    );
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="select-address-title"
      className="fixed inset-0 z-[60] flex items-center justify-center bg-foreground/45 p-4 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-lg overflow-hidden rounded-3xl border border-border bg-card shadow-2xl"
      >
        <div className="flex items-center justify-between border-b border-border px-6 py-4">
          <h2 id="select-address-title" className="text-base font-bold text-foreground">
            Pilih Alamat Pengiriman
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup modal alamat"
            className="rounded-lg p-1.5 text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="max-h-[60vh] space-y-3 overflow-y-auto p-5">
          {addressList.length === 0 && (
            <div className="py-8 text-center text-sm text-muted-foreground">
              Belum ada alamat tersimpan.
            </div>
          )}

          {addressList.map((addr: AddressType) => {
            const isSelected = selectedId === addr.id;
            return (
              <button
                type="button"
                key={addr.id}
                onClick={() => onSelect(addr)}
                className={`flex w-full items-start justify-between gap-3 rounded-2xl border-2 p-4 text-left transition-all ${
                  isSelected
                    ? "border-primary bg-accent/60"
                    : "border-border/80 bg-card hover:border-primary/40 hover:bg-surface-subtle"
                }`}
              >
                <div>
                  <p className="font-bold text-foreground">{addr.name}</p>
                  <p className="mt-0.5 text-sm text-muted-foreground">
                    {addr.addressLine1}
                  </p>
                </div>
                {isSelected && (
                  <CheckCircle2
                    size={18}
                    className="mt-0.5 shrink-0 text-primary"
                    aria-hidden="true"
                  />
                )}
              </button>
            );
          })}

          <button
            type="button"
            onClick={() => setView("add")}
            className="flex w-full items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-primary/35 bg-accent/40 p-4 text-sm font-bold text-primary transition-colors hover:border-primary hover:bg-accent"
          >
            <Plus size={18} aria-hidden="true" />
            <span>Tambah Alamat Baru</span>
          </button>
        </div>
      </div>
    </div>
  );
}

function AddAddressForm({
  onCancel,
  onSuccess,
}: {
  onCancel: () => void;
  onSuccess: () => void;
}) {
  const [isLoading, setIsLoading] = useState(false);
  const [formData, setFormData] = useState<CreateAddressPayload>({
    name: "",
    receiverName: "",
    phone: "",
    addressLine1: "",
    addressLine2: "",
    city: "",
    province: "",
    postalCode: "",
    country: "",
    setAsDefault: false,
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isLoading) return;

    setIsLoading(true);
    try {
      await createAddress({
        input: {
          address: {
            name: formData.name,
            receiverName: formData.receiverName,
            addressLine1: formData.addressLine1,
            addressLine2: formData.addressLine2,
            city: formData.city,
            country: formData.country,
            phone: formData.phone,
            postalCode: formData.postalCode,
            province: formData.province,
          },
          setAsDefault: formData.setAsDefault,
        },
      });
      onSuccess();
    } catch (error) {
      console.error("Failed to create address:", error);
      toast.error("Gagal menambahkan alamat. Silakan coba lagi.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="add-address-title"
      className="fixed inset-0 z-[60] flex items-center justify-center bg-foreground/45 p-4 backdrop-blur-xs"
      onClick={(e) => e.stopPropagation()}
    >
      <div className="w-full max-w-lg overflow-hidden rounded-3xl border border-border bg-card shadow-2xl">
        <div className="flex items-center gap-3 border-b border-border px-6 py-4">
          <button
            type="button"
            onClick={onCancel}
            aria-label="Kembali ke daftar alamat"
            className="rounded-xl p-1.5 text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
          >
            <ChevronLeft size={20} />
          </button>
          <h2 id="add-address-title" className="text-base font-bold text-foreground">
            Tambah Alamat Baru
          </h2>
        </div>

        <form
          onSubmit={handleSubmit}
          className="max-h-[72vh] overflow-y-auto p-6"
        >
          <div className="space-y-4">
            <div>
              <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-muted-foreground">
                Label Alamat (Contoh: Rumah, Kantor)
              </label>
              <input
                required
                name="name"
                value={formData.name}
                onChange={handleChange}
                className="input"
                placeholder="Rumah"
              />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-muted-foreground">
                  Nama Penerima
                </label>
                <input
                  required
                  name="receiverName"
                  value={formData.receiverName}
                  onChange={handleChange}
                  className="input"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-muted-foreground">
                  No. Telepon
                </label>
                <input
                  required
                  name="phone"
                  value={formData.phone}
                  onChange={handleChange}
                  className="input"
                />
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-muted-foreground">
                Alamat Lengkap
              </label>
              <input
                required
                name="addressLine1"
                value={formData.addressLine1}
                onChange={handleChange}
                className="input"
                placeholder="Nama Jalan, No. Rumah, RT/RW"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-muted-foreground">
                Detail Lainnya (Opsional)
              </label>
              <input
                name="addressLine2"
                value={formData.addressLine2}
                onChange={handleChange}
                className="input"
                placeholder="Patokan, Gedung, dll"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-muted-foreground">
                  Kota
                </label>
                <input
                  required
                  name="city"
                  value={formData.city}
                  onChange={handleChange}
                  className="input"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-muted-foreground">
                  Provinsi
                </label>
                <input
                  required
                  name="province"
                  value={formData.province}
                  onChange={handleChange}
                  className="input"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-muted-foreground">
                  Kode Pos
                </label>
                <input
                  required
                  name="postalCode"
                  value={formData.postalCode}
                  onChange={handleChange}
                  className="input"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-muted-foreground">
                  Negara
                </label>
                <input
                  required
                  name="country"
                  value={formData.country}
                  onChange={handleChange}
                  className="input"
                />
              </div>
            </div>

            <div className="flex items-center gap-2.5 pt-1">
              <input
                type="checkbox"
                id="setAsDefault"
                name="setAsDefault"
                checked={formData.setAsDefault}
                onChange={handleChange}
                className="h-4 w-4 rounded border-input accent-primary"
              />
              <label
                htmlFor="setAsDefault"
                className="text-sm font-medium text-foreground"
              >
                Jadikan alamat utama
              </label>
            </div>
          </div>

          <div className="mt-7 flex gap-3">
            <button
              type="button"
              onClick={onCancel}
              className="flex-1 rounded-xl border border-border bg-card py-3 text-sm font-semibold text-foreground transition-colors hover:bg-secondary"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={isLoading}
              className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-primary py-3 text-sm font-bold text-primary-foreground shadow-sm transition-colors hover:bg-primary/90 disabled:opacity-60"
            >
              {isLoading && <Loader2 size={16} className="animate-spin" />}
              <span>Simpan Alamat</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
