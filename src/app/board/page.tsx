import type { Metadata } from "next";
import { auth } from "@/lib/auth/auth";
import { listBoardTemplates, listUserBoards } from "@/server/services/board.service";
import { BoardsHub } from "@/components/board/boards-hub";

export const metadata: Metadata = {
  title: "HLD Board",
  description: "Design and review distributed system architectures with React Flow.",
};

export const dynamic = "force-dynamic";

export default async function BoardPage() {
  const session = await auth();
  const templates = await listBoardTemplates();
  const boards = session?.user?.id ? await listUserBoards(session.user.id) : [];

  return (
    <div className="mx-auto max-w-6xl px-5 py-10 sm:px-8 sm:py-12">
      <BoardsHub
        templates={templates.map((t) => ({
          key: t.key,
          title: t.title,
          description: t.description,
          difficulty: t.difficulty,
        }))}
        initialBoards={boards}
        isAuthenticated={Boolean(session?.user?.id)}
      />
    </div>
  );
}
