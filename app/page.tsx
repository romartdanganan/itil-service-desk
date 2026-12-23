import { Simulator } from "@/src/simulator/components/simulator";

// The simulator runs entirely in the browser: no sign-in and no database,
// so anyone can start straight away. The multi-user ticket system it grew
// out of starts at /queue.
export default function Home() {
  return <Simulator />;
}
