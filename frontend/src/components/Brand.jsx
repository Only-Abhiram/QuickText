import { Link } from "react-router-dom";

export default function Brand() {
  return (
    <Link to="/" className="inline-flex items-center gap-2.5 text-lg font-semibold tracking-tight text-ink">
      <span className="grid h-8 w-8 place-items-center rounded-lg bg-ink text-sm font-bold text-white">Q</span>
      QuickText
    </Link>
  );
}
