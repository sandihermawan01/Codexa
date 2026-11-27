import { useState, type FormEvent } from "react";
import { parseGithubRepositoryInput } from "@/utils/validators/parseGithubRepositoryInput";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

interface RepositoryUrlInputFormProps {
  onSubmitValid: (owner: string, repo: string) => void;
}

/**
 * Form input repository GitHub di landing page.
 *
 * Phase 0: hanya memvalidasi format input secara lokal (regex/parsing),
 * BELUM memanggil GitHub API. Pemanggilan API & auth flow privat baru
 * diimplementasikan di Phase 1 sesuai Master Build Prompt bagian 12.
 */
export function RepositoryUrlInputForm({ onSubmitValid }: RepositoryUrlInputFormProps) {
  const [value, setValue] = useState("");
  const [error, setError] = useState<string | null>(null);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const result = parseGithubRepositoryInput(value);

    if (!result.ok) {
      setError(result.error);
      return;
    }

    setError(null);
    onSubmitValid(result.value.owner, result.value.repo);
  }

  return (
    <form onSubmit={handleSubmit} className="flex w-full max-w-xl flex-col gap-2">
      <div className="border-border/30 focus-within:border-cyan flex items-center gap-2 rounded-lg border bg-surface px-3 py-2 transition-colors">
        <span className="shrink-0 font-mono text-sm text-muted">owner/repo</span>
        <Input
          value={value}
          onChange={(event) => setValue(event.target.value)}
          placeholder="facebook/react atau https://github.com/facebook/react"
          className="h-9 flex-1 border-0 bg-transparent font-mono text-sm shadow-none focus-visible:ring-0"
          aria-label="GitHub repository URL atau owner/repo"
          aria-invalid={Boolean(error)}
          aria-describedby={error ? "repository-input-error" : undefined}
        />
        <Button type="submit" size="sm" className="bg-cyan hover:bg-sky shrink-0 text-canvas">
          Explore
        </Button>
      </div>

      {error ? (
        <p id="repository-input-error" role="alert" className="text-sm text-red-400">
          {error}
        </p>
      ) : (
        <p className="text-sm text-muted">
          Masukkan repository publik GitHub, mis.{" "}
          <code className="font-mono">vercel/next.js</code>
        </p>
      )}
    </form>
  );
}
