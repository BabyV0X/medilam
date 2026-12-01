import { createFileRoute } from "@tanstack/react-router";
import { MomGame } from "@/components/mom-game";

export const Route = createFileRoute("/")({
  component: Home,
});

function Home() {
  return <MomGame />;
}
