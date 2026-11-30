import { analyzeRepositoryArchitecture } from "@/analyzers/dependencies/analyzeRepositoryArchitecture";
import { getBlobContent } from "@/services/github/repositories/getBlobContent";
import type {
  ArchitectureAnalysisRequest,
  ArchitectureAnalysisResponse,
} from "@/workers/architectureAnalysis.types";

function postResponse(response: ArchitectureAnalysisResponse) {
  self.postMessage(response);
}

self.onmessage = async (event: MessageEvent<ArchitectureAnalysisRequest>) => {
  const { owner, repo, accessToken, nodes } = event.data;

  try {
    const result = await analyzeRepositoryArchitecture({
      nodes,
      fetchFileContent: (node) => getBlobContent({ owner, repo, sha: node.sha, accessToken }),
      onProgress: (completed, total) => postResponse({ type: "progress", completed, total }),
    });

    postResponse({ type: "result", result });
  } catch (error) {
    postResponse({
      type: "error",
      message: error instanceof Error ? error.message : "Analisis gagal karena error tidak terduga.",
    });
  }
};
