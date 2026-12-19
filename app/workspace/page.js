"use client";

import Conversation from "@/components/Conversation";
import { useActiveProject } from "@/lib/data/DataProvider";

export default function ChatPage() {
  const project = useActiveProject();
  return <Conversation key={project.id} project={project} />;
}
