import React from "react";

export default function GlowDivs({
  bg,
  top = null,
  left = null,
  right = null,
  bottom = null,
}) {
  return (
    <>
      <div
        className="fixed w-[520px] h-[520px] rounded-full pointer-events-none blur-[40px]  -top-40 -left-36"
        style={{
          background: bg,
          top: top || "auto",
          left: left || "auto",
          right: right || "auto",
          bottom: bottom || "auto",
        }}
      />
    </>
  );
}
