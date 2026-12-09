"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { login } from "@/services/auth.service";
import { GoogleButonRegister } from "@/components/GoogleButon";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Eye, EyeOff, Loader2 } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";

const LoginSchema = z.object({
  email: z.email("Email tidak valid"),
  password: z.string().min(1, "Password wajib diisi"),
});

type LoginFormValues = z.infer<typeof LoginSchema>;

interface LoginFormProps {
  onSuccess?: () => void;
  embedded?: boolean;
}

export default function LoginForm({ onSuccess, embedded = false }: LoginFormProps) {
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const router = useRouter();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(LoginSchema),
    mode: "onChange",
  });

  const onSubmit = async (data: LoginFormValues) => {
    if (loading) return;

    setLoading(true);
    setFormError(null);

    try {
      const result = await login({
        email: data.email,
        password: data.password,
      });

      if (result?.token) {
        localStorage.setItem("token", result.token);
      }

      if (onSuccess) {
        onSuccess();
      } else {
        router.push("/");
      }
    } catch (err: any) {
      if (err.message === "invalid credentials") {
        setFormError("Email atau password salah");
      } else {
        setFormError("Terjadi kesalahan saat masuk. Silakan coba lagi.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full">
      <div
        className={
          embedded
            ? "flex w-full flex-col"
            : "flex w-full flex-col rounded-3xl border border-border/80 bg-card p-6 shadow-[0_12px_36px_-16px_rgba(20,33,26,0.12)] sm:p-8"
        }
      >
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
            Masuk ke wari<span className="text-primary">mas</span>
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Lanjutkan belanja kebutuhan dapur harianmu
          </p>
        </div>

        {/* Top-level Error */}
        {formError && (
          <div
            role="alert"
            className="mb-4 rounded-xl border border-brand-coral/30 bg-brand-coral-soft px-3.5 py-2.5 text-sm font-medium text-brand-coral"
          >
            {formError}
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
          {/* Email */}
          <div>
            <label
              htmlFor="login-email"
              className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-muted-foreground"
            >
              Email
            </label>
            <Input
              id="login-email"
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

          {/* Password */}
          <div>
            <label
              htmlFor="login-password"
              className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-muted-foreground"
            >
              Password
            </label>
            <div className="relative">
              <Input
                id="login-password"
                type={showPassword ? "text" : "password"}
                autoComplete="current-password"
                {...register("password")}
                placeholder="Masukkan password"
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

          {/* Submit */}
          <Button
            type="submit"
            disabled={loading}
            className="mt-1 h-11 w-full rounded-xl bg-primary text-sm font-bold text-primary-foreground shadow-xs transition-all hover:bg-primary/90 active:scale-[0.99]"
          >
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                <span>Memproses...</span>
              </>
            ) : (
              "Masuk"
            )}
          </Button>
        </form>

        {/* Divider */}
        <div className="my-5 flex items-center">
          <div className="h-px flex-1 bg-border" />
          <span className="px-3 text-xs font-medium text-muted-foreground">
            atau masuk lebih cepat
          </span>
          <div className="h-px flex-1 bg-border" />
        </div>

        {/* Social Login */}
        <div className="flex justify-center">
          <GoogleButonRegister text="Masuk dengan Google" />
        </div>

        {/* Register link */}
        <div className="mt-6 text-center text-sm text-muted-foreground">
          Belum punya akun?{" "}
          <Link
            href="/register"
            className="font-bold text-primary hover:underline"
          >
            Daftar sekarang
          </Link>
        </div>

        {!embedded && (
          <footer className="mt-8 border-t border-border/70 pt-5 text-center">
            <p className="text-[11px] leading-relaxed text-muted-foreground">
              Dengan memakai layanan kami, kamu menyetujui Kebijakan Privasi dan
              Syarat & Ketentuan Warimas.
            </p>
          </footer>
        )}
      </div>
    </div>
  );
}
