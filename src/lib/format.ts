export function rs(value: number): string {
  return `Rs ${Math.round(value).toLocaleString("en-PK")}`;
}

/** Normalises 03XX XXXXXXX / +92 3XX XXXXXXX / 923XXXXXXXXX to 03XXXXXXXXX. */
export function normalisePkPhone(input: string): string | null {
  const digits = input.replace(/[^\d]/g, "");
  let local = "";
  if (digits.startsWith("92") && digits.length === 12) local = `0${digits.slice(2)}`;
  else if (digits.startsWith("0") && digits.length === 11) local = digits;
  else if (digits.length === 10 && digits.startsWith("3")) local = `0${digits}`;
  if (!/^03\d{9}$/.test(local)) return null;
  return local;
}

export function waNumber(input: string): string {
  const digits = input.replace(/[^\d]/g, "");
  if (digits.startsWith("92")) return digits;
  if (digits.startsWith("0")) return `92${digits.slice(1)}`;
  return digits;
}

export type Countdown = { d: number; h: number; m: number; s: number; done: boolean };

export function countdown(target: string | null, now: number): Countdown | null {
  if (!target) return null;
  const diff = new Date(target).getTime() - now;
  if (Number.isNaN(diff)) return null;
  if (diff <= 0) return { d: 0, h: 0, m: 0, s: 0, done: true };
  const s = Math.floor(diff / 1000);
  return {
    d: Math.floor(s / 86400),
    h: Math.floor((s % 86400) / 3600),
    m: Math.floor((s % 3600) / 60),
    s: s % 60,
    done: false,
  };
}

export function timeLabel(value: string | null | undefined): string {
  if (!value) return "ASAP";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return "ASAP";
  return d.toLocaleString("en-PK", {
    weekday: "short",
    day: "numeric",
    month: "short",
    hour: "numeric",
    minute: "2-digit",
  });
}
