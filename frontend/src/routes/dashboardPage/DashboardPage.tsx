import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ArrowRight } from "lucide-react";
import type { FormEvent } from "react";

interface ChatResponse {
  _id: string;
  [key: string]: any;
}

const DashboardPage = () => {
  const queryClient = useQueryClient();
  const navigate = useNavigate();

  const mutation = useMutation<ChatResponse, Error, string>({
    mutationFn: (text: string) => {
      return fetch(`${import.meta.env.VITE_API_URL}/api/chats`, {
        method: "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ text }),
      })
        .then((res) => {
          console.log("Response status:", res.status);
          if (!res.ok) {
            throw new Error(`Error ${res.status}: ${res.statusText}`);
          }
          return res.json();
        })
        .then((data) => {
          console.log("Response data:", data);
          return data;
        });
    },
    onSuccess: (data) => {
      console.log("Success with data:", data);
      // Invalidate and refetch
      queryClient.invalidateQueries({ queryKey: ["userChats"] });
      const chatId = data._id;
      navigate(`/dashboard/chats/${chatId}`);
    },
    onError: (error) => {
      console.error("Error in mutation:", error);
    },
  });

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.target as HTMLFormElement;
    const formData = new FormData(form);
    const text = formData.get("text") as string;

    if (!text) return;
    mutation.mutate(text);
  };

  return (
    <div className="flex h-full flex-col items-center">
      <div className="flex w-1/2 flex-1 flex-col items-center justify-center gap-12">
        {/* Logo section */}
        <div className="flex items-center gap-5 opacity-20">
          <img src="/logo.png" alt="Logo" className="h-16 w-16" />
          <h1 className="bg-gradient-to-r from-[#2b4c7e] to-[#6f8ab7] bg-clip-text text-7xl font-bold text-transparent lg:text-8xl">
            OLI GARDAN AI
          </h1>
        </div>

        {/* Options section */}
        <div className="flex w-full items-center justify-between gap-12">
          <Card className="flex-1 border border-border/50 bg-transparent hover:border-primary/50 hover:bg-muted/5 transition-colors">
            <CardContent className="flex flex-col gap-2.5 p-5">
              <img
                src="/chat.png"
                alt="Chat"
                className="h-10 w-10 object-cover"
              />
              <span className="text-sm font-light">Create a New Chat</span>
            </CardContent>
          </Card>

          <Card className="flex-1 border border-border/50 bg-transparent hover:border-primary/50 hover:bg-muted/5 transition-colors">
            <CardContent className="flex flex-col gap-2.5 p-5">
              <img
                src="/image.png"
                alt="Image Analysis"
                className="h-10 w-10 object-cover"
              />
              <span className="text-sm font-light">Analyze Images</span>
            </CardContent>
          </Card>

          <Card className="flex-1 border border-border/50 bg-transparent hover:border-primary/50 hover:bg-muted/5 transition-colors">
            <CardContent className="flex flex-col gap-2.5 p-5">
              <img
                src="/code.png"
                alt="Code Help"
                className="h-10 w-10 object-cover"
              />
              <span className="text-sm font-light">Help me with my Code</span>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Form container */}
      <div className="mb-10 mt-auto w-1/2">
        <form
          onSubmit={handleSubmit}
          className="flex items-center justify-between gap-5 rounded-2xl bg-secondary p-2"
        >
          <Input
            type="text"
            name="text"
            placeholder="Ask me anything..."
            className="flex-1 border-none bg-transparent px-5 text-foreground focus-visible:ring-0 focus-visible:ring-offset-0"
          />
          <Button
            type="submit"
            size="icon"
            className="h-10 w-10 rounded-full bg-muted hover:bg-muted/80"
          >
            <ArrowRight className="h-4 w-4 text-black" />
            <span className="sr-only">Send</span>
          </Button>
        </form>
      </div>
    </div>
  );
};

export default DashboardPage;
