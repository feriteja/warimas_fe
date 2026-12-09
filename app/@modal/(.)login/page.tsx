"use client";

import LoginForm from "@/app/(auth)/login/LoginForm";
import Modal from "@/components/Modal";
import { useRouter } from "next/navigation";

export default function LoginModal() {
  const router = useRouter();

  return (
    <Modal>
      <div className="p-6 sm:p-7">
        <LoginForm
          embedded
          onSuccess={() => {
            router.back();
            router.refresh();
          }}
        />
      </div>
    </Modal>
  );
}
