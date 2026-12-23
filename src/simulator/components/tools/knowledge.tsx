"use client";

import { update } from "../../store";
import { ARTICLES } from "../../world";
import { Explain } from "../explain";
import { PinButton, SideList, type ToolProps } from "../parts";

export function KnowledgeBase({ state }: ToolProps) {
  const article = state.article === null ? null : ARTICLES[state.article];
  return (
    <div className="columns">
      <SideList
        items={ARTICLES.map((item, index) => ({
          id: String(index),
          title: item.title,
          chosen: index === state.article,
        }))}
        onChoose={(id) =>
          update((draft) => {
            draft.article = Number(id);
          })
        }
      />
      {article ? (
        <article className="pad">
          <h2>{article.title}</h2>
          <ol className="steps">
            {article.steps.map((step) => (
              <li key={step}>
                <Explain>{step}</Explain>
              </li>
            ))}
          </ol>
          {article.fact && article.ticket === state.current && (
            <p className="observation">
              This matches your ticket. <PinButton state={state} fact={article.fact} />
            </p>
          )}
        </article>
      ) : (
        <div className="pad soft">
          Choose an article. Each one is how your team usually handles that kind of problem.
        </div>
      )}
    </div>
  );
}
