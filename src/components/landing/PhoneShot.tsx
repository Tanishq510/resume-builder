import Image from "next/image";

/** A real screenshot of the app in a plain phone frame (no fake status bar). */
export function PhoneShot({
  src,
  alt,
  className = "",
  priority = false,
}: {
  src: string;
  alt: string;
  className?: string;
  priority?: boolean;
}) {
  return (
    <div
      className={`w-[260px] rounded-[44px] bg-ink p-[10px] shadow-[0_40px_80px_-36px_rgba(23,33,58,0.65)] ring-1 ring-ink/10 sm:w-[290px] ${className}`}
    >
      <Image
        src={src}
        alt={alt}
        width={780}
        height={1688}
        priority={priority}
        sizes="290px"
        className="h-auto w-full rounded-[34px]"
      />
    </div>
  );
}
