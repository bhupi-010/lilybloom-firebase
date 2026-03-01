import { ReactNode } from "react";

export function generateStaticParams() {
  return [{ token: "reset" }];
}

export default function TokenLayout({ children }: { children: ReactNode }) {
  return <>{children}</>;
}
