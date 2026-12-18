"use client";

import { FormEvent, useCallback, useEffect, useState } from "react";
import { AlertCircle, CheckCircle2, Mail, Send } from "lucide-react";
import type { MessageItem } from "@/types";

export default function MessagesPage() {
  const [messages, setMessages] = useState<MessageItem[]>([]);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [replyText, setReplyText] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const loadMessages = useCallback(async () => {
    try {
      const res = await fetch("/api/messages");
      if (!res.ok) {
        setError("Gagal memuat kotak pesan.");
        return;
      }
      const json = await res.json();
      const list: MessageItem[] = json.data ?? [];
      setMessages(list);
      setSelectedId((prev) =>
        prev && list.some((m) => m.id === prev) ? prev : list[0]?.id ?? null
      );
    } catch {
      setError("Tidak dapat terhubung ke server.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadMessages();
  }, [loadMessages]);

  const activeMessage = messages.find((m) => m.id === selectedId) ?? null;

  async function handleSendReply(event: FormEvent) {
    event.preventDefault();
    if (!replyText.trim()) return;

    setSending(true);
    setError("");
    setSuccess("");

    try {
      const subject = activeMessage
        ? activeMessage.subject.startsWith("Re:")
          ? activeMessage.subject
          : `Re: ${activeMessage.subject}`
        : "Pesan Warga TechNova";

      const res = await fetch("/api/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          reportId: activeMessage?.reportId ?? null,
          subject,
          body: replyText.trim(),
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.message || "Gagal mengirim pesan balasan.");
        return;
      }

      setReplyText("");
      setSuccess("Balasan berhasil dikirim!");
      await loadMessages();
      if (data.data?.id) {
        setSelectedId(data.data.id);
      }
    } catch {
      setError("Gagal terhubung ke server.");
    } finally {
      setSending(false);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-[#021526]">Kotak Pesan</h1>
        <p className="mt-1 text-sm text-slate-600">
          Pembaruan tindak lanjut dari petugas dinas dan riwayat balasan Anda.
        </p>
      </div>

      {error && (
        <div
          role="alert"
          className="flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 p-3.5 text-sm text-rose-700"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {success && (
        <div
          role="status"
          className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-3.5 text-sm font-medium text-emerald-800"
        >
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>{success}</span>
        </div>
      )}

      {loading ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-500">
          Memuat pesan...
        </div>
      ) : messages.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center">
          <Mail className="mx-auto h-8 w-8 text-slate-400" />
          <p className="mt-3 font-semibold text-[#021526]">
            Belum ada pesan masuk.
          </p>
          <p className="mt-1 text-sm text-slate-500">
            Notifikasi otomatis akan muncul di sini setiap Anda mengirim laporan.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          {/* Daftar Pesan */}
          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs lg:col-span-5">
            <ul className="divide-y divide-slate-100">
              {messages.map((msg) => {
                const isSelected = msg.id === selectedId;
                return (
                  <li key={msg.id}>
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedId(msg.id);
                        setSuccess("");
                      }}
                      className={`w-full px-4 py-4 text-left transition ${
                        isSelected
                          ? "border-l-4 border-[#021526] bg-slate-50"
                          : "hover:bg-slate-50"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-bold text-[#03346E]">
                          {msg.senderName}
                        </span>
                        <span className="text-[11px] text-slate-400">
                          {new Date(msg.createdAt).toLocaleDateString("id-ID", {
                            day: "numeric",
                            month: "short",
                          })}
                        </span>
                      </div>
                      <p className="mt-1 truncate text-sm font-bold text-[#021526]">
                        {msg.subject}
                      </p>
                      <p className="mt-0.5 truncate text-xs text-slate-500">
                        {msg.body}
                      </p>
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>

          {/* Detail Pesan & Balas */}
          <div className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-xs lg:col-span-7">
            {activeMessage ? (
              <>
                <div>
                  <div className="border-b border-slate-100 pb-4">
                    <span className="inline-block rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-semibold text-slate-600">
                      {activeMessage.senderRole === "admin"
                        ? "Petugas Dinas"
                        : "Pesan Anda"}
                    </span>
                    <h2 className="mt-2 text-lg font-bold text-[#021526]">
                      {activeMessage.subject}
                    </h2>
                    <p className="mt-1 text-xs text-slate-500">
                      Dari:{" "}
                      <strong className="text-slate-700">
                        {activeMessage.senderName}
                      </strong>{" "}
                      &middot;{" "}
                      {new Date(activeMessage.createdAt).toLocaleString(
                        "id-ID",
                        {
                          day: "numeric",
                          month: "long",
                          year: "numeric",
                          hour: "2-digit",
                          minute: "2-digit",
                        }
                      )}
                    </p>
                    {activeMessage.report && (
                      <p className="mt-2 text-xs font-medium text-[#03346E]">
                        Terkait Tiket: #{activeMessage.report.ticketCode} —{" "}
                        {activeMessage.report.address}
                      </p>
                    )}
                  </div>

                  <div className="py-5 text-sm leading-relaxed whitespace-pre-line text-slate-700">
                    {activeMessage.body}
                  </div>
                </div>

                <form
                  onSubmit={handleSendReply}
                  className="mt-4 border-t border-slate-100 pt-4"
                >
                  <label
                    htmlFor="reply-box"
                    className="block text-xs font-bold tracking-wide text-slate-500 uppercase"
                  >
                    Tulis Balasan
                  </label>
                  <textarea
                    id="reply-box"
                    rows={3}
                    value={replyText}
                    onChange={(e) => setReplyText(e.target.value)}
                    placeholder="Tulis pertanyaan atau pembaruan kondisi lapangan..."
                    required
                    className="mt-2 w-full rounded-xl border border-slate-300 bg-slate-50 p-3 text-sm focus:border-[#03346E] focus:bg-white focus:outline-none"
                  />
                  <div className="mt-3 flex justify-end">
                    <button
                      type="submit"
                      disabled={sending}
                      className="inline-flex items-center gap-2 rounded-xl bg-[#021526] px-5 py-2.5 text-sm font-bold text-white transition hover:bg-[#03346E] disabled:opacity-60"
                    >
                      <Send className="h-4 w-4" />
                      {sending ? "Mengirim..." : "Kirim Balasan"}
                    </button>
                  </div>
                </form>
              </>
            ) : (
              <p className="text-sm text-slate-500">
                Pilih pesan di sebelah kiri untuk melihat detailnya.
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
