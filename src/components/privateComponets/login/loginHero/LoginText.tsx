export default function LoginText() {
  return (
    <>
      <div className="flex items-center gap-2.5 font-bold text-xl">
        <div className="w-[34px] h-[34px] rounded-[10px] bg-gradient-to-br from-[#f5b82e] to-[#b8801a] grid place-items-center text-black text-base font-bold shadow-sm">
          ✦
        </div>
        <span>
          Studio <span className="text-[#f5b82e]">Index</span>
        </span>
      </div>

      <div className="inline-flex items-center gap-2.5 text-xs font-semibold tracking-[0.14em] uppercase text-[#f5b82e]">
        <span className="w-7 h-[1px] bg-[#f5b82e]" />
        Your storefront
      </div>

      <h1 className="text-4xl sm:text-5xl lg:text-[60px] font-bold leading-[1.06] tracking-[-0.02em]">
        Your followers,
        <br />
        <em className="not-italic text-[#f5b82e]">one step away</em>
        <br />
        from buying.
      </h1>

      <p className="text-[#9a9a9a] text-base leading-relaxed max-w-[440px]">
        Studio Index gives you one shareable link for your products. Customers
        add to cart, and orders arrive on WhatsApp.
      </p>
    </>
  );
}
