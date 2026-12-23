import { ApiError, useLogin } from "@fluentpilot/shared";
import { type FormEvent, useState } from "react";
import { Link, useNavigate } from "react-router";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

import { AuthLayout } from "./AuthLayout";

export function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const navigate = useNavigate();
  const login = useLogin();

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    login.mutate(
      { email, password },
      { onSuccess: () => navigate("/", { replace: true }) },
    );
  };

  return (
    <AuthLayout
      title="Welcome back"
      subtitle="Log in to keep practising your English."
      footer={
        <>
          No account?{" "}
          <Link to="/register" className="font-semibold text-primary underline-offset-4 hover:underline">
            Register
          </Link>
        </>
      }
    >
      <form onSubmit={handleSubmit} className="flex flex-col gap-5">
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="email">Email</Label>
          <Input
            id="email"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </div>
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="password">Password</Label>
          <Input
            id="password"
            type="password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </div>
        {login.isError && (
          <p className="text-sm text-destructive">
            {login.error instanceof ApiError ? login.error.message : "Login failed."}
          </p>
        )}
        <Button type="submit" className="mt-1" disabled={login.isPending}>
          {login.isPending ? "Logging in..." : "Log in"}
        </Button>
      </form>
    </AuthLayout>
  );
}
