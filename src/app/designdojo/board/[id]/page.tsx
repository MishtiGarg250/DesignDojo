import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { auth } from "@/lib/auth/auth";
import { getOwnedBoard } from "@/server/services/board.service";
import { BoardCanvas } from "@/components/board/board-canvas";

export const metadata: Metadata = {
  title: "Architecture Editor",
};

export const dynamic = "force-dynamic";

export default async function BoardEditorPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const session = await auth();
  const { id } = await params;

  if (!session?.user?.id) {
    redirect(`/signin?redirect_url=/designdojo/board/${id}`);
  }

  const board = await getOwnedBoard(id, session.user.id);
  if (!board) {
    notFound();
  }

  return (
    <BoardCanvas
      boardId={board.id}
      initialTitle={board.title}
      initialGraph={board.graph}
      initialIsPublic={board.isPublic}
      initialShareSlug={board.shareSlug}
    />
  );
}
