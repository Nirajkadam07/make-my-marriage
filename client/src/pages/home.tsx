import { formatINR } from "@mmm/shared";
import { useQuery, type UseQueryResult } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { api } from "@/lib/api";
import { cn } from "@/lib/utils";

const SAMPLE_PAISE = 184000000;

/** Placeholder: the dashboard module replaces this with GET /weddings/{id}/dashboard. */
export function HomePage() {
  return (
    <div className="grid items-start gap-4 lg:grid-cols-2 lg:gap-6">
      <ApiStatusCard />
      <Card>
        <CardHeader>
          <CardTitle>Paid so far</CardTitle>
          <CardDescription>A sample amount, not real data</CardDescription>
        </CardHeader>
        <CardContent className="text-numeric-lg tabular-nums">
          {formatINR(SAMPLE_PAISE)}
        </CardContent>
      </Card>
    </div>
  );
}

function ApiStatusCard() {
  const server = useQuery({
    queryKey: ["health"],
    queryFn: ({ signal }) => api.get<{ status: "ok"; time: string }>("/health", { signal }),
  });
  const database = useQuery({
    queryKey: ["health", "db"],
    queryFn: ({ signal }) => api.get<{ database: "ok" }>("/health/db", { signal }),
  });

  return (
    <Card>
      <CardHeader>
        <CardTitle>API status</CardTitle>
        <CardDescription>Checks that the whole stack is connected</CardDescription>
      </CardHeader>
      <CardContent className="divide-y">
        <StatusRow name="Server" query={server} />
        <StatusRow name="Database" query={database} />
      </CardContent>
    </Card>
  );
}

const CHIPS = {
  pending: { text: "Checking", className: "bg-surface-muted text-on-surface-muted" },
  success: { text: "OK", className: "bg-success-container text-success" },
  error: { text: "Not working", className: "bg-error-container text-error" },
};

function StatusRow({ name, query }: { name: string; query: UseQueryResult }) {
  const chip = CHIPS[query.status];

  return (
    <div role="status" className="flex items-center justify-between gap-4 py-3 last:pb-0">
      <div>
        <p>{name}</p>
        {query.isError && (
          <p className="text-body-sm text-on-surface-muted">{query.error.message}</p>
        )}
      </div>
      <span className={cn("shrink-0 rounded-full px-3 py-1.5 text-label-md", chip.className)}>
        {chip.text}
      </span>
    </div>
  );
}
