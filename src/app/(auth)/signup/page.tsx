import type { Metadata } from "next";
import { SignUp } from "@clerk/nextjs";

export const metadata: Metadata = {
  title: "Sign up",
};

export default function SignUpPage() {
  return (
    <div className="flex justify-center py-10">
      <SignUp
        routing="hash"
        appearance={{
          variables: {
            colorBackground: "#fff7f0",
            colorForeground: "#1f1f1f",
            colorInput: "#ffffff",
            colorInputForeground: "#1f1f1f",
            colorPrimary: "#1f1f1f",
          },
        }}
      />
    </div>
  );
}
