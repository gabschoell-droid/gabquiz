// components/FilterBtn — pilule premium assortie aux onglets
import React from "react";

export function FilterBtn({ active, onClick, accent, children }){
  return (
    <button onClick={onClick} className="px-3 py-1 rounded-full text-[11px] font-black border transition-all hover:scale-105 active:scale-95"
      style={active
        ? { background:"linear-gradient(135deg,"+accent+",#fde68a)", color:"#1a1206", borderColor:"rgba(255,255,255,.5)", boxShadow:"0 0 14px "+accent+"66" }
        : { background:"rgba(255,255,255,.06)", color:"rgba(255,255,255,.75)", borderColor:"rgba(255,255,255,.14)" }}>
      {children}
    </button>
  );
}
