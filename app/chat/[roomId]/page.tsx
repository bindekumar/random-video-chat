import ChatPage from "@/features/chat/components/ChatPage";

interface Props {
  params: Promise<{
    roomId: string;
  }>;
}

export default function Page({ params }: Props) {
  return <ChatPage params={params} />;
}