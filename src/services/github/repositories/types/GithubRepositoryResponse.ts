/**
 * Shape response mentah GitHub REST API untuk GET /repos/{owner}/{repo}.
 * HANYA berisi field yang benar-benar kita pakai (bukan replikasi penuh
 * dokumentasi GitHub) — sengaja dibatasi supaya jelas apa yang di-"contract"
 * oleh mapper. Field lain dari response diabaikan oleh TypeScript secara
 * default (structural typing), tidak perlu didefinisikan semua.
 */
export interface GithubRepositoryResponse {
  name: string;
  full_name: string;
  description: string | null;
  default_branch: string;
  private: boolean;
  fork: boolean;
  stargazers_count: number;
  forks_count: number;
  open_issues_count: number;
  language: string | null;
  html_url: string;
  updated_at: string;
  owner: {
    login: string;
  };
}
