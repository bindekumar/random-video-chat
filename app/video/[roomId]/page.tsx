
import VideoCallPage from "@/features/video-call/components/VideoCallPage";

interface Props {
  params: Promise<{
    roomId: string;
  }>;
}

export default function Page({ params }: Props) {
  return <VideoCallPage params={params} />;
}
