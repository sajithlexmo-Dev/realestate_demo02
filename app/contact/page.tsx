import type { Metadata } from "next";
import DemoForm from "@/components/DemoForm";
import PageHead from "@/components/PageHead";
import { email, listings, phone, questions } from "@/lib/content";

export const metadata: Metadata = { title: "Contact us", description: "Ask a question or book a viewing." };

export default async function Page({ searchParams }: { searchParams: Promise<{ home?: string | string[] }> }) {
  const { home } = await searchParams;
  const chosen = listings.find((l) => l.slug === home);

  return (
    <main className="page">
      <PageHead title="Contact us" active="/contact" />
      <div className="wrap over-title">
        <div className="panel contact">
          <div>
            <h2>{chosen ? `Book a viewing of ${chosen.name}` : "Tell us what you're looking for"}</h2>
            <dl>
              <div><dt>Call</dt><dd><a href={phone.href}>{phone.label}</a></dd></div>
              <div><dt>Email</dt><dd><a href={`mailto:${email}`}>{email}</a></dd></div>
              <div><dt>Visit</dt><dd>12 Example Street, Harbour City</dd></div>
              <div><dt>Open</dt><dd>Monday to Saturday, 9am to 6pm</dd></div>
            </dl>
          </div>
          <DemoForm button="Send message" done="Message ready">
            <div className="fields">
              <label>Your name<input name="name" autoComplete="name" required /></label>
              <label>Email<input name="email" type="email" autoComplete="email" required /></label>
              <label>Phone (optional)<input name="phone" type="tel" autoComplete="tel" /></label>
              <label>Home
                <select key={chosen?.slug} name="home" defaultValue={chosen?.slug ?? ""}>
                  <option value="">No specific home</option>
                  {listings.map((l) => <option key={l.slug} value={l.slug}>{l.name}</option>)}
                </select>
              </label>
              <label className="wide">Message<textarea name="message" rows={5} required /></label>
            </div>
          </DemoForm>
        </div>

        <section className="questions" id="questions">
          <h2>Common questions</h2>
          <div>
            {questions.map(({ q, a }) => <details key={q}><summary>{q}</summary><p>{a}</p></details>)}
          </div>
        </section>
      </div>
    </main>
  );
}
