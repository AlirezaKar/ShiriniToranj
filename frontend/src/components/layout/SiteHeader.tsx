import { TopBar } from "./TopBar";
import { HeaderMain } from "./HeaderMain";
import { Navbar } from "./Navbar";
import type { Category } from "@/types/api";

type Props = { categories: Category[] };

/** TopBar + nav scroll away; HeaderMain sticks on scroll (sticky on the bar itself). */
export function SiteHeader({ categories }: Props) {
  return (
    <header className="w-full">
      <TopBar />
      <HeaderMain />
      <Navbar categories={categories} />
    </header>
  );
}
