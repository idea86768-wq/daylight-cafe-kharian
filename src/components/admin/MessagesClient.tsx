"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export type AdminMessageRow = {
  id: string;
  name: string;
  phone: string;
  message: string;
  read: boolean;
  createdAt: string;
};

export default function MessagesClient({ messages, demo }: { messages: AdminMessageRow[]; demo: boolean }) {
  const router = useRouter();
  const [filter, setFilter] = useState<"all" | "unread" | "read">("all");
  const [busy, setBusy] = useState<string | null>(null);

  const unread = messages.filter((m) => !m.read).length;
  const visible = messages.filter((m) =>
    filter === "all" ? true : filter === "unread" ? !m.read : m.read,
  );

  const setRead = async (message: AdminMessageRow, read: boolean) => {
    if (demo) return;
    setBusy(message.id);
    try {
      await fetch(`/api/admin/messages/${message.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ read }),
      });
      router.refresh();
    } finally {
      setBusy(null);
    }
  };

  const remove = async (message: AdminMessageRow) => {
    if (demo) return;
    if (!window.confirm(`Delete the message from ${message.name}?`)) return;
    setBusy(message.id);
    try {
      await fetch(`/api/admin/messages/${message.id}`, { method: "DELETE" });
      router.refresh();
    } finally {
      setBusy(null);
    }
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h1 className="font-display text-2xl font-extrabold text-forest">Messages</h1>
        <span className="rounded-full bg-white px-3 py-1 text-xs font-extrabold text-forest/60 ring-1 ring-sand">
          {unread} unread
        </span>
      </div>

      {demo && (
        <p className="rounded-xl bg-amber-50 px-3 py-2 text-xs font-bold text-amber-700">
          Demo mode — messages sent from the website are not stored until Supabase is connected.
        </p>
      )}

      <div className="flex gap-1.5">
        {(["all", "unread", "read"] as const).map((value) => (
          <button
            key={value}
            type="button"
            onClick={() => setFilter(value)}
            className={`rounded-full px-3 py-1.5 text-[0.7rem] font-extrabold capitalize transition ${
              filter === value ? "bg-forest text-cream" : "bg-white text-forest/70 ring-1 ring-sand"
            }`}
          >
            {value}
            <span className="ml-1 opacity-60">
              {value === "all" ? messages.length : value === "unread" ? unread : messages.length - unread}
            </span>
          </button>
        ))}
      </div>

      <div className="space-y-2">
        {visible.map((message) => (
          <div
            key={message.id}
            className={`card3d p-3 ${message.read ? "" : "ring-2 ring-gold/50"}`}
          >
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <p className="truncate font-display text-sm font-extrabold text-forest">
                  {message.name}
                  {!message.read && (
                    <span className="ml-1.5 rounded-full bg-gold/20 px-1.5 py-0.5 text-[0.55rem] font-extrabold uppercase text-gold">
                      New
                    </span>
                  )}
                </p>
                <p className="text-[0.65rem] font-semibold text-ink/45">
                  {message.phone} · {new Date(message.createdAt).toLocaleString("en-PK")}
                </p>
              </div>
              <a
                href={`https://wa.me/${message.phone.replace(/^0/, "92")}`}
                target="_blank"
                rel="noreferrer"
                className="shrink-0 rounded-full bg-green-100 px-2 py-1 text-[0.6rem] font-extrabold text-green-700"
              >
                WhatsApp
              </a>
            </div>

            <p className="mt-2 whitespace-pre-wrap text-xs font-semibold text-ink/70">{message.message}</p>

            <div className="mt-2 flex flex-wrap gap-1">
              <button
                type="button"
                disabled={busy === message.id}
                onClick={() => setRead(message, !message.read)}
                className="rounded-full bg-cream px-2 py-0.5 text-[0.6rem] font-extrabold text-forest ring-1 ring-sand disabled:opacity-40"
              >
                {message.read ? "Mark unread" : "Mark read"}
              </button>
              <a
                href={`tel:${message.phone}`}
                className="rounded-full bg-cream px-2 py-0.5 text-[0.6rem] font-extrabold text-forest ring-1 ring-sand"
              >
                Call
              </a>
              <button
                type="button"
                disabled={busy === message.id}
                onClick={() => remove(message)}
                className="rounded-full bg-red-50 px-2 py-0.5 text-[0.6rem] font-extrabold text-red-600 disabled:opacity-40"
              >
                Delete
              </button>
            </div>
          </div>
        ))}
        {visible.length === 0 && (
          <p className="card3d p-6 text-center text-sm font-semibold text-ink/45">
            {messages.length === 0 ? "No messages yet." : `No ${filter} messages.`}
          </p>
        )}
      </div>
    </div>
  );
}
