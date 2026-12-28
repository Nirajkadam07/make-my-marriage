import { Link } from "react-router";
import { Brand } from "@/components/brand";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

/** Placeholder: Phase 1 (auth) makes this a real form. */
export function LoginPage() {
  return (
    <main className="mx-auto flex min-h-dvh max-w-[440px] flex-col items-center justify-center gap-6 px-4 py-12">
      <title>Log in — Make My Marriage</title>
      <Link to="/">
        <Brand />
      </Link>
      <Card className="w-full">
        <CardHeader>
          <h1 className="font-serif text-headline-md">Welcome back</h1>
          <CardDescription>Logging in isn&apos;t ready yet.</CardDescription>
        </CardHeader>
        <CardContent>
          <fieldset disabled className="flex flex-col gap-4">
            <div className="flex flex-col gap-2">
              <Label htmlFor="email">Email</Label>
              <Input id="email" type="email" autoComplete="email" />
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="password">Password</Label>
              <Input id="password" type="password" autoComplete="current-password" />
            </div>
            <Button type="submit" disabled>
              Log in
            </Button>
          </fieldset>
        </CardContent>
      </Card>
    </main>
  );
}
