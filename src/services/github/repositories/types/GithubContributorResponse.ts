export interface GithubContributorResponse {
  login: string;
  avatar_url: string;
  html_url: string;
  contributions: number;
  type: "User" | "Bot" | "Organization";
}
