import type { Metadata } from "next";
import Image from "next/image";
import DemoForm from "@/components/DemoForm";
import PageHead from "@/components/PageHead";
import { signUpPhoto } from "@/lib/content";

export const metadata: Metadata = { title: "Sign up", description: "Create an account to save homes." };

export default function Page() {
  return (
    <main className="page">
      <PageHead title="Sign up" />
      <div className="wrap over-title">
        <div className="panel sign-up">
          <div className="sign-photo"><Image src={signUpPhoto} alt="Modern house with a brick-red upper floor" fill preload sizes="(max-width: 800px) 90vw, 42vw" /></div>
          <div>
            <h2>Save homes and hear about new ones first</h2>
            <DemoForm button="Create account" done="Account form complete">
              <div className="fields">
                <label className="wide">Your name<input name="name" autoComplete="name" required /></label>
                <label className="wide">Email<input name="email" type="email" autoComplete="email" required /></label>
                <label className="wide">Password (8 characters or more)<input name="password" type="password" autoComplete="new-password" minLength={8} required /></label>
              </div>
            </DemoForm>
          </div>
        </div>
      </div>
    </main>
  );
}
