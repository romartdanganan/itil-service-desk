import * as engine from "./engine";
import type { State, Ticket } from "./types";

/** Picks a ticket up, the way the player would. */
export function openTicket(ticket: Ticket): State {
  const state = engine.newState(ticket.role);
  if (ticket.role === "calls") {
    engine.startCall(state, ticket.id);
    engine.answer(state);
    engine.callerExplains(state);
  } else {
    if (state.ringing) engine.answer(state);
    engine.openTicket(state, ticket.id);
    engine.take(state);
  }
  return state;
}
