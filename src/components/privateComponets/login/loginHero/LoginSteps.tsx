interface StepItem {
  id: number;
  title: string;
  description: string;
}

const steps: StepItem[] = [
  {
    id: 1,
    title: "Add your products",
    description: "Upload photos, set prices, and mark what's in stock.",
  },
  {
    id: 2,
    title: "Share your link",
    description: "Put it in your Instagram bio and in your stories.",
  },
  {
    id: 3,
    title: "Get orders on WhatsApp",
    description:
      "Each order arrives with the customer's details, ready to confirm.",
  },
];

export default function LoginSteps() {
  return (
    <ol className="flex flex-col gap-3.5 max-w-[420px] mt-2">
      {steps.map((step) => (
        <li
          key={step.id}
          className="flex items-start gap-4 bg-[#0d0d0d] border border-white/[0.08] rounded-2xl p-4 sm:p-[18px]"
        >
          <span className="shrink-0 w-[30px] h-[30px] rounded-full border border-[#f5b82e] text-[#f5b82e] grid place-items-center text-[13px] font-semibold">
            {step.id}
          </span>
          <div>
            <h3 className="text-[15px] font-semibold text-white">
              {step.title}
            </h3>
            <p className="text-[13px] text-[#9a9a9a] mt-0.5 leading-relaxed">
              {step.description}
            </p>
          </div>
        </li>
      ))}
    </ol>
  );
}

