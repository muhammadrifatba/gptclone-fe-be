import { Link } from "react-router-dom";
import { TypeAnimation } from "react-type-animation";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

const HomePage = () => {
  const [typingStatus, setTypingStatus] = useState<"human1" | "human2" | "bot">(
    "human1"
  );

  return (
    <div className="relative flex min-h-screen items-center gap-24 px-6 py-12 lg:px-8 lg:py-0">
      {/* Orbital background image */}
      <img
        src="/orbital.png"
        alt=""
        className="absolute bottom-0 left-0 z-[-1] opacity-5 animate-[rotate_100s_linear_infinite]"
      />

      {/* Left section */}
      <div className="flex flex-1 flex-col items-center justify-center gap-4 text-center">
        <h1 className="bg-gradient-to-r from-[#2b4c7e] to-[#6f8ab7] bg-clip-text text-7xl font-bold text-transparent lg:text-8xl">
          OLI GARDAN AI
        </h1>
        <h2 className="text-2xl font-semibold">What can I help with?</h2>

        <Button
          asChild
          className="mt-5 bg-[#000000] hover:bg-slate-500 hover:text-[#black] rounded-md px-6 py-5"
        >
          <Link to="/dashboard" className="!text-white">
            Get Started
          </Link>
        </Button>
      </div>

      <div className="flex flex-1 items-center justify-center h-full">
        <div className="relative flex h-1/2 w-4/5 items-center justify-center rounded-[50px] bg-[#f5f5f5]">
          <img
            src="/petrolium.png"
            alt=""
            className="h-full w-full animate-[botAnimate_3s_ease-in-out_infinite_alternate] object-contain"
          />

          {/* Chat box */}
          <Card className="absolute -bottom-8 -right-12 flex items-center gap-3 bg-[#2c2937] p-5 lg:right-0 max-lg:hidden">
            <img
              src={
                typingStatus === "human1"
                  ? "/human1.jpeg"
                  : typingStatus === "human2"
                  ? "/human2.jpeg"
                  : "/bot.png"
              }
              alt=""
              className="h-8 w-8 rounded-full object-cover"
            />
            <TypeAnimation
              sequence={[
                "Human: We produce food for Mice",
                2000,
                () => {
                  setTypingStatus("bot");
                },
                "Bot: We produce food for Hamsters",
                2000,
                () => {
                  setTypingStatus("human2");
                },
                "Human2: We produce food for Guinea Pigs",
                2000,
                () => {
                  setTypingStatus("bot");
                },
                "Bot: We produce food for Chinchillas",
                2000,
                () => {
                  setTypingStatus("human1");
                },
              ]}
              wrapper="span"
              repeat={Infinity}
              cursor={true}
              omitDeletionAnimation={true}
            />
          </Card>
        </div>
      </div>

      {/* Terms section */}
      <div className="absolute bottom-5 left-1/2 flex -translate-x-1/2 flex-col items-center gap-5">
        <img src="/logo.png" alt="" className="h-4 w-4" />
        <div className="flex gap-2.5 text-xs text-gray-500">
          <Link to="/">Terms of Service</Link>
          <span>|</span>
          <Link to="/">Privacy Policy</Link>
        </div>
      </div>
    </div>
  );
};

export default HomePage;
