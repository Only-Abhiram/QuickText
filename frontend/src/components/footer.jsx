
const messages = [
    "No more sharing text on WhatsApp.",
    "Your chats aren't your clipboard.",
    "Stop texting yourself to save text.",
    "Share it. Copy it. Forget it.",
    "Temporary text deserves temporary space.",
    "No accounts. No clutter. Just text.",
    "Not everything needs a Google Doc.",
    "A link is better than 5 screenshots.",
    "10 minutes. One link. Zero hassle.",
  ];
  
  export default function MovingFooter() {
    return (
      <footer className="relative w-full overflow-hidden  bg-white py-3">
  
        <div
          className="flex w-max animate-marquee hover:[animation-play-state:paused]"
          style={{
            maskImage:
              "linear-gradient(to right, transparent, black 10%, black 90%, transparent)",
            WebkitMaskImage:
              "linear-gradient(to right, transparent, black 10%, black 90%, transparent)",
          }}
        >
          {[...messages, ...messages].map((message, index) => (
            <div
              key={index}
              className="flex items-center gap-6 px-5 font-bold text-sm text-zinc-500"
            >
              <span className="whitespace-nowrap">
                {message}
              </span>
  
              <span className="h-1 w-1 shrink-0 rounded-full bg-zinc-400" />
            </div>
          ))}
        </div>
      </footer>
    );
  }
  