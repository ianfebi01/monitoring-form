"use client";

import React, { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { signIn } from "next-auth/react";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { AlertCircle } from "lucide-react";

function LoginErrorAlert() {
  const searchParams = useSearchParams();
  const error = searchParams.get( "error" );

  if ( error === "AccessDenied" ) {
    return (
      <div className="mb-6 p-4 rounded-xl bg-destructive/10 border border-destructive/20 text-destructive text-sm flex items-start gap-3 max-w-md">
        <AlertCircle className="h-5 w-5 shrink-0 mt-0.5" />
        <span>
          Akses ditolak. Email Anda tidak terdaftar dalam daftar administrator
          yang diizinkan.
        </span>
      </div>
    );
  }

  return null;
}

export default function LoginPage() {
  return (
    <div className="h-screen w-full flex bg-[#F2F3F5] font-primary">
      {/* Left Panel */}
      <div className="hidden lg:flex flex-col justify-between w-5/12 bg-navy text-white p-16 relative overflow-hidden">
        {/* Abstract Background Effect */}
        <div className="absolute top-full left-0 right-0 h-1/2 w-full bg-linear-to-tr from-blue/80 to-transparent blur-[100px] rounded-full -translate-x-1/2 -translate-y-1/2 pointer-events-none" />

        <div className="relative z-10">
          <div className="flex items-center gap-4 text-[10px] font-bold tracking-[0.2em] text-white/50 mb-12 uppercase">
            <span className="w-8 h-[1px] bg-white/30"></span>
            ADMIN PANEL
          </div>

          <h1 className="text-[4rem] font-normal leading-[1.1] tracking-tight">
            Monitoring <br />
            <span className="text-[#2196F3]">Form</span>
          </h1>
        </div>

        <div className="absolute inset-0 my-auto w-full bg-linear-to-l from-blue to-transparent h-0.5" />

        <div className="relative z-10 flex items-end justify-between border-t border-white/10 pt-8 mt-12">
          <div className="space-y-4">
            <div className="grid grid-cols-[100px_1fr] gap-4 text-[11px] font-mono uppercase tracking-wider">
              <span className="text-white/40">LAYANAN</span>
              <span className="text-white/80">Portal Admin & Log</span>
            </div>
            <div className="grid grid-cols-[100px_1fr] gap-4 text-[11px] font-mono uppercase tracking-wider">
              <span className="text-white/40">KEBIJAKAN</span>
              <span className="text-white/80">
                <Link
                  href="/privacy-policy"
                  className="hover:text-white hover:underline transition-colors"
                >
                  Privacy Policy
                </Link>
              </span>
            </div>
          </div>
          <div className="h-10 w-10 rounded-full bg-black/40 flex items-center justify-center font-bold text-sm border border-white/10">
            M
          </div>
        </div>
      </div>

      {/* Right Panel */}
      <div className="flex-1 flex flex-col justify-center px-8 md:px-24 bg-[#F2F3F5]">
        <div className="max-w-2xl">
          <Suspense fallback={null}>
            <LoginErrorAlert />
          </Suspense>
          <h2 className="text-[3.5rem] font-light text-[#1a1a24] mb-8 leading-[1.1] tracking-tight">
            Manajemen Dashboard <br />
            untuk <span className="text-navy font-medium">Sistem SPS4.</span>
          </h2>

          <p className="text-[#646470] text-base leading-relaxed mb-12 max-w-md font-medium">
            Portal internal untuk administrator. Masuk untuk mengelola form
            implementasi SPS4, log penggunaan material, dan bukti kepatuhan.
          </p>

          <div className="flex flex-col items-start gap-4">
            <Button
              size="lg"
              onClick={() => signIn( "google", { callbackUrl : "/" } )}
              className="rounded-full px-8 h-12 text-[15px] font-medium bg-white text-navy hover:bg-white hover:text-navy border border-gray-200 hover:shadow-md"
            >
              <svg
                version="1.1"
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 48 48"
                className="mr-2 h-5 w-5"
              >
                <path
                  fill="#EA4335"
                  d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"
                ></path>
                <path
                  fill="#4285F4"
                  d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"
                ></path>
                <path
                  fill="#FBBC05"
                  d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"
                ></path>
                <path
                  fill="#34A853"
                  d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"
                ></path>
                <path fill="none"
d="M0 0h48v48H0z"
                ></path>
              </svg>
              Masuk dengan Google
            </Button>

            <Button
              variant="outline"
              size="lg"
              className="rounded-full px-8 h-12 text-[15px] font-medium"
              asChild
            >
              <Link href="/sps4/new">Formulir SPS4</Link>
            </Button>
            <Button
              variant="outline"
              size="lg"
              className="rounded-full px-8 h-12 text-[15px] font-medium"
              asChild
            >
              <Link href="/material-usage/new">
                Formulir Penggunaan Material
              </Link>
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
