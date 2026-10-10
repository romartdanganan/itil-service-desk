import {
  ListPageHeader,
  TicketCard,
  TicketGroup,
  humanizeStatus,
} from "@/src/components/ticket";
import { CATEGORY_LABELS } from "@/src/types/itil";
import type { ServiceRequest, User } from "@/app/generated/prisma/client";

// Sibling to incident-list.tsx / problem-list.tsx / change-list.tsx, not
// an extension of any of them, same reasoning: a ServiceRequest is its
// own record shape (no SLA, no tier, an approval step that only sometimes
// applies), so sharing a file would mean branching on "which kind of row
// is this" throughout instead of one small, single-purpose file.

export type ServiceRequestRow = ServiceRequest & {
  requester: User;
  fulfiller: User | null;
};

const CLOSED_STATUSES = new Set<ServiceRequest["status"]>([
  "FULFILLED",
  "CLOSED",
  "REJECTED",
  "CANCELLED",
]);

export function isOpenServiceRequestStatus(status: ServiceRequest["status"]): boolean {
  return !CLOSED_STATUSES.has(status);
}

export function ServiceRequestListItem({ request }: { request: ServiceRequestRow }) {
  const needsApproval = request.requestType === "APPROVAL_REQUIRED";
  return (
    <TicketCard
      href={`/requests/${request.id}`}
      number={request.requestNumber}
      tone={needsApproval ? "p2" : "p4"}
      code={CATEGORY_LABELS[request.category]}
      codeLabel={needsApproval ? "Needs approval" : "Standard"}
      title={request.title}
      details={[
        ["Status", humanizeStatus(request.status)],
        ["Requested by", request.requester.name],
        ["Fulfiller", request.fulfiller?.name ?? "Unassigned"],
      ]}
    />
  );
}

export function ServiceRequestGroup({
  title,
  emptyMessage,
  requests,
}: {
  title: string;
  emptyMessage: string;
  requests: ServiceRequestRow[];
}) {
  return (
    <TicketGroup title={title} count={requests.length} emptyMessage={emptyMessage}>
      {requests.map((request) => (
        <ServiceRequestListItem key={request.id} request={request} />
      ))}
    </TicketGroup>
  );
}

export function ServiceRequestPageHeader({ title, subtitle }: { title: string; subtitle: string }) {
  return (
    <ListPageHeader title={title} subtitle={subtitle} actionHref="/requests/new" actionLabel="Log new request" />
  );
}
