import Home from "./components/Home";
import Categories from "./components/Categories";
import Contact from "./components/Contact";

export default function App() {
  return (
    <div className="bg-neutral-50 text-neutral-900">
      <Home />
      <Categories />
      <Contact />
    </div>
  );
}
