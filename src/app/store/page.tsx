import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Not Home",
  description: "The person you are looking for is not home.",
  icons: {
    icon: [
      { url: "/store/icon.svg", type: "image/svg+xml" },
      { url: "/store/favicon.ico", sizes: "any" },
      { url: "/store/icon.png", sizes: "512x512", type: "image/png" },
    ],
    apple: [
      { url: "/store/apple-icon.svg", type: "image/svg+xml" },
      { url: "/store/apple-icon.png", sizes: "180x180", type: "image/png" },
    ],
  },
};

export default function StorefrontIndexPage() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-[#F6F4EF] px-6 py-16 text-center text-[#141413] selection:bg-[#C84B2A] selection:text-white dark:bg-[#10100E] dark:text-[#F2EFE9]">
      <div className="mx-auto flex max-w-md flex-col items-center space-y-6">
        {/* Minimalist Architectural House Illustration */}
        <div className="flex h-36 w-36 items-center justify-center rounded-md border border-[#DFDBD2] bg-[#FFFFFF] dark:border-[#2E2D28] dark:bg-[#181815]">
          <svg
            viewBox="0 0 120 120"
            className="h-24 w-24"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            aria-hidden="true"
          >
            {/* Chimney */}
            <rect
              x="76"
              y="26"
              width="12"
              height="24"
              className="fill-[#EDEAE2] stroke-[#141413] dark:fill-[#22221E] dark:stroke-[#F2EFE9]"
              strokeWidth="2.5"
              strokeLinejoin="round"
            />
            {/* Roof */}
            <path
              d="M14 58L60 22L106 58"
              className="stroke-[#141413] dark:stroke-[#F2EFE9]"
              strokeWidth="3.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            {/* Accent Roofline */}
            <path
              d="M26 54L60 28L94 54"
              className="stroke-[#C84B2A] dark:stroke-[#E2603C]"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              opacity="0.6"
            />
            {/* Walls */}
            <rect
              x="28"
              y="54"
              width="64"
              height="44"
              rx="2"
              className="fill-[#F6F4EF] stroke-[#141413] dark:fill-[#10100E] dark:stroke-[#F2EFE9]"
              strokeWidth="2.5"
            />
            {/* Shut Door */}
            <rect
              x="50"
              y="68"
              width="20"
              height="30"
              rx="1.5"
              className="fill-[#C84B2A] stroke-[#141413] dark:fill-[#E2603C] dark:stroke-[#F2EFE9]"
              strokeWidth="2"
            />
            {/* Door Knob */}
            <circle cx="65" cy="84" r="1.8" className="fill-[#F2EFE9] dark:fill-[#10100E]" />
            {/* Dark/Empty Window Left */}
            <rect
              x="35"
              y="64"
              width="10"
              height="10"
              rx="1"
              className="fill-[#EDEAE2] stroke-[#141413] dark:fill-[#22221E] dark:stroke-[#F2EFE9]"
              strokeWidth="1.75"
            />
            {/* Dark/Empty Window Right */}
            <rect
              x="75"
              y="64"
              width="10"
              height="10"
              rx="1"
              className="fill-[#EDEAE2] stroke-[#141413] dark:fill-[#22221E] dark:stroke-[#F2EFE9]"
              strokeWidth="1.75"
            />
            {/* Ground Hairline */}
            <line
              x1="12"
              y1="98"
              x2="108"
              y2="98"
              className="stroke-[#DFDBD2] dark:stroke-[#2E2D28]"
              strokeWidth="2.5"
              strokeLinecap="round"
            />
          </svg>
        </div>

        <div className="space-y-2">
          <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-[#C84B2A] dark:text-[#E2603C]">
            Knock · Knock
          </p>
          <h1 className="font-display text-2xl font-bold tracking-tight text-[#141413] dark:text-[#F2EFE9] sm:text-3xl">
            The person you are looking for is not home.
          </h1>
          <p className="text-xs leading-relaxed text-[#5C5A54] dark:text-[#9A968C]">
            Check the direct link you were given and try again.
          </p>
        </div>
      </div>
    </main>
  );
}
