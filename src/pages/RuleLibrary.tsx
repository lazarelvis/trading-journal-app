import { BookOpen, Search } from "lucide-react";
import { useMemo, useState } from "react";
import {
  directionTheory,
  documentExtract,
  locationTheory,
  locationWrittenGuides,
  marketTimingTheory,
  ruleDefinitions,
  sectionImages,
  zoneDefinitions,
} from "../data/theory";
import { TheoryImageGallery } from "../components/TheoryImageGallery";
import { TheoryTextBlocks } from "../components/TheoryTextBlocks";
import { marketTrends, zoneTypes } from "../types";

export function RuleLibrary() {
  const [query, setQuery] = useState("");

  const filteredRules = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    if (!normalizedQuery) {
      return ruleDefinitions;
    }

    return ruleDefinitions.filter((rule) =>
      [rule.label, rule.shortLabel, rule.group, rule.documentAnchor, rule.theory]
        .join(" ")
        .toLowerCase()
        .includes(normalizedQuery),
    );
  }, [query]);

  return (
    <>
      <div className="page-header">
        <div>
          <p className="eyebrow">Strategy Reference</p>
          <h1>Rule Library</h1>
          <p>Review the extracted document outline and the rule theory used throughout the app.</p>
        </div>
      </div>

      <section className="document-extract">
        <div className="section-heading">
          <BookOpen aria-hidden="true" size={24} />
          <div>
            <h2>Attached Document Extract</h2>
            <p>
              The Word file exposed an outline rather than detailed prose, so these extracted points are
              paired with working theory placeholders inside each rule.
            </p>
          </div>
        </div>
        <ul>
          {documentExtract.map((line) => (
            <li key={line}>{line}</li>
          ))}
        </ul>
      </section>

      <section className="library-section">
        <h2>Location</h2>
        <p>{locationTheory.theory}</p>
        <TheoryImageGallery images={sectionImages.location} />
        <TheoryTextBlocks blocks={locationWrittenGuides} />
        <div className="zone-grid">
          {zoneTypes.map((zoneType) => (
            <article className="zone-card" key={zoneType}>
              <span>{zoneDefinitions[zoneType].family}</span>
              <h3>
                {zoneType}: {zoneDefinitions[zoneType].name}
              </h3>
              <p>{zoneDefinitions[zoneType].theory}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="library-section">
        <h2>Direction</h2>
        <TheoryImageGallery images={sectionImages.direction} />
        <div className="direction-grid">
          {marketTrends.map((trend) => (
            <article className="direction-card" key={trend}>
              <h3>{trend}</h3>
              <p>{directionTheory[trend]}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="library-section">
        <h2>Market Timing</h2>
        <p>{marketTimingTheory.theory}</p>
        <TheoryImageGallery images={sectionImages.marketTiming} />

        <label className="field library-search">
          <span>Search rules</span>
          <div className="input-with-icon">
            <Search aria-hidden="true" size={18} />
            <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search rule library" />
          </div>
        </label>

        <div className="library-rule-grid">
          {filteredRules.map((rule) => (
            <article className="library-rule" key={rule.id}>
              <span className={`importance ${rule.importance.toLowerCase()}`}>{rule.importance}</span>
              <h3>{rule.label}</h3>
              <p className="rule-source">Document anchor: {rule.documentAnchor}</p>
              <p>{rule.theory}</p>
              <TheoryImageGallery images={rule.images} compact />
              <p className="validation-prompt">{rule.validationPrompt}</p>
            </article>
          ))}
        </div>
      </section>
    </>
  );
}
