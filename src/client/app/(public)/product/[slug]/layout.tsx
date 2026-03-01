import { ReactNode } from "react";

export function generateStaticParams() {
  return [{ slug: "product" }];
}

export default function ProductSlugLayout({ children }: { children: ReactNode }) {
  return <>{children}</>;
}
