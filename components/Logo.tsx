import Image from "next/image";

/**
 * Official Dardanex logo (from dardanex-web/public/logo.png).
 * /logo-dark.png is the same mark with the navy "D" lightened so it stays visible on this app's dark background.
 */
export function Logo({ className = "" }: { className?: string }) {
  return (
    <span className={`group inline-flex items-center gap-2 ${className}`}>
      <Image
        src="/logo-dark.png"
        alt=""
        width={40}
        height={40}
        priority
        className="h-10 w-10 object-contain transition-transform duration-300 group-hover:scale-105"
      />
      <span className="text-xl font-bold text-white sm:text-2xl">Dardanex</span>
    </span>
  );
}
