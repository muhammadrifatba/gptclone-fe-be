import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useLocation } from "react-router-dom";
import Markdown from "react-markdown";
import { IKImage } from "imagekitio-react";
import NewPrompt from "../../components/newPrompt/NewPrompt";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Loader2 } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { cn } from "@/lib/utils";
import { useEffect } from "react";

interface ChatHistory {
  role: string;
  parts: { text: string }[];
  img?: string;
}

interface ChatData {
  _id: string;
  history: ChatHistory[];
}

const ChatPage = () => {
  const path = useLocation().pathname;
  const chatId = path.split("/").pop();
  const queryClient = useQueryClient();

  const { isPending, error, data, refetch } = useQuery<ChatData>({
    queryKey: ["chat", chatId],
    queryFn: () =>
      fetch(`${import.meta.env.VITE_API_URL}/api/chats/${chatId}`, {
        credentials: "include",
      }).then((res) => res.json()),
  });

  return (
    <div className="flex h-full flex-col items-center relative bg-white">
      <div className="flex justify-center w-full h-full bg-white overflow-y-scroll">
        <div className="w-1/2 flex flex-col gap-5 py-6">
          {isPending ? (
            <div className="flex items-center justify-center py-10">
              <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
              <span className="ml-2 text-muted-foreground">
                Loading chat...
              </span>
            </div>
          ) : error ? (
            <Alert variant="destructive" className="mx-auto max-w-md">
              <AlertDescription>
                Something went wrong! Please try again.
              </AlertDescription>
            </Alert>
          ) : (
            data?.history?.map((message, i) => (
              <div key={i}>
                {message.img && (
                  <div className="mb-4 overflow-hidden rounded-lg">
                    <IKImage
                      urlEndpoint={import.meta.env.VITE_IMAGE_KIT_ENDPOINT}
                      path={message.img}
                      height="300"
                      width="400"
                      transformation={[{ height: 300, width: 400 }]}
                      loading="lazy"
                      lqip={{ active: true, quality: 20 }}
                      className="max-w-full"
                    />
                  </div>
                )}
                <div
                  className={cn(
                    "prose prose-invert max-w-none",
                    message.role === "user"
                      ? "self-end max-w-[80%] bg-secondary rounded-2xl p-5 ml-auto"
                      : "bg-muted rounded-2xl p-5"
                  )}
                >
                  <Markdown>{message.parts[0].text}</Markdown>
                </div>
              </div>
            ))
          )}
          {data && (
            <div className="sticky bottom-2 w-full pt-2 ">
              <NewPrompt data={data} />
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ChatPage;
