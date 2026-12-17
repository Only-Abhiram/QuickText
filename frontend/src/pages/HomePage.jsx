import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { createRoom } from "../api.js";
import Brand from "../components/Brand.jsx";
import MovingFooter from "../components/footer.jsx";

export default function HomePage() {
  const navigate = useNavigate();
  const [code, setCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleCreate() {
    
    setLoading(true);
    setError("");
    try {
      const { room } = await createRoom();
      
      navigate(`/${room.code}`);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setLoading(false);
    }
  }

  function handleOpen(event) {
    event.preventDefault();
    const trimmedCode = code.trim();
    if (trimmedCode) navigate(`/${encodeURIComponent(trimmedCode)}`);
  }

  return (
    <main className="min-h-screen bg-canvas">
      <div className="mx-auto flex min-h-screen max-w-6xl flex-col px-6">
        {/* <header className="flex h-20 items-center">
          <Brand />
        </header> */}
        <section className="flex flex-1 items-center justify-center pb-20 pt-10">
          <div className="w-full max-w-xl">
            <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-line bg-white px-3 py-1.5 text-xs font-medium text-muted">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
              A tiny space for shared thoughts
            </div>
            <h1 className="max-w-lg text-5xl font-semibold leading-[1.08] tracking-[-0.045em] text-ink sm:text-6xl">
              Text sharing, <span className="text-muted">without the fuss.</span>
            </h1>
            <p className="mt-5 max-w-md text-base leading-7 text-muted">
              Share text instantly. No accounts.
            </p>

            <div className="mt-10 flex flex-col gap-3 sm:flex-row">
              <button
                type="button"
                onClick={handleCreate}
                disabled={loading}
                className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-ink px-5 text-sm font-medium text-white transition hover:bg-black disabled:cursor-wait disabled:opacity-60"
              >
                {loading ? "Creating room..." : "Share text"}
                {!loading && <span aria-hidden="true">↗</span>}
              </button>
              <form onSubmit={handleOpen} className="flex min-h-12 flex-1 gap-2 rounded-xl border border-line bg-white p-1.5 shadow-sm">
                <input
                  aria-label="Room code"
                  value={code}
                  onChange={(event) => setCode(event.target.value)}
                  placeholder="Have a room code?"
                  className="min-w-0 flex-1 bg-transparent px-3 text-sm text-ink outline-none placeholder:text-muted/70"
                />
                <button
                  type="submit"
                  disabled={!code.trim()}
                  className="rounded-lg px-4 text-sm font-medium text-ink transition hover:bg-stone-100 disabled:cursor-not-allowed disabled:text-muted/50"
                >
                  Open
                </button>
              </form>
            </div>
            {error && <p role="alert" className="mt-4 text-sm text-red-700">{error}</p>}

            <div className="mt-14 border-t border-line pt-5 text-xs text-muted">
              Every room is private by link and disappears after 10 minutes.
            </div>
          </div>
        </section>
        <footer className="flex h-16 mb-5 items-center text-muted">
          <MovingFooter></MovingFooter>
        </footer>
      </div>
    </main>
  );
}
