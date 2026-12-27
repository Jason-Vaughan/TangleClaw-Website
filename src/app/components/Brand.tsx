import Image from "next/image";
import Link from "next/link";

export function Brand({ hero = false }: { hero?: boolean }) {
  const mark = (
    <>
      <Image
        src="/tangleclaw-logo-real.png"
        alt=""
        width={hero ? 88 : 28}
        height={hero ? 88 : 28}
        priority={hero}
      />
      <Image
        src="/logo-text.png"
        alt="TangleClaw"
        width={hero ? 206 : 92}
        height={hero ? 36 : 16}
        className="wordmark"
        priority={hero}
      />
    </>
  );
  return hero ? (
    <div className="brand heroBrand">{mark}</div>
  ) : (
    <Link className="brand" href="/" aria-label="TangleClaw home">
      {mark}
    </Link>
  );
}

export const pages = [
  ["Overview", "/"],
  ["Architecture", "/#architecture"],
  ["Marketplace", "/marketplace"],
  ["Docs", "/docs"],
  ["Tips", "/tips"],
];
