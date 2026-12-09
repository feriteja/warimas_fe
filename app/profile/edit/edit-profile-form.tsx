"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { updateProfile } from "@/services/user.service";
import { User } from "@/types";
import { Loader2, User as UserIcon } from "lucide-react";
import { z } from "zod";
import { uploadAvatarImage } from "@/lib/uploadImage";
import { toast } from "sonner";

const profileSchema = z.object({
  fullName: z.string().min(1, "Nama Lengkap wajib diisi").optional(),
  bio: z.string().optional(),
  avatarUrl: z.url("URL Avatar tidak valid").optional().or(z.literal("")),
  phone: z
    .string()
    .min(10, "Nomor telepon minimal 10 digit")
    .regex(/^\d+$/, "Nomor telepon hanya boleh berisi angka")
    .optional(),
  dateOfBirth: z.string().optional(),
});

export default function EditProfileForm({ user }: { user: User }) {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [generalError, setGeneralError] = useState("");
  const [preview, setPreview] = useState<string | null>(
    (user as any).avatarUrl || null,
  );

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsLoading(true);
    setErrors({});
    setGeneralError("");

    const formData = new FormData(event.currentTarget);
    let avatarUrl = (user as any).avatarUrl || "";

    const avatarFile = formData.get("avatar") as File;
    if (avatarFile && avatarFile.size > 0) {
      try {
        avatarUrl = await uploadAvatarImage(avatarFile);
      } catch {
        setGeneralError("Gagal mengupload gambar. Pastikan ukuran < 5MB.");
        setIsLoading(false);
        return;
      }
    }

    const data = {
      fullName: formData.get("fullName") as string,
      bio: formData.get("bio") as string,
      avatarUrl: avatarUrl,
      phone: formData.get("phone") as string,
      dateOfBirth: formData.get("dateOfBirth") as string,
    };

    const result = profileSchema.safeParse(data);

    if (!result.success) {
      const fieldErrors: Record<string, string> = {};
      result.error.issues.forEach((issue) => {
        if (issue.path[0]) {
          fieldErrors[issue.path[0] as string] = issue.message;
        }
      });
      setErrors(fieldErrors);
      setIsLoading(false);
      return;
    }

    try {
      await updateProfile(result.data);
      toast.success("Profil berhasil diperbarui");
      router.refresh();
      router.back();
    } catch {
      setGeneralError("Gagal memperbarui profil. Silakan coba lagi.");
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div className="p-6 sm:p-8">
      <div className="mb-6 border-b border-border/70 pb-4">
        <h2 className="text-xl font-extrabold tracking-tight text-foreground">
          Ubah Profil
        </h2>
        <p className="mt-0.5 text-sm text-muted-foreground">
          Perbarui informasi pribadi Anda di sini.
        </p>
      </div>

      <form onSubmit={onSubmit} className="space-y-4">
        <div className="space-y-1.5">
          <label
            htmlFor="fullName"
            className="text-xs font-bold uppercase tracking-wider text-muted-foreground"
          >
            Nama Lengkap
          </label>
          <input
            id="fullName"
            name="fullName"
            defaultValue={user.fullName}
            className={`input ${errors.fullName ? "border-brand-coral" : ""}`}
          />
          {errors.fullName && (
            <p className="text-xs font-medium text-brand-coral">
              {errors.fullName}
            </p>
          )}
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="bio"
            className="text-xs font-bold uppercase tracking-wider text-muted-foreground"
          >
            Bio
          </label>
          <textarea
            id="bio"
            name="bio"
            rows={3}
            defaultValue={(user as any).bio || ""}
            className={`input resize-none ${errors.bio ? "border-brand-coral" : ""}`}
          />
          {errors.bio && (
            <p className="text-xs font-medium text-brand-coral">{errors.bio}</p>
          )}
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="avatar"
            className="text-xs font-bold uppercase tracking-wider text-muted-foreground"
          >
            Foto Profil
          </label>
          <div className="flex items-center gap-4">
            <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-full border border-border bg-accent">
              {preview ? (
                <img
                  src={preview}
                  alt="Preview avatar"
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center text-primary">
                  <UserIcon size={24} />
                </div>
              )}
            </div>
            <input
              id="avatar"
              type="file"
              name="avatar"
              accept="image/*"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) {
                  setPreview(URL.createObjectURL(file));
                }
              }}
              className="text-xs text-muted-foreground file:mr-3 file:cursor-pointer file:rounded-full file:border-0 file:bg-accent file:px-4 file:py-2 file:text-xs file:font-bold file:text-accent-foreground hover:file:bg-primary hover:file:text-primary-foreground"
            />
          </div>
          {errors.avatarUrl && (
            <p className="text-xs font-medium text-brand-coral">
              {errors.avatarUrl}
            </p>
          )}
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <label
              htmlFor="phone"
              className="text-xs font-bold uppercase tracking-wider text-muted-foreground"
            >
              Nomor Telepon
            </label>
            <input
              id="phone"
              name="phone"
              type="tel"
              defaultValue={user.phone || ""}
              className={`input ${errors.phone ? "border-brand-coral" : ""}`}
            />
            {errors.phone && (
              <p className="text-xs font-medium text-brand-coral">
                {errors.phone}
              </p>
            )}
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="dateOfBirth"
              className="text-xs font-bold uppercase tracking-wider text-muted-foreground"
            >
              Tanggal Lahir
            </label>
            <input
              id="dateOfBirth"
              name="dateOfBirth"
              type="date"
              defaultValue={(user as any).dateOfBirth || ""}
              className={`input ${errors.dateOfBirth ? "border-brand-coral" : ""}`}
            />
            {errors.dateOfBirth && (
              <p className="text-xs font-medium text-brand-coral">
                {errors.dateOfBirth}
              </p>
            )}
          </div>
        </div>

        {generalError && (
          <p
            role="alert"
            className="rounded-xl bg-brand-coral-soft p-3 text-xs font-semibold text-brand-coral"
          >
            {generalError}
          </p>
        )}

        <div className="mt-6 flex justify-end gap-2.5 pt-2">
          <button
            type="button"
            onClick={() => router.back()}
            className="rounded-xl border border-border bg-card px-4 py-2.5 text-sm font-semibold text-foreground transition-colors hover:bg-secondary"
            disabled={isLoading}
          >
            Batal
          </button>
          <button
            type="submit"
            disabled={isLoading}
            className="inline-flex items-center gap-2 rounded-xl bg-primary px-6 py-2.5 text-sm font-bold text-primary-foreground shadow-xs transition-all hover:bg-primary/90 active:scale-95 disabled:opacity-60"
          >
            {isLoading && <Loader2 size={15} className="animate-spin" />}
            <span>Simpan Perubahan</span>
          </button>
        </div>
      </form>
    </div>
  );
}
