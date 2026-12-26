import React from "react";
import Projects from "@/components/Projects";
import BlockWrapper from "@/components/BlockWrapper";

export default function ProjectsPage() {
  return (
    <BlockWrapper
      title="Projects | Jaydeep Ganatra"
      description="Side projects by Jaydeep Ganatra: Nosk, Freeder, ezRAG, and a few smaller ones."
    >
      <Projects />
    </BlockWrapper>
  );
}
