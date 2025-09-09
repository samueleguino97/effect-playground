import { BrowserRouter, Routes, Route } from "react-router";
import { RegistryProvider } from "@effect-atom/atom-react";
import Home from "./components/Home";

function App() {
  return (
    <RegistryProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Home />} />
        </Routes>
      </BrowserRouter>
    </RegistryProvider>
  );
}

export default App;
