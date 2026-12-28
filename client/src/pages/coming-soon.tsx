import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

/** Stands in for a page that isn't built yet, so the navigation can be used already. */
export function ComingSoonPage({ name }: { name: string }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Coming soon</CardTitle>
        <CardDescription>{name} will appear here once this page is built.</CardDescription>
      </CardHeader>
    </Card>
  );
}
