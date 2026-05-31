import { ruleDefinitions } from "../data/theory";
import type { RuleAnswerMap, RuleId } from "../types";
import { TheoryImageGallery } from "./TheoryImageGallery";

const groups = ["Zone Structure", "Zone Nature", "Zone Location"] as const;

interface RuleChecklistProps {
  answers: RuleAnswerMap;
  onChange: (ruleId: RuleId, value: RuleAnswerMap[RuleId]) => void;
}

export function RuleChecklist({ answers, onChange }: RuleChecklistProps) {
  return (
    <div className="rule-checklist">
      {groups.map((group) => (
        <section className="rule-group" key={group}>
          <div className="group-heading">
            <h3>{group}</h3>
            <span>{ruleDefinitions.filter((rule) => rule.group === group).length} rules</span>
          </div>

          <div className="rule-grid">
            {ruleDefinitions
              .filter((rule) => rule.group === group)
              .map((rule) => {
                const answer = answers[rule.id];
                return (
                  <article className="rule-card" key={rule.id}>
                    <div className="rule-card-header">
                      <div>
                        <span className={`importance ${rule.importance.toLowerCase()}`}>
                          {rule.importance}
                        </span>
                        <h4>{rule.label}</h4>
                      </div>
                      <span className="rule-number">{rule.order}</span>
                    </div>

                    <p className="rule-source">Document anchor: {rule.documentAnchor}</p>
                    <p>{rule.theory}</p>
                    <TheoryImageGallery images={rule.images} compact />
                    <p className="validation-prompt">{rule.validationPrompt}</p>

                    <div className="segmented" role="group" aria-label={`${rule.shortLabel} answer`}>
                      <button
                        className={answer.value === "yes" ? "selected yes" : ""}
                        type="button"
                        onClick={() => onChange(rule.id, { ...answer, value: "yes" })}
                      >
                        Yes
                      </button>
                      <button
                        className={answer.value === "no" ? "selected no" : ""}
                        type="button"
                        onClick={() => onChange(rule.id, { ...answer, value: "no" })}
                      >
                        No
                      </button>
                    </div>

                    <label className="field">
                      <span>Rule notes</span>
                      <textarea
                        value={answer.notes}
                        rows={3}
                        onChange={(event) => onChange(rule.id, { ...answer, notes: event.target.value })}
                        placeholder="Add observations, chart context, or exceptions."
                      />
                    </label>
                  </article>
                );
              })}
          </div>
        </section>
      ))}
    </div>
  );
}
