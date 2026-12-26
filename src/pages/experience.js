import React from "react";
import Experience from "@/components/Experience";
import BlockWrapper from "@/components/BlockWrapper";

export default function ExperiencePage() {
  return (
    <BlockWrapper
      title="Experience | Jaydeep Ganatra"
      description="Where Jaydeep Ganatra has worked and what they built: thinkbridge since 2021, HDFC Bank before that."
    >
      <Experience />
    </BlockWrapper>
  );
}
