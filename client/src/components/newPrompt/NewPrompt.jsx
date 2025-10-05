import { useEffect, useRef, useState } from "react";
import "./newPrompt.css";
import Upload from "../upload/Upload";
import { IKImage } from "imagekitio-react";
import Markdown from "react-markdown";
import { useMutation, useQueryClient } from "@tanstack/react-query";

const NewPrompt = ({ data }) => {
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [img, setImg] = useState({
    isLoading: false,
    error: "",
    dbData: {},
    aiData: {},
  });

  const endRef = useRef(null);
  const formRef = useRef(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [data, question, answer, img.dbData]);

  const queryClient = useQueryClient();

  const generateMutation = useMutation({
    mutationFn: (messageData) => {
      return fetch(`${import.meta.env.VITE_API_URL}/api/generate`, {
        method: "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(messageData),
      }).then((res) => res.json());
    },
    onSuccess: (data) => {
      setAnswer(data.response);
      setIsLoading(false);
      // Invalidate and refetch the chat to get the updated conversation
      queryClient.invalidateQueries({ queryKey: ["chat", data._id] });
      formRef.current.reset();
    },
    onError: (err) => {
      console.error("Error generating response:", err);
      setIsLoading(false);
      setAnswer("Sorry, there was an error generating a response.");
    },
  });

  const handleSubmit = async (e) => {
    e.preventDefault();

    const text = e.target.text.value;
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
  const hasRun = useRef(false);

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

  return (
    <>
      {/* ADD NEW CHAT */}
      {img.isLoading && <div className="">Loading...</div>}
      {img.dbData?.filePath && (
        <IKImage
          urlEndpoint={import.meta.env.VITE_IMAGE_KIT_ENDPOINT}
          path={img.dbData?.filePath}
          width="380"
          transformation={[{ width: 380 }]}
        />
      )}
      {question && <div className="message user">{question}</div>}
      {isLoading ? (
        <div className="message">Generating response...</div>
      ) : (
        answer && (
          <div className="message">
            <Markdown>{answer}</Markdown>
          </div>
        )
      )}
      <div className="endChat" ref={endRef}></div>
      <form className="newForm" onSubmit={handleSubmit} ref={formRef}>
        <Upload setImg={setImg} />
        <input id="file" type="file" multiple={false} hidden />
        <input
          type="text"
          name="text"
          placeholder="Ask anything..."
          disabled={isLoading}
        />
        <button disabled={isLoading}>
          <img src="/arrow.png" alt="" />
        </button>
      </form>
    </>
  );
};

export default NewPrompt;
