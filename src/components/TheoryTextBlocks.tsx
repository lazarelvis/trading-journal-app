import type { TheoryTextBlock } from "../types";

interface TheoryTextBlocksProps {
  blocks: TheoryTextBlock[];
}

export function TheoryTextBlocks({ blocks }: TheoryTextBlocksProps) {
  if (!blocks.length) {
    return null;
  }

  return (
    <div className="theory-text-grid">
      {blocks.map((block) => (
        <article className="theory-text-panel" key={block.title}>
          <h3>{block.title}</h3>
          {block.body.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
        </article>
      ))}
    </div>
  );
}
