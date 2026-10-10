import {
  Flag,
  ListPageHeader,
  TicketCard,
  TicketGroup,
  humanizeStatus,
} from "@/src/components/ticket";
import { CATEGORY_LABELS } from "@/src/types/itil";
import type { KnowledgeArticle, User } from "@/app/generated/prisma/client";

// Sibling to problem-list.tsx/change-list.tsx, same reasoning: a
// KnowledgeArticle is its own record shape, so it gets its own small file
// rather than branching an existing list component on "what kind of row
// is this."

export type KnowledgeArticleRow = KnowledgeArticle & {
  author: User;
  _count: { incidents: number };
};

const STATUS_TONE: Record<string, "neutral" | "green" | "amber"> = {
  DRAFT: "neutral",
  PUBLISHED: "green",
  RETIRED: "amber",
};

export function KnowledgeArticleListItem({ article }: { article: KnowledgeArticleRow }) {
  const linked = article._count.incidents;
  return (
    <TicketCard
      href={`/knowledge-base/${article.id}`}
      number={article.articleNumber}
      tone="kb"
      code={CATEGORY_LABELS[article.category]}
      title={article.title}
      excerpt={article.symptoms}
      flags={<Flag tone={STATUS_TONE[article.status]}>{humanizeStatus(article.status)}</Flag>}
      details={[
        ["By", article.author.name],
        ["Linked", `${linked} incident${linked === 1 ? "" : "s"}`],
      ]}
    />
  );
}

export function KnowledgeArticleGroup({
  title,
  emptyMessage,
  articles,
}: {
  title: string;
  emptyMessage: string;
  articles: KnowledgeArticleRow[];
}) {
  return (
    <TicketGroup title={title} count={articles.length} emptyMessage={emptyMessage}>
      {articles.map((article) => (
        <KnowledgeArticleListItem key={article.id} article={article} />
      ))}
    </TicketGroup>
  );
}

export function KnowledgeArticlePageHeader({ title, subtitle }: { title: string; subtitle: string }) {
  return (
    <ListPageHeader title={title} subtitle={subtitle} actionHref="/knowledge-base/new" actionLabel="Write new article" />
  );
}
