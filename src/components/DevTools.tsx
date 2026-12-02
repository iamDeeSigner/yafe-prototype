import { AgentationDevOnly } from "@/components/AgentationDevOnly";
import { CSSStudioDevOnly } from "@/components/CSSStudioDevOnly";

// Agentation and CSS Studio, for local work only. The layout imports this
// file behind a NODE_ENV check, so production builds never include it.
export default function DevTools() {
  return (
    <>
      <AgentationDevOnly />
      <CSSStudioDevOnly />
    </>
  );
}
