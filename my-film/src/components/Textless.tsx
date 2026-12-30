// When a film plays inside a text-free Short, every on-screen word (labels, pops, counters, captions)
// hides itself. Film helpers read this with useTextless().
import React from "react";
const Ctx = React.createContext(false);
export const TextlessProvider: React.FC<{ on?: boolean; children: React.ReactNode }> = ({ on = true, children }) => <Ctx.Provider value={on}>{children}</Ctx.Provider>;
export const useTextless = () => React.useContext(Ctx);
