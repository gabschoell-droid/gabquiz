// lib/rng — extrait du mono-fichier App.jsx (refacto module), code inchangé
export const R = Math.random;
export const ri = n => Math.floor(R()*n);
export const eR = () => localStorage.getItem("paniniEco_v1");
