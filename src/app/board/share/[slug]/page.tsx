import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { auth } from "@/lib/auth/auth";
import { getPublicBoardBySlug } from "@/server/services/board.service";
import { BoardCanvas } from "@/components/board/board-canvas";
import { ForkBoardButton } from "@/components/board/fork-board-button";

export const metadata: Metadata = {
  title: "Shared Architecture Board",
};

export const dynamic = "force-dynamic";

export default async function SharedBoardPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const board = await getPublicBoardBySlug(slug);
  if (!board) {
    notFound();
  }

  const session = await auth();

  return (
    <BoardCanvas
      boardId={board.id}
      initialTitle={board.title}
      initialGraph={board.graph}
      initialIsPublic
      initialShareSlug={board.shareSlug}
      readOnly
      ownerName={board.ownerName}
      headerAction={
        <ForkBoardButton shareSlug={slug} isAuthenticated={Boolean(session?.user?.id)} />
      }
    />
  );
}
