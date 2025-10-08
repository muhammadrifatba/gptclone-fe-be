import { useEffect, useRef, useState } from "react";
import { IKImage } from "imagekitio-react";
import Markdown from "react-markdown";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import Upload from "../upload/Upload";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { ArrowUp, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

interface ChatHistory {
  role: string;
  parts: { text: string }[];
}

interface ChatData {
  _id: string;
  history: ChatHistory[];
}

interface ImageData {
  isLoading: boolean;
  error: string;
  dbData: {
    filePath?: string;
    [key: string]: any;
  };
  aiData: any;
}

interface NewPromptProps {
  data: ChatData;
}

const NewPrompt: React.FC<NewPromptProps> = ({ data }) => {
  const [question, setQuestion] = useState<string>("");
  const [answer, setAnswer] = useState<string>("");
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [img, setImg] = useState<ImageData>({
    isLoading: false,
    error: "",
    dbData: {},
    aiData: {},
  });

  const endRef = useRef<HTMLDivElement>(null);
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [data, question, answer, img.dbData]);

  const queryClient = useQueryClient();

  const generateMutation = useMutation({
    mutationFn: (messageData: {
      chatId: string;
      message: string;
      imageData: any;
    }) => {
      return fetch(`${import.meta.env.VITE_API_URL}/api/generate`, {
        method: "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(messageData),
      }).then((res) => res.json());
    },
    onSuccess: (responseData) => {
      setAnswer(responseData.response);
      setIsLoading(false);
      // Invalidate and refetch the chat to get the updated conversation
      queryClient.invalidateQueries({ queryKey: ["chat", responseData._id] });
      formRef.current?.reset();
    },
    onError: (err) => {
      console.error("Error generating response:", err);
      setIsLoading(false);
      setAnswer("Sorry, there was an error generating a response.");
    },
  });

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const formData = new FormData(e.currentTarget);
    const text = formData.get("text") as string;

    if (!text) return;

    setQuestion(text);
    setAnswer("");
    setIsLoading(true);

    generateMutation.mutate({
      chatId: data._id,
      message: text,
      imageData: Object.keys(img.dbData).length ? img.dbData : null,
    });
  };

  // IN PRODUCTION WE DON'T NEED IT
  const hasRun = useRef<boolean>(false);

  useEffect(() => {
    if (!hasRun.current) {
      if (data?.history?.length === 1) {
        // For the first message in a new chat, generate response automatically
        generateMutation.mutate({
          chatId: data._id,
          message: data.history[0].parts[0].text,
          imageData: null,
        });
        setIsLoading(true);
      }
    }
    hasRun.current = true;
  }, [data]);

  console.log("question data:", question);

  return (
    <div className="w-full relative">
      {/* ADD NEW CHAT */}
      {img.isLoading && (
        <div className="flex items-center justify-center p-4">
          <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
          <span className="ml-2">Uploading image...</span>
        </div>
      )}

      {img.dbData?.filePath && (
        <div className="mb-4 rounded-md overflow-hidden">
          <IKImage
            urlEndpoint={import.meta.env.VITE_IMAGE_KIT_ENDPOINT}
            path={img.dbData?.filePath}
            width="380"
            transformation={[{ width: 380 }]}
            className="max-w-full"
          />
        </div>
      )}

      {question && (
        <div className="mb-4 rounded-lg bg-muted p-4 ">{question}</div>
      )}

      {isLoading ? (
        <div className="mb-4 rounded-lg bg-muted p-4 text-muted-foreground flex items-center">
          <Loader2 className="h-4 w-4 animate-spin mr-2" />
          Generating response...
        </div>
      ) : (
        answer && (
          <div className="mb-4 rounded-lg bg-muted p-4 prose prose-invert max-w-none">
            <Markdown>{answer}</Markdown>
          </div>
        )
      )}

      <div className="pb-12" ref={endRef}></div>

      <form
        onSubmit={handleSubmit}
        ref={formRef}
        className={cn(
          "sticky bottom-5 flex w-full items-center gap-4 rounded-xl bg-secondary p-2",
          "focus-within:ring-1 focus-within:ring-ring"
        )}
      >
        <Upload setImg={setImg} />

        <Input
          type="text"
          name="text"
          placeholder="Ask anything..."
          disabled={isLoading}
          className="flex-1 border-none bg-transparent text-foreground placeholder:text-muted-foreground focus-visible:ring-0 focus-visible:ring-offset-0"
        />

        <Button
          type="submit"
          size="icon"
          disabled={isLoading}
          className="h-10 w-10 rounded-full bg-muted hover:bg-muted/80"
        >
          {isLoading ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <ArrowUp className="h-4 w-4" />
          )}
          <span className="sr-only">Send message</span>
        </Button>
      </form>
    </div>
  );
};

export default NewPrompt;
