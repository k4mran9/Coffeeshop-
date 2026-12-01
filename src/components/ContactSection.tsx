import { useState, type FormEvent } from 'react';
import { CheckCircle2, User } from 'lucide-react';
import { notificationApi } from '../api/client';
import type { UserProfile } from '../types/commerce';

interface ContactSectionProps {
  user: UserProfile | null;
  onOpenConsole: (tab: 'orders' | 'account') => void;
}

export function ContactSection({ user, onOpenConsole }: ContactSectionProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [confirmation, setConfirmation] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setConfirmation(null);
    setSubmitting(true);
    try {
      const result = await notificationApi.sendContact(name, email, message);
      setConfirmation(result.message);
      setName('');
      setEmail('');
      setMessage('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to send message.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section id="contact" className="py-20 lg:py-24 bg-[#FAF8F5]">
      <div className="max-w-6xl mx-auto px-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
          {/* Left Column: Direct Support & Platform Access */}
          <div className="lg:col-span-5 flex flex-col justify-between">
            <div>
              <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#1C1917]">
                Get in touch
              </h2>
              <p className="mt-4 text-sm sm:text-base text-[#4A433C] leading-relaxed">
                Questions about wholesale roasts, private bookings, or an existing
                order? Send us a message and we&apos;ll get back to you soon.
              </p>

              <div className="mt-8 space-y-3 text-sm text-[#4A433C]">
                <p>
                  <span className="font-semibold text-[#1C1917]">Email:</span>{' '}
                  hello@coffeeshop-kamran.com
                </p>
                <p>
                  <span className="font-semibold text-[#1C1917]">Hours:</span>{' '}
                  Mon – Sat, 6:30 AM – 6:00 PM
                </p>
              </div>
            </div>

            {/* Account entry */}
            <div className="mt-10 pt-6 border-t border-[#E7DFD6] flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => onOpenConsole('account')}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-md border border-[#DED5CA] bg-white hover:border-[#1C1917] text-xs font-semibold text-[#1C1917] transition-colors cursor-pointer"
              >
                <User className="w-4 h-4 text-[#6F4E37]" aria-hidden="true" />
                <span>{user ? `Signed in as ${user.name}` : 'Sign in / Create account'}</span>
              </button>

            </div>
          </div>

          {/* Right Column: Contact Form */}
          <div className="lg:col-span-7">
            <form
              onSubmit={handleSubmit}
              className="bg-white rounded-2xl border border-[#EEE9E2] p-6 sm:p-8 space-y-5"
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="contact-name"
                    className="block text-xs font-semibold text-[#1C1917] mb-1.5"
                  >
                    Your Name
                  </label>
                  <input
                    id="contact-name"
                    name="name"
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Enter your name"
                    className="w-full px-3.5 py-2.5 text-sm bg-[#FAF8F5] border border-[#DED5CA] rounded-md text-[#1C1917]"
                  />
                </div>
                <div>
                  <label
                    htmlFor="contact-email"
                    className="block text-xs font-semibold text-[#1C1917] mb-1.5"
                  >
                    Your Email
                  </label>
                  <input
                    id="contact-email"
                    name="email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full px-3.5 py-2.5 text-sm bg-[#FAF8F5] border border-[#DED5CA] rounded-md text-[#1C1917]"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="contact-message"
                  className="block text-xs font-semibold text-[#1C1917] mb-1.5"
                >
                  Message
                </label>
                <textarea
                  id="contact-message"
                  name="message"
                  rows={4}
                  required
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Tell us about your order, event, or coffee blend question..."
                  className="w-full px-3.5 py-2.5 text-sm bg-[#FAF8F5] border border-[#DED5CA] rounded-md text-[#1C1917] resize-y"
                />
              </div>

              {error && (
                <p role="alert" className="text-xs text-red-700">
                  {error}
                </p>
              )}

              {confirmation && (
                <div
                  role="status"
                  className="p-3.5 rounded-md bg-[#F2F7EB] border border-[#CFE0B8] text-xs text-[#2F4F0C] flex items-start gap-2"
                >
                  <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                  <span>{confirmation}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="px-6 py-3 rounded-full bg-[#1C1917] hover:bg-[#3A2B22] disabled:opacity-50 text-white text-sm font-semibold transition-colors cursor-pointer"
              >
                {submitting ? 'Sending...' : 'Send message'}
              </button>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}
