import { ReactNode } from "react";

export function generateStaticParams() {
  return [{ orderId: "view" }];
}

export default function OrderIdLayout({ children }: { children: ReactNode }) {
  return <>{children}</>;
}
