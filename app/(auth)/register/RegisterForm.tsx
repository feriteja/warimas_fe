"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { register as registerService } from "@/services/auth.service";
import { GoogleButonRegister } from "@/components/GoogleButon";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Eye, EyeOff, Loader2 } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { getProfile, updateProfile } from "@/services/user.service";

const RegisterSchema = z.object({
  name: z.string().min(1, "Nama wajib diisi"),
  email: z.email("Email tidak valid"),
  password: z.string().min(8, "Password minimal 8 karakter"),
});

type RegisterFormValues = z.infer<typeof RegisterSchema>;

export default function RegisterForm() {
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const router = useRouter();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<RegisterFormValues>({
    resolver: zodResolver(RegisterSchema),
    mode: "onChange",
  });

  const onSubmit = async (data: RegisterFormValues) => {
    if (loading) return;

    setLoading(true);
    setFormError(null);

    try {
      const result = await registerService({
        email: data.email,
        password: data.password,
      });

      if (result?.token) {
        localStorage.setItem("token", result.token);
      }

      await getProfile();
      await updateProfile({
        fullName: data.name,
      });

      router.push("/");
    } catch (err: any) {
      if (err?.message?.includes("already exists")) {
        setFormError("Email sudah terdaftar");
      } else {
        setFormError("Terjadi kesalahan saat mendaftar. Silakan coba lagi.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full">
      <div className="flex w-full flex-col rounded-3xl border border-border/80 bg-card p-6 shadow-[0_12px_36px_-16px_rgba(20,33,26,0.12)] sm:p-8">
        {/* Brand Header */}
        <div className="mb-6 flex flex-col items-center text-center">
          <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-accent p-2">
            <div className="relative h-8 w-8">
              <Image
                src="/logo/logonobgnoword.png"
                alt="Warimas"
                fill
                sizes="32px"
                className="object-contain"
              />
            </div>
          </div>
          <h1 className="text-2xl font-extrabold tracking-tight text-foreground">
            Daftar akun wari<span className="text-primary">mas</span>
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Belanja bahan segar & sembako jadi lebih praktis
          </p>
        </div>

        {formError && (
          <div
            role="alert"
            className="mb-4 rounded-xl border border-brand-coral/30 bg-brand-coral-soft px-3.5 py-2.5 text-sm font-medium text-brand-coral"
          >
            {formError}
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
          <div>
            <label
              htmlFor="register-name"
              className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-muted-foreground"
            >
              Nama Lengkap
            </label>
            <Input
              id="register-name"
              autoComplete="name"
              {...register("name")}
              placeholder="Nama lengkap Anda"
              className="h-11 rounded-xl border-input bg-surface-subtle text-sm focus-visible:border-primary focus-visible:bg-card focus-visible:ring-primary/20"
            />
            {errors.name && (
              <p className="mt-1 text-xs font-medium text-brand-coral">
                {errors.name.message}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="register-email"
              className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-muted-foreground"
            >
              Email
            </label>
            <Input
              id="register-email"
              type="email"
              autoComplete="email"
              {...register("email")}
              placeholder="nama@email.com"
              className="h-11 rounded-xl border-input bg-surface-subtle text-sm focus-visible:border-primary focus-visible:bg-card focus-visible:ring-primary/20"
            />
            {errors.email && (
              <p className="mt-1 text-xs font-medium text-brand-coral">
                {errors.email.message}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="register-password"
              className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-muted-foreground"
            >
              Password
            </label>
            <div className="relative">
              <Input
                id="register-password"
                type={showPassword ? "text" : "password"}
                autoComplete="new-password"
                {...register("password")}
                placeholder="Minimal 8 karakter"
                className="h-11 rounded-xl border-input bg-surface-subtle pr-11 text-sm focus-visible:border-primary focus-visible:bg-card focus-visible:ring-primary/20"
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                aria-label={showPassword ? "Sembunyikan password" : "Lihat password"}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
              >
                {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
            {errors.password && (
              <p className="mt-1 text-xs font-medium text-brand-coral">
                {errors.password.message}
              </p>
            )}
          </div>

          <Button
            type="submit"
            disabled={loading}
            className="mt-1 h-11 w-full rounded-xl bg-primary text-sm font-bold text-primary-foreground shadow-xs transition-all hover:bg-primary/90 active:scale-[0.99]"
          >
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                <span>Mendaftarkan...</span>
              </>
            ) : (
              "Daftar Sekarang"
            )}
          </Button>
        </form>

        <div className="my-5 flex items-center">
          <div className="h-px flex-1 bg-border" />
          <span className="px-3 text-xs font-medium text-muted-foreground">
            atau daftar lebih cepat
          </span>
          <div className="h-px flex-1 bg-border" />
        </div>

        <div className="flex justify-center">
          <GoogleButonRegister text="Daftar dengan Google" />
        </div>

        <div className="mt-6 text-center text-sm text-muted-foreground">
          Sudah punya akun?{" "}
          <Link
            href="/login"
            className="font-bold text-primary hover:underline"
          >
            Masuk di sini
          </Link>
        </div>

        <footer className="mt-8 border-t border-border/70 pt-5 text-center">
          <p className="text-[11px] leading-relaxed text-muted-foreground">
            Dengan mendaftar, kamu menyetujui Kebijakan Privasi dan Syarat &
            Ketentuan Warimas.
          </p>
        </footer>
      </div>
    </div>
  );
}
