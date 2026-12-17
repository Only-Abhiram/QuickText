import { useCallback, useEffect, useMemo, useState } from "react";
import { useParams } from "react-router-dom";
import { QRCodeSVG } from "qrcode.react";
import { getRoom, saveRoom } from "../api.js";
import Brand from "../components/Brand.jsx";
import Toast from "../components/Toast.jsx";
import { Link } from "react-router-dom"

function formatRemaining(milliseconds) {
  const totalSeconds = Math.max(0, Math.ceil(milliseconds / 1000));
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${minutes}:${String(seconds).padStart(2, "0")}`;
}

function ErrorScreen({ expired, message, onRetry }) {
  return (
    <main className="grid min-h-screen place-items-center bg-canvas px-6">
      <div className="w-full max-w-md rounded-2xl border border-line bg-white p-8 text-center shadow-card">
        <div className="mx-auto grid h-12 w-12 place-items-center rounded-full bg-stone-100 text-xl">
          {expired ? "⌛" : "?"}
        </div>
        <h1 className="mt-5 text-2xl font-semibold tracking-tight text-ink">
          {expired ? "This room has expired" : "Room not found or expired"}
        </h1>
        <p className="mt-2 text-sm leading-6 text-muted">
          {message || (expired
            ? "Rooms are only available for 10 minutes after they're created."
            : "This room may not exist, or it may have expired. Check the room link or code and try again.")}
        </p>
        {onRetry && (
          <button onClick={onRetry} className="mt-6 rounded-xl bg-ink px-5 py-3 text-sm font-medium text-white">
            Try again
          </button>
        )}
        <a href="/" className="mt-6 block text-sm font-medium text-ink underline underline-offset-4">Back to QuickText</a>
      </div>
    </main>
  );
}

export default function RoomPage() {
  const { code = "" } = useParams();
  const [room, setRoom] = useState(null);
  const [texts, setTexts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState("");
  const [loadError, setLoadError] = useState(null);
  const [toast, setToast] = useState(null);
  const [remaining, setRemaining] = useState(0);
  const roomUrl = useMemo(() => `${window.location.origin}/${encodeURIComponent(code)}`, [code]);

  const loadRoom = useCallback(async (showToast = false) => {
    setBusy(showToast ? "refresh" : "");
    setLoadError(null);
    try {
      const { room: latest } = await getRoom(code);
      setRoom(latest);
      setTexts(latest.texts.map((text) => ({ ...text })));
      setRemaining(new Date(latest.expiresAt).getTime() - Date.now());
      if (showToast) setToast({ type: "success", message: "Latest saved text loaded." });
    } catch (error) {
      if (showToast && error.code !== "ROOM_EXPIRED" && error.code !== "ROOM_NOT_FOUND") {
        setToast({ type: "error", message: error.message });
      } else {
        setLoadError(error);
      }
    } finally {
      setLoading(false);
      setBusy("");
    }
  }, [code]);

  useEffect(() => {
    setLoading(true);
    loadRoom();
  }, [loadRoom]);

  useEffect(() => {
    if (!room) return undefined;
    const timer = window.setInterval(() => {
      const timeLeft = new Date(room.expiresAt).getTime() - Date.now();
      setRemaining(timeLeft);
      if (timeLeft <= 0) {
        setLoadError({ code: "ROOM_EXPIRED", message: "This room has expired." });
      }
    }, 1000);
    return () => window.clearInterval(timer);
  }, [room]);

  useEffect(() => {
    if (!toast) return undefined;
    const timer = window.setTimeout(() => setToast(null), 3000);
    return () => window.clearTimeout(timer);
  }, [toast]);

  async function handleSave() {
    setBusy("save");
    try {
      const { room: updated } = await saveRoom(code, texts, room.version);
      setRoom(updated);
      setTexts(updated.texts.map((text) => ({ ...text })));
      setToast({ type: "success", message: "Your changes are saved." });
    } catch (error) {
      setToast({ type: "error", message: error.message });
      if (error.code === "ROOM_EXPIRED" || error.code === "ROOM_NOT_FOUND") {
        setLoadError(error);
      }
    } finally {
      setBusy("");
    }
  }

  function updateText(id, content) {
    setTexts((current) => current.map((text) => text.id === id ? { ...text, content } : text));
  }

  function addText() {
    setTexts((current) => [...current, { id: crypto.randomUUID(), content: "" }]);
  }

  async function copyText(content) {
    try {
      await navigator.clipboard.writeText(content);
      setToast({ type: "success", message: "Copied to clipboard." });
    } catch {
      setToast({ type: "error", message: "Clipboard access failed. Check your browser permissions." });
    }
  }

  if (loading) {
    return (
      <main className="grid min-h-screen place-items-center bg-canvas">
        <p className="text-sm text-muted">Loading your room...</p>
      </main>
    );
  }
  if (loadError) {
    return (
      <ErrorScreen
        expired={loadError.code === "ROOM_EXPIRED"}
        message={loadError.message}
        onRetry={loadError.code === "ROOM_EXPIRED" ? undefined : () => loadRoom()}
      />
    );
  }
  if (!room) return null;

  return (
    <main className="min-h-screen bg-canvas pb-16">
      <header className="border-b border-line bg-white">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center px-5 py-4 sm:px-8 ">

          <Link to="/" className="inline-flex items-center gap-2.5 text-lg font-semibold tracking-tight text-ink ">
            <span className="grid h-8 w-8 place-items-center rounded-lg bg-ink text-sm font-bold text-white">{`<3`}</span>
            Create New
          </Link>
        </div>
      </header>

      <div className="mx-auto max-w-5xl px-5 pt-5 sm:px-8">
        <section className="flex flex-col justify-between gap-6 rounded-2xl border border-line bg-white p-5 shadow-card sm:flex-row sm:items-center sm:p-6">
          <div>
            <p className="text-xs font-medium uppercase tracking-[0.14em] text-muted">Shared room</p>
            <h1 className="mt-1 text-2xl font-semibold tracking-tight text-ink">{code}</h1>
            <p className="mt-2 text-sm text-muted">
              Expires in <span className={`font-medium tabular-nums ${remaining < 60000 ? "text-red-700" : "text-ink"}`}>{formatRemaining(remaining)}</span>
            </p>
          </div>
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-stone-50 p-2">
              <QRCodeSVG value={roomUrl} size={72} level="M" />
            </div>
            <div className="max-w-[230px]">
              <p className="text-sm font-medium text-ink">Share this room</p>
              <p className="mt-1 break-all text-xs leading-5 text-muted">{roomUrl}</p>
              <button
                onClick={() => copyText(roomUrl)}
                className="mt-2 text-xs font-medium text-ink underline underline-offset-4"
              >
                Copy link
              </button>
            </div>
          </div>
        </section>

        <div className="mb-4 mt-9 flex items-center justify-between w-ful">

          <div>
            <h2 className="text-lg font-semibold tracking-tight text-ink">Your text</h2>
            <p className="mt-1 text-sm text-muted">Changes are shared when you save.</p>
          </div>
          <span className="text-xs text-muted">{texts.length} {texts.length === 1 ? "block" : "blocks"}</span>

          <div className="flex items-center gap-2">
            <button
              onClick={() => loadRoom(true)}
              disabled={Boolean(busy)}
              className="rounded-lg border border-line px-3.5 py-2 text-sm font-medium text-ink hover:bg-stone-50 disabled:opacity-50"
            >
              {busy === "refresh" ? "Refreshing..." : "Refresh"}
            </button>
            <button
              onClick={handleSave}
              disabled={Boolean(busy) || remaining <= 0}
              className="rounded-lg bg-ink px-4 py-2 text-sm font-medium text-white hover:bg-black disabled:opacity-50"
            >
              {busy === "save" ? "Saving..." : "Save changes"}
            </button>
          </div>

        </div>

        <div className="space-y-4">
          {texts.map((text, index) => (
            <article key={text.id} className="overflow-hidden rounded-2xl border border-line bg-white shadow-card">
              <div className="flex items-center justify-between border-b border-line px-4 py-3">
                <span className="text-xs font-medium text-muted">Text {String(index + 1).padStart(2, "0")}</span>
                <div className="flex items-center gap-3">
                  <button
                    onClick={() => copyText(text.content)}
                    className="text-xs font-medium text-muted hover:text-ink"
                  >
                    Copy
                  </button>
                  <button
                    onClick={() => {
                      if (window.confirm("Delete this text block? This will take effect when you save.")) {
                        setTexts((current) => current.filter((item) => item.id !== text.id));
                      }
                    }}
                    aria-label={`Delete text ${index + 1}`}
                    className="grid h-7 w-7 place-items-center rounded-md text-lg leading-none text-muted hover:bg-red-50 hover:text-red-700"
                  >
                    ×
                  </button>
                </div>
              </div>
              <textarea
                value={text.content}
                onChange={(event) => updateText(text.id, event.target.value)}
                placeholder="Type or paste something worth sharing..."
                aria-label={`Text block ${index + 1}`}
                className="min-h-40 w-full resize-y bg-white px-4 py-4 text-sm leading-6 text-ink outline-none placeholder:text-muted/60"
              />
            </article>
          ))}
        </div>

        <button
          onClick={addText}
          disabled={texts.length >= 100}
          className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl border border-dashed border-stone-300 bg-transparent py-4 text-sm font-medium text-muted transition hover:border-stone-400 hover:bg-white hover:text-ink disabled:opacity-50"
        >
          <span className="text-lg leading-none">+</span> Add text block
        </button>
        <p className="mt-4 text-center text-xs text-muted">
          Room changes are only visible to others after you save.
        </p>
      </div>
      <Toast toast={toast} />
    </main>
  );
}
