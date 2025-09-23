import { ChakraProvider } from "@chakra-ui/react";
import { createRoot } from "react-dom/client";
import { BrowserRouter as Router } from "react-router-dom";
import { ToastContainer } from "react-toastify";
import App from "./App";
import AuthProvider from "./context/AuthProvider";

import 'react-toastify/dist/ReactToastify.css';
import "./index.css";
import SocketProvider from "./context/SocketProvider";
import QueryProvider from "./context/QueryProvider";

const root = createRoot(document.getElementById("root"));
root.render(
  <ChakraProvider>
    <Router>
      <AuthProvider>
        <QueryProvider>
          <SocketProvider>
            <App />
          </SocketProvider>
        </QueryProvider>
      </AuthProvider>
    </Router>
    <ToastContainer />
  </ChakraProvider>
);
