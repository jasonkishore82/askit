"use client";

import { useEffect, useState } from "react";
import { useProjectConversations } from "@/lib/data/DataProvider";

// Which conversation of a project is open. Until the person picks one, the
// most recent is shown; picking null starts a new conversation.
export function useChatSelection(projectId) {
  const conversations = useProjectConversations(projectId);
  const [selectedId, setSelectedId] = useState(undefined);

  useEffect(() => {
    setSelectedId(undefined);
  }, [projectId]);

  const active =
    selectedId === undefined
      ? conversations[0] ?? null
      : conversations.find((c) => c.id === selectedId) ?? null;

  return { conversations, active, select: setSelectedId };
}
