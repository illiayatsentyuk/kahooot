import type {
  ConnectedGitHubRepo as ConnectedGitHubRepoType,
  GitHubFileObject as GitHubFileObjectType,
} from "../github-app/types";

declare global {
  namespace PrismaJson {
    type GitHubFileObject = GitHubFileObjectType;
    type ConnectedGitHubRepo = ConnectedGitHubRepoType;
  }
}
