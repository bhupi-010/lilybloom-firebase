import { ReactNode } from "react";

export function generateStaticParams() {
  return [{ logId: "log" }];
}

export default function LogIdLayout({ children }: { children: ReactNode }) {
  return <>{children}</>;
}
