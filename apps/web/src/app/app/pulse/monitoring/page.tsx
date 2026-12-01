import { Suspense } from "react";
import MonitoringView from "./monitoring-view";

export default function MonitoringPage() {
  return (
    <Suspense fallback={<p role="status" className="text-sm text-muted-foreground">Carregando monitoramento…</p>}>
      <MonitoringView />
    </Suspense>
  );
}