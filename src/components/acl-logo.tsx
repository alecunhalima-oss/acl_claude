/* eslint-disable @next/next/no-img-element */

// Plain <img> on purpose: the Next.js image optimizer chokes on this asset and
// renders a broken image on Vercel. A direct static <img> is bulletproof for a
// self-hosted logo and needs no optimization.
//
// variant "icon" = the ACL square mark (crisp at small sizes, transparent bg)
// variant "full" = the complete lockup with wordmark below.
export function AclLogo({
  size = 40,
  variant = "icon",
  className = "",
}: {
  size?: number;
  variant?: "icon" | "full";
  className?: string;
}) {
  const src = variant === "full" ? "/brand/acl-logo.png" : "/brand/acl-icon.png";
  return (
    <img
      src={src}
      alt="ACL Soluções Contra Incêndio"
      className={className}
      style={{ height: size, width: "auto", objectFit: "contain" }}
    />
  );
}
