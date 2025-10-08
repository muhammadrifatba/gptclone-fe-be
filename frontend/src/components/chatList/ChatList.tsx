import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { Separator } from "@/components/ui/separator";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

interface Chat {
  _id: string;
  title: string;
}

const ChatList = () => {
  const { isPending, error, data } = useQuery<Chat[]>({
    queryKey: ["userChats"],
    queryFn: () =>
      fetch(`${import.meta.env.VITE_API_URL}/api/userchats`, {
        credentials: "include",
      }).then((res) => res.json()),
  });

  return (
    <div className="flex h-full flex-col bg-[#f9f9f9] !text-black p-4">
      <span className="mb-2.5 text-xs font-semibold text-muted-foreground">
        DASHBOARD
      </span>

      <Button
        variant="ghost"
        className="justify-start px-2.5 text-black"
        asChild
      >
        <Link to="/dashboard" className="!text-black">
          Create a new Chat
        </Link>
      </Button>

      <Button variant="ghost" className="justify-start px-2.5" asChild>
        <Link className="!text-black" to="/">
          Explore Lama AI
        </Link>
      </Button>

      <Button variant="ghost" className="justify-start px-2.5" asChild>
        <Link className="!text-black" to="/">
          Contact
        </Link>
      </Button>

      <Separator className="my-5 bg-muted/10" />

      <span className="mb-2.5 text-xs font-semibold ">RECENT CHATS</span>

      <ScrollArea className="flex-grow pb-4">
        {isPending ? (
          <p className="px-2.5 text-sm text-muted-foreground">Loading...</p>
        ) : error ? (
          <p className="px-2.5 text-sm text-destructive">
            Something went wrong!
          </p>
        ) : (
          data?.map((chat) => (
            <Button
              key={chat._id}
              variant="ghost"
              className="w-full justify-start truncate px-2.5 text-sm text-black"
              asChild
            >
              <Link className="!text-black" to={`/dashboard/chats/${chat._id}`}>
                {chat.title}
              </Link>
            </Button>
          ))
        )}
      </ScrollArea>

      <Separator className="my-5 bg-muted/10" />

      <Card className="mt-auto flex items-center gap-2.5 bg-primary/10 p-4">
        <img src="/logo.png" alt="" className="h-6 w-6" />
        <div className="flex flex-col">
          <span className="text-xs font-semibold">Upgrade to Lama AI Pro</span>
          <span className="text-xs text-muted-foreground">
            Get unlimited access to all features
          </span>
        </div>
      </Card>
    </div>
  );
};

export default ChatList;
