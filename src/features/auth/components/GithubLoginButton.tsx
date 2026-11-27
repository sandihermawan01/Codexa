import { appEnvironment } from "@/app/config/environment";
import { Button } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import {
  buildGithubAuthorizeUrl,
  buildRedirectUri,
  generateAuthState,
} from "@/services/github/auth/githubAuthUrls";

const AUTH_STATE_STORAGE_KEY = "codexa_auth_state";

/**
 * Memulai flow login: generate state CSRF, simpan di sessionStorage
 * (dicocokkan lagi di AuthCallbackPage), lalu redirect penuh (bukan fetch)
 * ke layar "Authorize" GitHub. Dipakai untuk tombol Login (bukan
 * buildGithubAppInstallUrl — itu khusus instalasi pertama kali, lihat
 * komentar di githubAuthUrls.ts).
 */
function startGithubLogin(clientId: string) {
  const state = generateAuthState();
  sessionStorage.setItem(AUTH_STATE_STORAGE_KEY, state);
  window.location.assign(
    buildGithubAuthorizeUrl({ clientId, redirectUri: buildRedirectUri(), state }),
  );
}

export { AUTH_STATE_STORAGE_KEY };

export function GithubLoginButton() {
  const clientId = appEnvironment.githubClientId;
  const isConfigured = Boolean(clientId);

  const button = (
    <Button
      size="sm"
      className="bg-cyan hover:bg-sky text-canvas"
      disabled={!isConfigured}
      onClick={() => startGithubLogin(clientId)}
    >
      Login with GitHub
    </Button>
  );

  if (isConfigured) {
    return button;
  }

  return (
    <Tooltip>
      {/* Button disabled tidak menerima pointer event di kebanyakan browser,
          jadi trigger tooltip dibungkus <span> supaya hover tetap terdeteksi. */}
      <TooltipTrigger asChild>
        <span tabIndex={0}>{button}</span>
      </TooltipTrigger>
      <TooltipContent>
        VITE_GITHUB_CLIENT_ID belum diisi di .env — lihat docs/AUTH_FLOW.md
      </TooltipContent>
    </Tooltip>
  );
}
