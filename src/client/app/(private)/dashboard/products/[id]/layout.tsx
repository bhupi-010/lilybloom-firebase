import { ReactNode } from "react";

export function generateStaticParams() {
  return [{ id: "edit" }];
}

export default function ProductIdLayout({ children }: { children: ReactNode }) {
  return <>{children}</>;
}
